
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
}: {
  ideaId: string;
  initialComments: Comment[];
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
      <h2 className="text-2xl font-bold text-gray-900">
        Comments ({comments.length})
      </h2>

      <form onSubmit={handleSubmit} className="mt-5">
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write your comment..."
          rows={4}
          maxLength={2000}
          className="w-full rounded-xl border border-gray-300 p-4 text-sm outline-none focus:border-blue-600"
        />

        {error && (
          <p className="mt-2 text-sm text-red-600">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-3 rounded-lg bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {loading ? "Posting..." : "Post comment"}
        </button>
      </form>

      <div className="mt-8 space-y-4">
        {comments.length === 0 ? (
          <p className="text-sm text-gray-500">
            No comments yet. Be the first to comment!
          </p>
        ) : (
          comments.map((comment) => (
            <article
              key={comment.id}
              className="rounded-xl border border-gray-200 p-4"
            >
              <p className="font-semibold text-gray-900">
                {comment.profiles?.username ?? "Member"}
              </p>

              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                {comment.content}
              </p>

              <p className="mt-3 text-xs text-gray-400">
                {new Date(comment.created_at).toLocaleString()}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
