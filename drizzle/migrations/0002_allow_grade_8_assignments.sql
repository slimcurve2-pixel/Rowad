ALTER TABLE public.assignments DROP CONSTRAINT assignments_grade_check;
ALTER TABLE public.assignments ADD CONSTRAINT assignments_grade_check CHECK (grade = ANY (ARRAY[3, 5, 8]));