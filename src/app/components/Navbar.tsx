
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "./LogoutButton";

export default async function Navbar() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <nav className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-card/95 px-4 py-2 shadow-sm backdrop-blur sm:px-8">
      <Link href="/" aria-label="IdeaHub home" className="shrink-0">
        <Image
          src="/ideahub-logo.png"
          alt="CSCC community logo"
          width={1069}
          height={1069}
          priority
          className="h-12 w-12 object-contain sm:h-16 sm:w-16"
        />
      </Link>

      {/* Navigation links */}
      <div className="hidden gap-8 text-sm font-medium text-foreground md:flex">
        <Link href="/" className="transition-colors hover:text-primary">
          Home
        </Link>

        <Link href="/#ideas" className="transition-colors hover:text-primary">
          Explore Ideas
        </Link>

        <Link href="/#about" className="transition-colors hover:text-primary">
          About
        </Link>
      </div>

      {/* Authentication section */}
      <div className="flex items-center gap-4">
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
    </nav>
  );
}
