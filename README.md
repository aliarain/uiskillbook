<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/uiskillbook-mark-dark.svg">
    <img src="public/brand/uiskillbook-mark.svg" alt="" width="40" height="40">
  </picture>
</p>

# UI Skillbook

**The field guide for building interfaces with AI.**

Curated UI skills, rules, patterns, and agent instructions for humans and coding
agents — built for developers browsing manually, AI agents consuming structured
skills, and designers looking for implementation guidance.

[uiskillbook.com](https://www.uiskillbook.com)

## What it is

UI Skillbook answers one question: *"I'm building this UI — what skill should my
agent know before touching the code?"* Not: here are five thousand random prompts.

- **Skills** — single, focused instructions (`optical-alignment`, `spacing-rhythm`,
  `pressed-button-feedback`...) with a predictable schema, rendered for humans and
  copy-pasteable for agents.
- **Chapters** — multi-skill lessons on a practical problem ("Making buttons feel
  right", "Designing dense dashboards").
- **Collections** — skills grouped around a job to be done ("Ship a polished landing
  page", "Audit accessibility").
- **Agents** — per-agent pages (Claude Code, Codex, Cursor, OpenCode, Copilot,
  Command Code) showing which skills work where.
- **CLI** and **MCP server** — the same catalog, reachable from a terminal or
  directly by an agent over Model Context Protocol.

## CLI

```bash
npx uiskillbook start
npx uiskillbook categories
npx uiskillbook list --category motion
npx uiskillbook get pressed-button-feedback
npx uiskillbook siteplane --group "Overlays & disclosure"
```

A thin client over `uiskillbook.com/skills/registry.json` and each skill's
`llms.txt` — no local content bundle. Source: [`bin/uiskillbook.ts`](bin/uiskillbook.ts).

## MCP

```
https://www.uiskillbook.com/mcp
```

Hand-rolled JSON-RPC 2.0 over HTTP (`initialize`, `tools/list`, `tools/call`) —
no SDK dependency. Tools: `list_skills`, `get_skill`, `search`, `get_stats`,
`get_design_md`, `list_siteplane_components`. Source:
[`src/app/mcp/route.ts`](src/app/mcp/route.ts).

## Tech stack

- [Next.js](https://nextjs.org) (App Router, TypeScript) deployed on [Vercel](https://vercel.com)
- raptrx-ui as the design system, built on [Siteplane UI](https://ui.siteplane.io): components installed as source under `src/raptrx-ui` from the `@raptrx` registry with the shadcn CLI (see [`DESIGN.md`](DESIGN.md))
- Tailwind CSS v4, through the raptrx-ui stylesheet
- Content as markdown, indexed at build time — no database

## Getting started

```bash
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm run lint    # eslint
```

## Content model

Every locally-authored skill lives in `content/skills/<slug>/SKILL.md`: YAML
frontmatter plus a markdown body with a fixed section structure.

```yaml
---
name: optical-alignment
title: Optical Alignment
description: Align interface elements by perceived visual weight, not just mathematical geometry.
author:
  name: Your Name
  url: https://example.com
categories: [visual, typography]
agents: [claude-code, codex, cursor, opencode, universal]
tasks: [landing-page, navigation]
tags: [icons, alignment]
version: 1.0.0
updated_at: "2026-09-01"
license: MIT
curated: true
---

# Optical Alignment

## When to use
## Principles
## Instructions
## Examples
## Avoid
## References
```

`content/chapters/*.md` and `content/collections/*.md` follow the same pattern —
frontmatter plus a `skills: [slug, slug, ...]` list referencing skills by slug.

### Siteplane UI entries

`content/skills/siteplane-*` holds one entry per Siteplane UI component and
`content/collections/siteplane-ui.md` lists them. They are generated: the text
comes from our own guidance in `content/siteplane-ui/guidance/*.json`, joined with
Siteplane's live `registry.json`, `llms.txt` and component index. Edit the
guidance, then run:

```bash
npm run generate:siteplane   # rewrite the entries; fails on a component without guidance
npm run check:siteplane      # flag guidance that repeats Siteplane's docs wording
```

### External skills

Not every skill needs to be hosted here. `content/external-skills.json` indexes
skills that live in other public repositories — metadata only (title, description,
categories, author, source link), no copied content. Their detail pages link out to
the source and offer a "Copy for agent" prompt that points an agent at the raw file
directly, the same way UI Skillbook's own agent-discovery routes work. Skills
sourced this way are marked **External** wherever they're listed.

Authors move and delete skills, so run `npm run check:links` now and then. Fix the source of
a skill that moved. For one that is gone, remove the entry and add its slug and category to
`content/retired-skills.json`, which redirects the old page.

## Adding a skill

Two ways in:

1. **Open a pull request.** Add a folder under `content/skills/<slug>/SKILL.md`
   following the schema above, or add an entry to `content/external-skills.json` if
   you're pointing at a skill hosted elsewhere.
2. **Use [`/submit`](https://www.uiskillbook.com/submit).** Fills out a form and opens a
   pre-filled GitHub issue against this repo using the
   [skill submission template](.github/ISSUE_TEMPLATE/skill-submission.yml).

Every submission is checked against the curation criteria on the
[About page](https://www.uiskillbook.com/about) before it's added: concrete purpose,
usable instruction (not generic AI filler), no duplicate of an existing skill,
attribution preserved, source linked, license stated. Submissions are also scanned with
`node scripts/scan-skill.mjs <skill-dir>` (hidden instructions, credential access, network
calls, risky scripts) and read by hand, and listings pin the reviewed commit.

## Design.md files

`content/design-md/` holds our own DESIGN.md write-ups. `content/design-md-imports/` holds
community DESIGN.md files from MIT-licensed GitHub collections, refreshed with:

```bash
GITHUB_TOKEN=$(gh auth token) node scripts/import-design-md.mjs
```

The importer pins each collection to a commit, keeps its license in
`content/design-md-imports/licenses/`, skips any file with a HIGH finding from the scanner,
and records the source on every entry. Each community page credits its collection and links
the license.

`node scripts/design-md-tokens.mjs` reads the colors and font families each file declares into
`content/design-md-tokens.json` (the importer runs it too). Pages show them as swatches, and
they drive the font, color and group hub pages under `/design-md/font/*`, `/design-md/color/*`
and `/design-md/group/*`. Design.md pages have their own sitemap at `/design-md/sitemap.xml`.

`content/design-md-official.json` lists DESIGN.md files that brands publish themselves (from
[VoltAgent/official-design-md](https://github.com/VoltAgent/official-design-md)). We link to
them and never copy them; brands we don't otherwise cover get a link-only page with our own notes.

## Deployment

The `main` branch is connected to a Vercel project — every push deploys
automatically. `opensrc/` (a local-only reference clone used during development,
never committed) and `node_modules/` are excluded via `.gitignore`.

## License

MIT — see [LICENSE](LICENSE).

## Credits

Built by [Ali Arain](https://aliarain.com) ([@realaliarain](https://x.com/realaliarain)
on X).
