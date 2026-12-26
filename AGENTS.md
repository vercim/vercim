# AGENTS.md

Single-page portfolio on Vercel using Next.js App Router, React, strict TypeScript, and Tailwind CSS. Edit this file directly. `CLAUDE.md` is a symlink.

## Where to work

- `src/app/page.tsx` assembles the header, hero, Minecraft (`#mods`), Roblox (`#games`), bento (`#about`), and footer. Sections live in `src/components/` and shared UI in `src/components/ui/`.
- Shared styles and tokens live in `src/app/globals.css`. Character art lives in `public/` and renders through `ArtSlot`.
- Add gameplay MP4 files directly to `public/gameplay/minecraft/` or `public/gameplay/roblox/`. Both `pnpm dev` and `pnpm build` generate `src/data/gameplay.json` on startup. Restart the dev server after changing the file list.
- Edit contacts and mod accounts in `src/data/social.ts`. Mail and Discord copy their contact values. Telegram and Twitter link to profiles.

## Code and design

- Default to server components. Use `'use client'` for state, effects, and browser APIs. Keep external fetching on the server and pass serializable props.
- Use two spaces, single quotes, semicolons, and trailing commas in multiline literals. Avoid `any` and prefer `@/` across directories. Use named component exports, PascalCase for sections and kebab-case for shared UI files.
- Keep UI copy, logs, and necessary code comments in English. Preserve the owner's wording unless asked to edit it. Use a `TODO` for missing copy about skills, advantages, or philosophy. Keep copy concise and use project names as icon alt text. Avoid filler headings, captions, and text shadows.
- Reuse `--c-*` tokens, the Tailwind sizing scale, and named breakpoints. Use `framed-section` for cards and `page-gutters` for full-width sections to align content. Use Geist via `font-sans`, with `display-type` and `paragraph-copy` for section text.
- Keep content visible with reduced motion or JavaScript disabled. Preserve both hero cloud masks (WebKit canvas overlay and SVG filter) and visible keyboard focus. Keep the CSS sky colors in sync with `CloudShader` defaults.
- After adding or replacing a monochrome Lottie sticker, run `node scripts/prepare-lottie-colors.mjs`. Keep the `lottie-fill` and `lottie-stroke` rules separate and leave masks and clip paths untouched.

## External data

- Keep revalidation in `src/app/page.tsx` and the fetches in `src/lib/` in sync (21600 seconds). Add new remote image hosts to `images.remotePatterns` in `next.config.ts`.
- Return errors from platform fetchers and log them with a service prefix. `fetchModsOverview` merges Modrinth and CurseForge projects by normalized title. Keep projects from either platform and show the section without icons if both fail. CurseForge's author ID lookup supplements its stale author search cache.
- Keep secrets out of Git and logs.

## Checks and commits

- Use pnpm and keep `pnpm-lock.yaml` in sync with `package.json`. Run `pnpm lint` and `pnpm build` after changes and resolve warnings. `pnpm dev` writes to `.next-dev` and production builds write to `.next`.
- For UI changes, check mobile (≤520px) and desktop for layout, horizontal overflow, and affected interactions. Check hero text over moving clouds when touching the shader and computed SVG colors and hover playback when touching stickers. Verify the empty icon state when changing the Minecraft data flow.
- Make focused commits with short, imperative English subjects. Write PRs in English and include validation, related issues, new dependencies or environment variables, and before/after screenshots for visual changes.
