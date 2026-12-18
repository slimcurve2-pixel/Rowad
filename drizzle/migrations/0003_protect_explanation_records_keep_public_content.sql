DROP POLICY IF EXISTS students_read_explanations ON public.lesson_explanations;

CREATE FUNCTION public.read_lesson_explanation_cards(p_lesson_id text)
RETURNS TABLE (id uuid, lesson_id text, card_order integer, arabic_text text, english_example text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT e.id, e.lesson_id, e.card_order, e.arabic_text, e.english_example
  FROM public.lesson_explanations AS e
  WHERE e.lesson_id = p_lesson_id
    AND char_length(p_lesson_id) BETWEEN 1 AND 100
  ORDER BY e.card_order
  LIMIT 4;
$$;

REVOKE ALL ON FUNCTION public.read_lesson_explanation_cards(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.read_lesson_explanation_cards(text) TO anon, authenticated, service_role;
COMMENT ON FUNCTION public.read_lesson_explanation_cards(text) IS 'Public educational content for one lesson only; excludes teacher ownership and creation metadata. Teacher writes remain subject to existing RLS.';