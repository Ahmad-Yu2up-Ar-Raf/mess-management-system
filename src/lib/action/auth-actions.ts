"use server";
import { z } from "zod";
import { ActionState, validatedAction } from "@/lib/auth/middleware";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import {getURL} from "../../../config";


export const signInWithMagicLink = validatedAction(
  z.object({
    email: z.string().email(),
    redirect: z.string().optional(),
    priceId: z.string().optional(),
  }),
  async (data) => {
    const getUrl = getURL()
    const supabase = await createClient();
    const { email, priceId, redirect } = data;
    const redirectTo = `${getUrl}/api/auth/callback`;
    const target = redirect?.startsWith("/") ? redirect : "/dashboard";

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${redirectTo}?priceId=${encodeURIComponent(
          priceId || ""
        )}&redirect=${encodeURIComponent(target)}`,
      },
    });
    if (error) {
      console.error("Error sending magic link:", error);
      return { error: error.message };
    }

    return { success: "Magic link sent to your email." };
  }
);
export const signInWithGoogle = async (
formState: ActionState, formData: FormData, mode: string = "signin") => {
  const supabase = await createClient();
  const priceId = formData.get("priceId") as string;
  const redirect = formData.get("redirect") as string || "/dashboard";
  
  try {
     const getUrl = getURL()
    const redirectTo = `${getUrl}/api/auth/callback`;
    const { data, error: signInError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${redirectTo}?priceId=${encodeURIComponent(
          priceId || ""
        )}&redirect=${encodeURIComponent(redirect)}`,
      },
    });
    
    if (signInError) {
      return { error: "Failed to sign in with Google. Please try again." };
    }
    
    // Return the URL to redirect to
    if (data?.url) {
      return { url: data.url };
    }
    
    return { success: "Successfully authenticated with Google." };
  } catch (error) {
    console.error("Google sign in error:", error);
    return { error: "Failed to sign in with Google. Please try again." };
  }
};

export const signOut = async () => {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/sign-in");
};