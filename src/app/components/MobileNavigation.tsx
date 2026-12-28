"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import LogoutButton from "./LogoutButton";

export default function MobileNavigation({
  isLoggedIn,
}: {
  isLoggedIn: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <div className="relative md:hidden">
      <button
        type="button"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        aria-controls="mobile-site-menu"
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-navy transition hover:bg-background focus-visible:outline-primary"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-5 w-5"
        >
          {isOpen ? (
            <path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" />
          ) : (
            <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
          )}
        </svg>
      </button>

      <div
        id="mobile-site-menu"
        className={`${isOpen ? "block" : "hidden"} absolute right-0 top-full z-50 mt-3 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-border bg-card p-3 shadow-xl shadow-navy/10`}
      >
        <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
          Menu
        </p>
        <nav aria-label="Mobile navigation" className="space-y-1">
          <Link
            href="/"
            onClick={closeMenu}
            className="block rounded-xl px-3 py-3 text-sm font-medium text-foreground transition hover:bg-background hover:text-primary"
          >
            Home
          </Link>
          <Link
            href="/#ideas"
            onClick={closeMenu}
            className="block rounded-xl px-3 py-3 text-sm font-medium text-foreground transition hover:bg-background hover:text-primary"
          >
            Explore ideas
          </Link>
          <Link
            href="/about"
            onClick={closeMenu}
            className="block rounded-xl px-3 py-3 text-sm font-medium text-foreground transition hover:bg-background hover:text-primary"
          >
            About
          </Link>
        </nav>

        <div className="my-2 border-t border-border" />

        {isLoggedIn ? (
          <div className="space-y-2">
            <Link
              href="/my_ideas"
              onClick={closeMenu}
              className="block rounded-xl px-3 py-3 text-sm font-semibold text-foreground transition hover:bg-background hover:text-primary"
            >
              My ideas
            </Link>
            <LogoutButton className="w-full rounded-xl bg-background px-3 py-3 text-left text-sm font-semibold text-foreground transition hover:bg-border" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/login"
              onClick={closeMenu}
              className="rounded-xl border border-border px-3 py-3 text-center text-sm font-semibold text-foreground transition hover:bg-background"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              onClick={closeMenu}
              className="rounded-xl bg-primary px-3 py-3 text-center text-sm font-semibold text-white transition hover:bg-primary-hover"
            >
              Get started
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
