# oriz-status - agent guide

## Commands

Run in `site`; commands come from `site/package.json`.

- Install: `npm ci`.
- dev: `npm run dev`.
- build: `npm run build`.
- typecheck: `npm run typecheck`.
- test: `npm run test`.
- preview: `npm run preview`.

## Ownership

- This scope is `subs/oriz-status` inside the ORIZ family.
- Repository knowledge: [okf/index.md](./okf/index.md).
- Family instructions: [oriz-site AGENTS.md](../../AGENTS.md).
- Workspace standards: [C:/ws/AGENTS.md](../../../../../../AGENTS.md).
- Put implementation details and review lessons in the owning repository bundle. Work in the child first, then update parent Git pointers bottom-up.

## Rules

- Keep public status content readable without sign-in. Never expose server secrets in public variables.
- Use the shared ORIZ design; deployment scripts in the manifest are not authorization to deploy.
- Keep credentials out of tracked files. Preserve existing child work. Do not create CLAUDE.md or log.md.
