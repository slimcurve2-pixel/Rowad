<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->
- Data lives in src/lib/store.ts (localStorage) shaped like future tables lessons/questions/attempts/teachers_revenue so it can swap to Lovable Cloud without UI changes.
- Keep existing practice data local; teacher assignments and submissions use Cloud with owner-scoped authenticated functions and random share-token student access, so results reach teachers across devices without exposing other students.
- Stream pronunciation through the server speech route and PCM player; keep gateway credentials server-only and persist access blocks to prevent repeated denied synthesis.
- Store lesson explanation cards in Cloud and mirror them in the existing local store; load prewritten ordered cards before quiz questions and save teacher edits through authenticated RLS-scoped functions, avoiding per-visit AI generation.
- Public explanation reads use the lesson-scoped read_lesson_explanation_cards function, excluding ownership metadata; direct table reads and teacher edits remain RLS-protected.
- Keep subject identifiers on lessons and questions independent from the app brand, so adding school subjects does not require changing learning or assignment data shapes.
- Grades 1–12 are listed from src/lib/grades.ts (UI only); lesson data types stay 3|5 until content for other grades is added. Speaking-corner dialogues live in src/lib/dialogues.ts and use browser speech recognition (free, no server cost) with typed fallback.
- Free conversation (Grade 5+) goes through /api/public/talk with the AI gateway SDK and strict JSON corrections; the daily minute limit and paid-plan gate live in src/lib/free-talk.ts so subscriptions can switch it on later.
