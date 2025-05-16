import { getUser } from "@/queries/user";
import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const encodedRedirectTo = requestUrl.searchParams.get("redirect") || "/dashboard";
  const priceId = decodeURIComponent(
    requestUrl.searchParams.get("priceId") || ""
  );
  const discountCode = decodeURIComponent(
    requestUrl.searchParams.get("discountCode") || ""
  );
  const redirectTo = decodeURIComponent(encodedRedirectTo);

  const supabase = await createClient();

  if (code) {
    await supabase.auth.exchangeCodeForSession(code);
    const userData = await getUser();
    // Handle any additional user setup if needed
  }

  // Handle checkout if priceId exists
  if (priceId && priceId !== "") {
    // await createCheckoutSession({ priceId, discountCode });
  }

  // Redirect to the intended page
  return NextResponse.redirect(`${requestUrl.origin}${redirectTo}`);
} 