import { queryOptions } from "@tanstack/react-query";
import { getExplanations } from "./explanations.functions";
import { EXPLANATION_SEED } from "./explanations";
export const explanationsQuery = (lesson_id: string) => queryOptions({ queryKey: ["lesson-explanations", lesson_id], queryFn: async () => {
  try { const cards = await getExplanations({ data: { lesson_id } }); return cards.length ? cards : EXPLANATION_SEED.filter(c => c.lesson_id === lesson_id); }
  catch { return EXPLANATION_SEED.filter(c => c.lesson_id === lesson_id); }
}, staleTime: 0, retry: false });