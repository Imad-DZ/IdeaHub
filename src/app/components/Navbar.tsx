
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import MobileNavigation from "./MobileNavigation";
import LogoutButton from "./LogoutButton";

export default async function Navbar() {
  let user = null;
  if (hasSupabaseConfig()) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    user = data.user;
  }

  return (
    <nav
      aria-label="Main navigation"
      className="sticky top-0 z-40 border-b border-border bg-card/95 px-4 shadow-sm backdrop-blur sm:px-8"
    >
      <div className="relative mx-auto flex w-full max-w-7xl items-center justify-between py-2.5">
        <Link
          href="/"
          aria-label="IdeaHub home"
          className="flex shrink-0 items-center gap-3"
        >
          <Image
            src="/ideahub-logo.png"
            alt="CSCC community logo"
            width={1069}
            height={1069}
            sizes="(min-width: 640px) 64px, 48px"
            className="h-12 w-12 object-contain sm:h-14 sm:w-14"
          />
          <span className="leading-tight">
            <span className="block text-lg font-bold tracking-tight text-navy">
              IdeaHub
            </span>
            <span className="hidden text-xs text-muted sm:block">
              Community ideas
            </span>
          </span>
        </Link>

        <div className="hidden gap-8 text-sm font-medium text-foreground md:flex">
          <Link href="/" className="transition-colors hover:text-primary">
            Home
          </Link>

          <Link href="/#ideas" className="transition-colors hover:text-primary">
            Explore Ideas
          </Link>

          <Link href="/about" className="transition-colors hover:text-primary">
            About
          </Link>
        </div>

        <div className="hidden items-center gap-4 md:flex">
          {user ? (
            <>
              <Link href="/my_ideas" className="text-sm font-semibold text-foreground hover:text-primary">
                My ideas
              </Link>

              <LogoutButton />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-semibold text-foreground hover:text-primary"
              >
                Log in
              </Link>

              <Link
                href="/signup"
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <MobileNavigation isLoggedIn={Boolean(user)} />
      </div>
    </nav>
  );
}
