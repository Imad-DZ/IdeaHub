
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function NewIdeaPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!title.trim() || !description.trim() || !category) {
      setError("Please complete all fields.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setLoading(false);
        router.push("/login");
        return;
      }

      const { error: insertError } = await supabase
        .from("ideas")
        .insert({
          user_id: user.id,
          title: title.trim(),
          description: description.trim(),
          category,
        });

      setLoading(false);

      if (insertError) {
        setError(insertError.message);
        return;
      }

      router.push("/my_ideas");
      router.refresh();
    } catch (error) {
      setLoading(false);
      setError(
        error instanceof Error ? error.message : "Could not submit your idea."
      );
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-background to-sky-50 px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/"
          className="text-sm text-primary hover:underline"
        >
          ← Back to home
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-foreground">
          Share Your Idea
        </h1>

        <p className="mt-2 text-muted">
          Have an idea that could improve our community? Tell us about it.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-6 rounded-2xl border border-border bg-card p-6 shadow-xl shadow-navy/5 sm:p-8"
        >
          <div>
            <label htmlFor="idea-title" className="mb-2 block text-sm font-semibold">
              Idea title
            </label>

            <input
              id="idea-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              required
              placeholder="Give your idea a clear title"
              className="w-full rounded-lg border border-border bg-background p-3 outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="idea-description" className="mb-2 block text-sm font-semibold">
              Description
            </label>

            <textarea
              id="idea-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={5000}
              required
              rows={6}
              placeholder="Explain your idea, why it matters, and how it could work..."
              className="w-full resize-y rounded-lg border border-border bg-background p-3 outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="idea-category" className="mb-2 block text-sm font-semibold">
              Category
            </label>

            <select
              id="idea-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="w-full rounded-lg border border-border bg-background p-3 outline-none focus:border-primary"
            >
              <option value="">Choose a category</option>
              <option value="Events">Events</option>
              <option value="Projects">Projects</option>
              <option value="Improvements">Improvements</option>
              <option value="Technology">Technology</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-primary px-6 py-3 font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
            >
              {loading ? "Submitting..." : "Submit Idea"}
            </button>

            <Link
              href="/"
              className="text-sm text-muted hover:text-foreground"
            >
              Cancel
            </Link>
          </div>

          <p className="text-xs text-muted">
            Your idea will be reviewed by an administrator before it
            appears publicly.
          </p>
        </form>
      </div>
    </main>
  );
}
