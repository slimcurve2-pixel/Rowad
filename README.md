# Rowad

Build a mobile-first educational web app in Arabic and English for primary school English (Grades 3 and 5), designed to start completely free and later support paid subscriptions with a revenue-share tracking system for teachers.

Core features to include:

1. Home / Grade Selector: Choose Grade 3 or Grade 5 (English), with a clean student practice mode and a Teacher / Admin dashboard.

2. Lesson & Question Bank View: Browse units and lessons, take short interactive quizzes with immediate feedback and clear Arabic explanations for mistakes, and see a summary score at the end.

3. Teacher Dashboard: Filter student performance by grade and lesson, see weak topics/questions, generate or paste structured questions from lesson notes/PDF summaries, and assign a teacher referral code (e.g., TCH-101).

4. Monetization & Teacher Share Readiness: Include a clear status toggle between "Free Launch Mode" and "Paid Plan Mode", plus a simple teacher commission tracker showing referred students and calculated revenue share percentage (configurable, e.g. 25%).

Keep the UI clean, fast on mobile screens, and structured so it can connect cleanly to Supabase tables (lessons, questions, attempts, teachers_revenue).  



[

  {

    "grade": 3,

    "subject": "English",

    "unit": "Unit 1 - My Family",

    "skill": "Vocabulary",

    "question": "My father's brother is my ______.",

    "options": ["sister", "uncle", "mother", "teacher"],

    "correct_index": 1,

    "explanation_ar": "أخ الأب يُسمّى uncle (العم أو الخال)."

  },

  {

    "grade": 5,

    "subject": "English",

    "unit": "Unit 2 - Daily Routines",

    "skill": "Grammar",

    "question": "She ______ to school every morning.",

    "options": ["go", "goes", "going", "gone"],

    "correct_index": 1,

    "explanation_ar": "مع الضمير المفرد She في المضارع البسيط نضيف (es) للفعل الأساسي ليصبح goes."

  }

]

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b9965bff-fd1d-4428-88a8-22006ea6dc95).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
