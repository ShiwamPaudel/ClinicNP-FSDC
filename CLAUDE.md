# ClinicNP: instructions for the coding agent

Clinic and pharmacy software for Nepal. This install is live at Family Smile Dental Care Center. Next.js (App Router), TypeScript, libSQL, Tailwind v4, vitest, pnpm.

The project documents are in `prod-docs/`. That folder is private and gitignored: never commit it, and never copy logins, hostnames or patient details from it into a tracked file.

## Read before you change code

1. `prod-docs/Memory.md`: the top of the file to the end of **CURRENT STATE**, and the last three session entries. The file is very large, so search the rest by keyword (`D-` decisions, `C-` sessions).
2. `prod-docs/Rules.md`: all of it. It overrides your defaults.
3. Whichever of these the task touches:

| Task | Read |
|---|---|
| What a feature or field should do | the matching section of `PRD.md` |
| Tables, data flow, algorithms, where code belongs | `Architecture.md` |
| Anything on screen or in print | `Design.md` |
| Migrations, deploys, production data | `Deploy.md` |
| Acceptance checks for a phase | `Phases.md` |

If the owner asks for something these documents contradict, do what the owner asks, say what it contradicts, and update the document.

## Easy to get wrong

- **`.env.local` points at the live database** (checked 2026-12-22). `pnpm dev`, every `pnpm db:*` command and any script that reads it act on the clinic's real data. To try something out, set `TURSO_DATABASE_URL` to a local `file:` database first. Get the owner's go-ahead and take a backup before changing live data or its schema. Never run `db:seed` or `db:reset` against it.
- Money is integer paisa. Nepali dates go through `src/lib/bs.ts`. SQL lives only in `src/lib/repos/`.
- Every clinic or pharmacy page, action and route calls `requireModule` on the server.
- Text on screen is plain and short, with no technical words or vendor names.
- Never edit a migration that has been applied. Add a new one.

## Before you say it is done

- Always: `pnpm typecheck` and `pnpm test`.
- If screen text or a page changed: `pnpm sweep` and `pnpm run audit` (not `pnpm audit`, which is a different command).
- Before a deploy: `pnpm build` as well, never while `pnpm dev` is running.
- Say what you did not check, such as not having opened the screen in a browser.
- Update the documents the change made out of date, and add a session entry of 15 lines or fewer at the end of `Memory.md`, dated in BS. Its history is append-only.

## Git

- Commit locally on `main`. Never push or open a pull request: the owner pushes.
- Do not use git worktrees. `prod-docs/` and `.env.local` are gitignored, so a worktree would not have them.

## Plans and specs

Save them in `prod-docs/plans/` as `YYYY-MM-DD-<topic>.md`, not in `docs/`, and do not commit them. This applies to plugins and skills that have their own default location too.
