export type Stage = { id: "primary" | "intermediate" | "secondary"; ar: string; en: string; grades: { n: number; ar: string; en: string }[] };
const ord = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس"];
const mk = (start: number, count: number, arStage: string, enStage: string) =>
  Array.from({ length: count }, (_, i) => ({ n: start + i, ar: `${ord[i] ?? ""} ${arStage}`, en: `${enStage} ${i + 1}` }));
export const STAGES: Stage[] = [
  { id: "primary", ar: "المرحلة الابتدائية", en: "Primary", grades: mk(1, 6, "ابتدائي", "Primary") },
  { id: "intermediate", ar: "المرحلة المتوسطة", en: "Intermediate", grades: mk(7, 3, "متوسط", "Intermediate") },
  { id: "secondary", ar: "المرحلة الثانوية", en: "Secondary", grades: mk(10, 3, "ثانوي", "Secondary") },
];
export const ALL_GRADES = STAGES.flatMap((s) => s.grades);
export const gradeInfo = (n: number) => ALL_GRADES.find((g) => g.n === n);
