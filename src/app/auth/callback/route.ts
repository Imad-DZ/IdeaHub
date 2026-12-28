
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get("code");
  const error = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  // Google or Supabase returned an authentication error
  if (error) {
    console.error("Google OAuth error:", error, errorDescription);

    return NextResponse.redirect(
      new URL(
        `/signup?error=${encodeURIComponent(errorDescription || error)}`,
        origin
      )
    );
  }

  if (!code) {
    return NextResponse.redirect(
      new URL("/signup?error=missing_auth_code", origin)
    );
  }

  if (!hasSupabaseConfig()) {
    return NextResponse.redirect(
      new URL("/signup?error=supabase_not_configured", origin)
    );
  }

  const supabase = await createClient();

  const { error: exchangeError } =
    await supabase.auth.exchangeCodeForSession(code);

  if (exchangeError) {
    console.error("Session exchange failed:", exchangeError.message);

    return NextResponse.redirect(
      new URL("/signup?error=session_exchange_failed", origin)
    );
  }

  return NextResponse.redirect(new URL("/", origin));
}
