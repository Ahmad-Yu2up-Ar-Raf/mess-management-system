'use client'
import { zodResolver } from '@hookform/resolvers/zod';
import * as React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { FieldPath, FieldValues, UseFormReturn } from "react-hook-form";
import { Button } from '@/components/ui/fragments/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/fragments/form';
import { Input } from '@/components/ui/fragments/input';
import { toast } from 'sonner';

import { defineStepper } from '@stepperize/react';
import { cn } from '@/lib/utils';
import { ArrowRight, Check, LoaderIcon, MoveLeft, MoveRight, UserRoundCheck } from 'lucide-react';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/fragments/select';
import { CountryDropdown } from '@/components/ui/fragments/country-dropdown';
import { welcomeSchema } from '@/lib/validations/welcome-validation';
import { employes, profiles } from '@/db/schema';
import { updateProfile } from '@/lib/action/welcome';
import Verifiy from './verifiy';
import Link from 'next/link';


// Split schemas for individual steps
const personalSchema = welcomeSchema.pick({
  name: true,
  role: true
})

const businessSchema = welcomeSchema.pick({
  business: true,
  location: true,
  do: true
})

const { useStepper, steps, utils } = defineStepper(
  { id: 'personal', label: 'Personal Info', schema: personalSchema },
  { id: 'business', label: 'Business Info', schema: businessSchema },
  { id: 'complete', label: 'Complete', schema: z.object({}) }
);

