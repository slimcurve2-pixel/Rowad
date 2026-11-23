import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
type Lang = "ar" | "en";
const dict = {
  appName: ["روّاد", "Rowad"],
  subject: ["اللغة الإنجليزية", "English"],
  tagline: ["تدرّب على دروس الإنجليزي بطريقة ممتعة", "Practice English lessons the fun way"],
  chooseGrade: ["اختر صفك", "Choose your grade"],
  grade: ["الصف", "Grade"],
  student: ["وضع الطالب", "Student practice"],
  teacher: ["لوحة المعلم", "Teacher dashboard"],
  lessons: ["الدروس", "Lessons"],
  questions: ["سؤال", "questions"],
  start: ["ابدأ", "Start"],
  yourName: ["اسمك", "Your name"],
  teacherCode: ["كود المعلم (اختياري)", "Teacher code (optional)"],
  check: ["تحقق", "Check"],
  next: ["التالي", "Next"],
  correct: ["إجابة صحيحة! 🎉", "Correct! 🎉"],
  wrong: ["إجابة خاطئة", "Not quite"],
  result: ["نتيجتك", "Your score"],
  retry: ["أعد المحاولة", "Try again"],
  back: ["رجوع", "Back"],
  free: ["الإطلاق المجاني", "Free Launch Mode"],
  paid: ["الخطة المدفوعة", "Paid Plan Mode"],
} satisfies Record<string, [string, string]>;
export type Key = keyof typeof dict;
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string }>({ lang: "ar", setLang: () => {}, t: (k) => dict[k][0] });
export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ar");
  useEffect(() => { const s = localStorage.getItem("lang"); if (s === "en" || s === "ar") setLang(s); }, []);
  useEffect(() => { localStorage.setItem("lang", lang); document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; }, [lang]);
  return <Ctx.Provider value={{ lang, setLang, t: (k) => dict[k][lang === "ar" ? 0 : 1] }}>{children}</Ctx.Provider>;
}
export const useI18n = () => useContext(Ctx);
