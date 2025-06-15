import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-16 placeholder:text-accent-foreground/60 selection:bg-primary selection:text-primary-foreground  border-accent-foreground/10 flex  w-full min-w-0 rounded-md border  px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none  disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm  dark:selection:bg-primary dark:selection:text-primary-foreground dark:dark:bg-primary/2 ",
        "focus-visible:border-primary/40 focus-visible:ring-muted focus-visible:ring-[3px]  ",
        "aria-invalid:ring-red-500/20 dark:aria-invalid:ring-red-500/40 aria-invalid:border-red-500 dark:aria-invalid:ring-red-900/20 dark:dark:aria-invalid:ring-red-900/40 dark:aria-invalid:border-red-900",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
