/** Free spoken conversation (Grade 5+). Daily limit per device; paid-plan gate ready for subscriptions. */
export const FREE_TALK_MIN_GRADE = 5;
export const FREE_TALK_DAILY_SECONDS = 5 * 60;
export type TalkMsg = { role: "user" | "assistant"; text: string };
export type TalkReply = { reply: string; has_mistake: boolean; corrected: string; mistake_ar: string };

export const freeTalkAllowedGrade = (grade: number) => grade >= FREE_TALK_MIN_GRADE;
/** Free in Free Launch Mode; in Paid Plan Mode only for subscribed students. */
export const freeTalkUnlocked = (mode: "free" | "paid", subscribed: boolean) => mode === "free" || subscribed;
export const secondsLeft = (used: number) => Math.max(0, FREE_TALK_DAILY_SECONDS - Math.max(0, used));

const key = (day: string) => `rowad-talk-${day}`;
export const today = () => new Date().toISOString().slice(0, 10);
export function usedToday(): number {
  if (typeof localStorage === "undefined") return 0;
  return Number(localStorage.getItem(key(today())) ?? 0) || 0;
}
export function addUsed(seconds: number) {
  localStorage.setItem(key(today()), String(usedToday() + Math.round(seconds)));
}
