
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Props = {
  ideaId: string;
};

export default function IdeaReviewActions({ ideaId }: Props) {
  const router = useRouter();
  const supabase = createClient();

  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function approveIdea() {
    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.rpc("approve_idea", {
        idea_id: ideaId,
      });

      if (error) throw error;
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not approve this idea."
      );
    } finally {
      setLoading(false);
    }
  }

  async function rejectIdea() {
    if (!reason.trim()) {
      setMessage("Please provide a rejection reason.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.rpc("reject_idea", {
        idea_id: ideaId,
        reason: reason.trim(),
      });

      if (error) throw error;
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not reject this idea."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-5 border-t border-border pt-4">
      {!rejecting ? (
        <div className="flex flex-wrap gap-3">
          <button
            onClick={approveIdea}
            disabled={loading}
            className="rounded-lg bg-green-600 px-5 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? "Processing..." : "Approve"}
          </button>

          <button
            onClick={() => setRejecting(true)}
            disabled={loading}
            className="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            Reject
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <label htmlFor={`rejection-reason-${ideaId}`} className="block text-sm font-medium">
            Reason for rejection
          </label>

          <textarea
            id={`rejection-reason-${ideaId}`}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why this idea was rejected..."
            className="w-full rounded-lg border border-border bg-background p-3 text-sm"
            rows={3}
          />

          <div className="flex gap-3">
            <button
              onClick={rejectIdea}
              disabled={loading || !reason.trim()}
              className="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              {loading ? "Processing..." : "Confirm rejection"}
            </button>

            <button
              onClick={() => {
                setRejecting(false);
                setReason("");
                setMessage("");
              }}
              disabled={loading}
              className="rounded-lg border border-border px-5 py-2 text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {message && (
        <p className="mt-3 text-sm text-red-600">{message}</p>
      )}
    </div>
  );
}
