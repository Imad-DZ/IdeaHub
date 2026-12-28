REVOKE SELECT ON TABLE public.ideas FROM PUBLIC, anon;
GRANT SELECT (id, title, description, category, status, created_at)
  ON TABLE public.ideas TO anon;
GRANT SELECT ON TABLE public.ideas TO authenticated;
ALTER TABLE public.ideas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS ideas_public_approved_select ON public.ideas;
CREATE POLICY ideas_public_approved_select
  ON public.ideas
  FOR SELECT
  TO anon, authenticated
  USING (status = 'approved');

DROP POLICY IF EXISTS ideas_public_approved_guard ON public.ideas;
CREATE POLICY ideas_public_approved_guard
  ON public.ideas
  AS RESTRICTIVE
  FOR SELECT
  TO anon
  USING (status = 'approved');

REVOKE ALL ON TABLE public.votes FROM PUBLIC, anon, authenticated;
GRANT SELECT (idea_id, user_id), INSERT (idea_id, user_id), DELETE
  ON TABLE public.votes TO authenticated;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS idea_votes_select_own ON public.votes;
CREATE POLICY idea_votes_select_own
  ON public.votes
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS idea_votes_select_own_guard ON public.votes;
CREATE POLICY idea_votes_select_own_guard
  ON public.votes
  AS RESTRICTIVE
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS idea_votes_insert_own ON public.votes;
CREATE POLICY idea_votes_insert_own
  ON public.votes
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.ideas AS i
      WHERE i.id = idea_id AND i.status = 'approved'
    )
  );

DROP POLICY IF EXISTS idea_votes_insert_own_guard ON public.votes;
CREATE POLICY idea_votes_insert_own_guard
  ON public.votes
  AS RESTRICTIVE
  FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.ideas AS i
      WHERE i.id = idea_id AND i.status = 'approved'
    )
  );

DROP POLICY IF EXISTS idea_votes_delete_own ON public.votes;
CREATE POLICY idea_votes_delete_own
  ON public.votes
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS idea_votes_delete_own_guard ON public.votes;
CREATE POLICY idea_votes_delete_own_guard
  ON public.votes
  AS RESTRICTIVE
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE OR REPLACE FUNCTION public.get_public_idea_vote_counts()
RETURNS TABLE (idea_id text, vote_count bigint, has_voted boolean)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT
    i.id::text,
    count(v.idea_id),
    COALESCE(bool_or(v.user_id = (SELECT auth.uid())), false)
  FROM public.ideas AS i
  LEFT JOIN public.votes AS v ON v.idea_id = i.id
  WHERE i.status = 'approved'
  GROUP BY i.id;
$function$;

REVOKE ALL ON FUNCTION public.get_public_idea_vote_counts()
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_idea_vote_counts()
  TO anon, authenticated;
