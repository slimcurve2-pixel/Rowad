CREATE TABLE public.class_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  grade integer NOT NULL CHECK (grade BETWEEN 1 AND 12),
  title text NOT NULL,
  join_code text NOT NULL UNIQUE DEFAULT upper(substr(gen_random_uuid()::text, 1, 8)),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX class_challenges_owner_id_idx ON public.class_challenges (owner_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.class_challenges TO authenticated;
GRANT ALL ON public.class_challenges TO service_role;
ALTER TABLE public.class_challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "teacher_owns_class_challenges" ON public.class_challenges
  FOR ALL TO authenticated
  USING (owner_id = (select auth.uid()))
  WITH CHECK (owner_id = (select auth.uid()));

CREATE TABLE public.class_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id uuid NOT NULL REFERENCES public.class_challenges(id) ON DELETE CASCADE,
  alias text NOT NULL,
  participant_token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (challenge_id, alias)
);
CREATE INDEX class_participants_challenge_id_idx ON public.class_participants (challenge_id);
GRANT SELECT ON public.class_participants TO authenticated;
GRANT ALL ON public.class_participants TO service_role;
ALTER TABLE public.class_participants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "teacher_reads_class_participants" ON public.class_participants
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.class_challenges c
    WHERE c.id = class_participants.challenge_id AND c.owner_id = (select auth.uid())
  ));

CREATE TABLE public.class_weekly_stars (
  participant_id uuid NOT NULL REFERENCES public.class_participants(id) ON DELETE CASCADE,
  week_start date NOT NULL,
  lesson_id text NOT NULL,
  stars integer NOT NULL CHECK (stars BETWEEN 1 AND 3),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (participant_id, week_start, lesson_id)
);
GRANT SELECT ON public.class_weekly_stars TO authenticated;
GRANT ALL ON public.class_weekly_stars TO service_role;
ALTER TABLE public.class_weekly_stars ENABLE ROW LEVEL SECURITY;
CREATE POLICY "teacher_reads_class_weekly_stars" ON public.class_weekly_stars
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.class_participants p
    JOIN public.class_challenges c ON c.id = p.challenge_id
    WHERE p.id = class_weekly_stars.participant_id AND c.owner_id = (select auth.uid())
  ));

CREATE OR REPLACE FUNCTION public.join_class_challenge(p_join_code text, p_alias text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_challenge public.class_challenges%ROWTYPE;
  v_participant public.class_participants%ROWTYPE;
BEGIN
  IF char_length(trim(p_alias)) < 2 OR char_length(trim(p_alias)) > 30 THEN
    RAISE EXCEPTION 'ALIAS_LENGTH';
  END IF;
  SELECT * INTO v_challenge FROM public.class_challenges
    WHERE join_code = upper(trim(p_join_code)) AND active = true;
  IF NOT FOUND THEN RAISE EXCEPTION 'CLASS_CODE_NOT_FOUND'; END IF;
  BEGIN
    INSERT INTO public.class_participants (challenge_id, alias)
      VALUES (v_challenge.id, trim(p_alias)) RETURNING * INTO v_participant;
  EXCEPTION WHEN unique_violation THEN
    RAISE EXCEPTION 'ALIAS_TAKEN';
  END;
  RETURN jsonb_build_object(
    'participant_id', v_participant.id,
    'participant_token', v_participant.participant_token,
    'challenge_id', v_challenge.id,
    'title', v_challenge.title,
    'grade', v_challenge.grade,
    'alias', v_participant.alias
  );
END;
$$;
REVOKE ALL ON FUNCTION public.join_class_challenge(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.join_class_challenge(text, text) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.read_class_challenge(p_participant_token uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_participant public.class_participants%ROWTYPE;
  v_challenge public.class_challenges%ROWTYPE;
  v_week date := date_trunc('week', current_date)::date;
BEGIN
  SELECT * INTO v_participant FROM public.class_participants WHERE participant_token = p_participant_token;
  IF NOT FOUND THEN RAISE EXCEPTION 'PARTICIPANT_NOT_FOUND'; END IF;
  SELECT * INTO v_challenge FROM public.class_challenges WHERE id = v_participant.challenge_id AND active = true;
  IF NOT FOUND THEN RAISE EXCEPTION 'CLASS_CODE_NOT_FOUND'; END IF;
  RETURN (
    WITH board AS (
      SELECT cp.id, cp.alias, coalesce(sum(cws.stars), 0)::integer AS stars
      FROM public.class_participants cp
      LEFT JOIN public.class_weekly_stars cws
        ON cws.participant_id = cp.id AND cws.week_start = v_week
      WHERE cp.challenge_id = v_challenge.id
      GROUP BY cp.id, cp.alias
    ), ranked AS (
      SELECT alias, stars, row_number() OVER (ORDER BY stars DESC, alias ASC) AS rank
      FROM board
    )
    SELECT jsonb_build_object(
      'participant_id', v_participant.id,
      'alias', v_participant.alias,
      'challenge_id', v_challenge.id,
      'title', v_challenge.title,
      'grade', v_challenge.grade,
      'week_start', v_week,
      'rankings', coalesce((
        SELECT jsonb_agg(jsonb_build_object('alias', alias, 'stars', stars, 'rank', rank) ORDER BY rank)
        FROM ranked
      ), '[]'::jsonb)
    )
  );
END;
$$;
REVOKE ALL ON FUNCTION public.read_class_challenge(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.read_class_challenge(uuid) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.record_class_lesson(p_participant_token uuid, p_lesson_id text, p_stars integer)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_participant public.class_participants%ROWTYPE;
  v_challenge public.class_challenges%ROWTYPE;
BEGIN
  IF p_stars NOT BETWEEN 1 AND 3 OR p_lesson_id !~ '^g[0-9]+-[a-zA-Z0-9-]{1,90}$' THEN
    RAISE EXCEPTION 'INVALID_PROGRESS';
  END IF;
  SELECT * INTO v_participant FROM public.class_participants WHERE participant_token = p_participant_token;
  IF NOT FOUND THEN RAISE EXCEPTION 'PARTICIPANT_NOT_FOUND'; END IF;
  SELECT * INTO v_challenge FROM public.class_challenges WHERE id = v_participant.challenge_id AND active = true;
  IF NOT FOUND OR split_part(p_lesson_id, '-', 1) <> 'g' || v_challenge.grade::text THEN
    RAISE EXCEPTION 'LESSON_NOT_IN_CLASS';
  END IF;
  INSERT INTO public.class_weekly_stars (participant_id, week_start, lesson_id, stars)
    VALUES (v_participant.id, date_trunc('week', current_date)::date, p_lesson_id, p_stars)
  ON CONFLICT (participant_id, week_start, lesson_id)
    DO UPDATE SET stars = greatest(public.class_weekly_stars.stars, EXCLUDED.stars), updated_at = now();
  RETURN jsonb_build_object('ok', true);
END;
$$;
REVOKE ALL ON FUNCTION public.record_class_lesson(uuid, text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_class_lesson(uuid, text, integer) TO anon, authenticated, service_role;