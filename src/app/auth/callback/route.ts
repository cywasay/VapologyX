import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "../../../utils/supabase/server";

// Pages an email link may send someone on to. Anything else goes to the home page, so the link can't be bent
// into a redirect to another site.
const NEXT_PAGES = ["/admin/reset-password", "/account"];

// The links in a new customer's confirmation email and in a password reset email land here.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = request.nextUrl.searchParams.get("next") ?? "";
  if (code) await createClient(await cookies()).auth.exchangeCodeForSession(code);
  return NextResponse.redirect(new URL(NEXT_PAGES.includes(next) ? next : "/", request.nextUrl.origin));
}
