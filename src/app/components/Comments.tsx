
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Comment = {
  id: string;
  content: string;
  user_id: string;
  created_at: string;
  profiles: {
    username: string;
  } | null;
};

export default function Comments({
  ideaId,
  initialComments,
  commentsUnavailable = false,
}: {
  ideaId: string;
  initialComments: Comment[];
  commentsUnavailable?: boolean;
}) {
  const router = useRouter();
  const supabase = createClient();

  const comments = initialComments;
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    const cleanContent = content.trim();

    if (!cleanContent) {
      setError("Please write a comment.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        router.push("/login");
        return;
      }

      const { error: insertError } = await supabase
        .from("comments")
        .insert({
          idea_id: ideaId,
          user_id: user.id,
          content: cleanContent,
        });

      if (insertError) throw insertError;

      setContent("");

      // Ask the server to fetch the latest comments.
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not post comment."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-bold text-navy">
        Comments ({comments.length})
      </h2>

      {commentsUnavailable && (
        <p className="mt-2 text-sm text-muted" role="status">
          Comments or author names couldn&apos;t be loaded.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-5">
        <label
          htmlFor={`comment-content-${ideaId}`}
          className="mb-2 block text-sm font-medium text-foreground"
        >
          Leave a comment
        </label>
        <textarea
          id={`comment-content-${ideaId}`}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write your comment..."
          rows={4}
          maxLength={2000}
          className="w-full rounded-xl border border-border bg-card p-4 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
        />

        {error && (
          <p className="mt-2 text-sm text-danger" role="alert">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-3 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-50"
        >
          {loading ? "Posting..." : "Post comment"}
        </button>
      </form>

      <div className="mt-8 space-y-4">
        {commentsUnavailable ? null : comments.length === 0 ? (
          <p className="text-sm text-muted">
            No comments yet. Be the first to comment!
          </p>
        ) : (
          comments.map((comment) => (
            <article
              key={comment.id}
              className="rounded-xl border border-border bg-card p-4"
            >
              <p className="font-semibold text-navy">
                {comment.profiles?.username ?? "Member"}
              </p>

              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">
                {comment.content}
              </p>

              <p className="mt-3 text-xs text-muted">
                {new Date(comment.created_at).toLocaleString()}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