function StepperMain() {
  const stepper = useStepper();

  // State untuk menyimpan data dari semua step
  const [allFormData, setAllFormData] = React.useState<Partial<z.infer<typeof welcomeSchema>>>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  type CreateMessSchema = z.infer<typeof stepper.current.schema>;

  const form = useForm<CreateMessSchema>({
    mode: 'onTouched',
    defaultValues: {
      name: allFormData.name || "",
      business: allFormData.business || "",
      role: allFormData.role || undefined,
      location: allFormData.location || "",
      do: allFormData.do || undefined,
    },
    resolver: zodResolver(stepper.current.schema),
  });

  // Function untuk merge data dari step saat ini dengan data sebelumnya
  const mergeFormData = (currentData: any) => {
    // Merge data tanpa filter untuk menjaga semua field
    const mergedData = { ...allFormData, ...currentData };
    console.log("Current step data:", currentData);
    console.log("Merged data:", mergedData);
    setAllFormData(mergedData);
    return mergedData;
  };

  // Function untuk submit final data
  const handleFinalSubmit = async (finalData: Partial<z.infer<typeof welcomeSchema>>) => {
    setIsSubmitting(true);
    
    try {
      // Prepare data dengan handling untuk optional fields
      const preparedData: z.infer<typeof welcomeSchema> = {
        name: finalData.name || "",
        location: finalData.location || "",
        // Optional fields - pastikan undefined jika tidak ada nilai
        role: finalData.role || undefined,
        business: finalData.business || undefined,
        do: finalData.do || undefined,
      };
      
      console.log("Final data before validation:", preparedData);
      
      // Validate dengan schema lengkap sebelum submit
      const validatedData = welcomeSchema.parse(preparedData);
      console.log("Validated data:", validatedData);
      
      // Call your action
      const result = await updateProfile(validatedData);
      
      if (result.error) {
        toast.error("Something went wrong", {
          description: result.error,
        });
      } else {
        toast.success("Profile updated successfully!");
        stepper.next(); // Go to complete step
 
      }
    } catch (error) {
      console.error("Submit error:", error);
      if (error instanceof z.ZodError) {
        console.error("Validation errors:", error.errors);
        const errorMessages = error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
        toast.error("Validation failed", {
          description: errorMessages.join(", "),
        });
      } else {
        toast.error("An unexpected error occurred");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmit = async (values: z.infer<typeof stepper.current.schema>) => {
    console.log("Form submitted with values:", values);
    
    // Merge data dari step saat ini dengan data sebelumnya
    const mergedData = mergeFormData(values);
    
    if (stepper.current.id === 'business') {
      // Ini step terakhir sebelum complete, submit ke backend
      await handleFinalSubmit(mergedData);
    } else {
      // Step lainnya, lanjut ke step berikutnya
      stepper.next();
    }
  };

  // Update form default values ketika step berubah
  React.useEffect(() => {
    const newDefaults = {
      name: allFormData.name || "",
      business: allFormData.business || "",
      role: allFormData.role || undefined,
      location: allFormData.location || "",
      do: allFormData.do || undefined,
    };
    
    console.log("Updating form defaults:", newDefaults);
    form.reset(newDefaults);
  }, [stepper.current.id, allFormData, form]);

  const currentIndex = utils.getIndex(stepper.current.id);

  return (
    <>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-1 h-full items-center justify-center"
        >
          <main className="mx-auto flex w-full flex-col justify-center space-y-8 max-w-[21rem] lg:max-w-[22rem]">
            <header className="flex text-center flex-col space-y-1">
              <p className="text-xs absolute w-full bottom-6 md:bottom-auto transform translate-1/2 right-1/2 md:top-0 md:right-3 text-muted-foreground">
                Step {currentIndex + 1}/{steps.length}
              </p>
              {currentIndex != 2 && (
                <>
                  <h1 className="text-2xl font-semibold tracking-tight">
                    {stepper.current.label}
                  </h1>
                  <p className='text-sm text-muted-foreground'>
                    Tell us about your business so we can tailor the product to your needs.
                  </p>
                </>
              )}
            </header>
     
            <div className="space-y-6">
              {stepper.switch({
                personal: () => <PersonalComponent form={form} />,
                business: () => <BusinessComponent pending={isSubmitting} form={form} />,
                complete: () => <CompleteComponent />,
              })}
              {!stepper.isLast && (
                <div className="flex flex-col w-full justify-end gap-4">
                  <Button 
                    disabled={isSubmitting}
                    className='w-full'
                    type="submit"
                  >
                    {isSubmitting && (
                      <LoaderIcon className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {stepper.current.id === 'business' ? 'Complete Setup' : 'Next'}
                  </Button>
                  {!stepper.isFirst && (
                    <Button 
                      className='w-fit m-auto'
                      onClick={stepper.prev}
                      disabled={isSubmitting} 
                      variant={"link"}
                      type="button"
                    >
                      <MoveLeft/> Back
                    </Button>
                  )}
                </div>
              )}
            </div>
          </main>
        </form>
      </Form>

      <nav aria-label="Checkout Steps" className={cn("group", stepper.isLast && "sr-only")}>
        <ol
          className="flex items-center w-full justify-center m-auto gap-2"
          aria-orientation="horizontal"
        >
          {stepper.all.map((step, index, array) => (
            <React.Fragment key={step.id}>
              <li  
                onClick={async () => {
                  const valid = await form.trigger();
                  if (!valid) return;
                  if (index - currentIndex > 1) return;
                  stepper.goTo(step.id);
                }}
                className={cn(
                  "flex cursor-pointer rounded min-h-[0.5dvh] items-center gap-3 flex-shrink-0",
                  index <= currentIndex ? "min-w-[2em] bg-primary" : "min-w-[0.6em] bg-muted"
                )}
              />
            </React.Fragment>
          ))}
        </ol>
      </nav>
    </>
  );
}

// Rest of the component functions remain the same...
interface TaskFormProps<T extends FieldValues>
  extends Omit<React.ComponentPropsWithRef<"form">, "onSubmit"> {
  form: UseFormReturn<T>;
}

function PersonalComponent<T extends FieldValues>({ form }: TaskFormProps<T>) {
  return (
    <>
      <FormField
        control={form.control}
        name={"name" as FieldPath<T>}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Name</FormLabel>
            <FormControl>
              <Input 
                placeholder="Full name"
                type="text"
                {...field}
              />
            </FormControl>
            <FormDescription className='sr-only'>Your employee's full name.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name={"role" as FieldPath<T>}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Role</FormLabel>
            <Select onValueChange={field.onChange} value={field.value || ""}>
              <FormControl>
                <SelectTrigger className="capitalize">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectGroup>
                  {employes.role.enumValues.map((item) => (
                    <SelectItem
                      key={item}
                      value={item}
                      className="capitalize"
                    >
                      {item}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}

function BusinessComponent<T extends FieldValues>({ 
  form,
  pending
}: TaskFormProps<T> & { pending: boolean }) {
  return (
    <>
      <FormField
        disabled={pending}
        control={form.control}
        name={"business" as FieldPath<T>}
        render={({ field }) => (
          <FormItem>
            <FormLabel className={cn(pending && "text-muted-foreground")}>
              Business called
            </FormLabel>
            <FormControl>
              <Input 
                placeholder="Business name"
                type="text"
                {...field}
              />
            </FormControl>
            <FormDescription className='sr-only'>
              What type of business do you have?
            </FormDescription>
            <FormMessage/>
          </FormItem>
        )}
      />

      <FormField
        disabled={pending}
        control={form.control}
        name={"do" as FieldPath<T>}
        render={({ field }) => (
          <FormItem>
            <FormLabel className={cn(pending && "text-muted-foreground")}>
              Business do
            </FormLabel>
            <Select onValueChange={field.onChange} value={field.value || ""}>
              <FormControl>
                <SelectTrigger disabled={pending} className="capitalize">
                  <SelectValue placeholder="Business do" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectGroup>
                  {profiles.bussinesDo.enumValues.map((item) => (
                    <SelectItem
                      key={item}
                      value={item}
                      className="capitalize"
                    >
                      {item}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <FormDescription className="sr-only">
              The default value will be active
            </FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
     
      <FormField
        disabled={pending}
        control={form.control}
        name={"location" as FieldPath<T>}
        render={({ field }) => (
          <FormItem>
            <FormLabel className={cn(pending && "text-muted-foreground")}>
              Business location
            </FormLabel>
            <CountryDropdown
              disabled={pending}
              placeholder="Country"
              defaultValue={field.value}
              onChange={(country) => {
                field.onChange(country.alpha3);
              }}
            />
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}

function CompleteComponent() {
  return (
    <Verifiy 
      Icon={UserRoundCheck}
      title='Personalize Success'
      desckripcion="Welcome to dormflow, let's get started, click link bellow to continue"
    >
      <Link href={'/dashboard'} className=' underline-offset-4  justify-center w-full flex gap-3 text-sm text-primary hover:underline  items-center'>
          Dashboard <ArrowRight className='  size-4'/>
      </Link>
    </Verifiy>
  );
}

export default StepperMain;