---
okf_version: "0.3"
title: "oriz-status knowledge"
description: "Repository scope, commands, and navigation for oriz-status within the ORIZ site family."
license: AGPL-3.0-or-later
---

# oriz-status knowledge

Custom status page + uptime monitoring for the oriz.in family. CF Worker cron + KV + Astro static. Replaces UptimeRobot.

## Scope and ownership

- Checkout: `subs/oriz-status` inside `oriz-site`.
- This repository owns its local source, commands, architecture, decisions, and review lessons. Family policy and routing belong to the [ORIZ umbrella](../../../okf/index.md).
- Catalog path: `/status/`; declared category: `status`. Manifest status is catalog metadata, not a fresh deployment check.
- This checkout has no checked-out child repositories declared in its root `.gitmodules`.

## Commands

Commands below are taken from the checked-out package manifests. Run them in the listed directory; deploy and publishing commands are not implied by a build.

### `site`

Source: [site/package.json](../site/package.json).

`pnpm install` installs this package.

| Command | Script |
| --- | --- |
| `pnpm run dev` | `astro dev` |
| `pnpm run build` | `astro build` |
| `pnpm run preview` | `astro preview` |
| `pnpm run deploy:pages` | `wrangler pages deploy dist --project-name=oriz-status` |
| `pnpm run deploy:worker:ping` | `wrangler deploy --config workers/wrangler.ping.toml` |
| `pnpm run deploy:worker:api` | `wrangler deploy --config workers/wrangler.api.toml` |
| `pnpm run deploy:all` | `pnpm build && pnpm deploy:pages && pnpm deploy:worker:ping && pnpm deploy:worker:api` |
| `pnpm run typecheck` | `astro check` |
| `pnpm run test` | `vitest run` |

## Local sources

- [README.md](../README.md)
- [AGENTS.md](../AGENTS.md)
- [oriz.json](../oriz.json)

Package scripts and `.gitmodules` describe this checkout. Older README names and URLs may describe a retired deployment; use the umbrella route table before deploying.
