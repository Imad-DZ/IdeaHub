
import GoogleSignInButton from "../components/GoogleSignInButton";
import Link from "next/link";

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-lg">

        <Link href="/" className="mb-8 block text-2xl font-bold text-primary">
          IdeaHub<span className="text-foreground">.</span>
        </Link>

        <h1 className="mb-2 text-3xl font-bold text-foreground">
          Create your account
        </h1>

        <p className="mb-8 text-muted">
          Join IdeaHub and share your ideas.
        </p>

        {/* Google Sign Up */}
        <GoogleSignInButton />

        {/* Separator */}
        <div className="my-6 flex items-center gap-4">
          <div className="h-px flex-1 bg-border" />
          <span className="text-sm text-muted">or sign up with email</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        {/* Email Signup Form - not connected yet */}
        <form className="space-y-5">
          <div>
            <label htmlFor="username" className="mb-2 block text-sm font-medium text-foreground">
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              placeholder="Choose a username"
              className="w-full rounded-lg border border-border bg-background p-3 text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-foreground">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
              className="w-full rounded-lg border border-border bg-background p-3 text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-foreground">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Create a password"
              className="w-full rounded-lg border border-border bg-background p-3 text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-primary p-3 font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            Create account
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-muted">
          Already have an account?{" "}
          <a
            href="/login"
            className="font-semibold text-primary hover:underline"
          >
            Log in
          </a>
        </p>
      </div>
    </main>
  );
}
