# AGENTS.md

## Code and UI

- Default to Server Components. Fetch server-side and pass serializable props.
- Use two spaces, single quotes, semicolons, multiline trailing commas, named exports, and `@/` imports. Avoid `any`.
- Write copy, comments, logs, commits, and PRs in English. Preserve the owner's wording unless asked. Use `TODO` for missing personal copy and project names for icon alt text.
- Reuse `--c-*`, Tailwind sizes and breakpoints, `framed-section`, `page-gutters`, `display-type`, and `paragraph-copy`. Avoid text shadows.
- Preserve keyboard focus indicators and content visibility with reduced motion or JavaScript disabled.

## Project specifics

- Preserve both hero masks (WebKit canvas and SVG filter). Match CSS sky colors to `CloudShader` defaults.
- After adding or replacing monochrome stickers, run `node scripts/prepare-lottie-colors.mjs`. Keep `lottie-fill` and `lottie-stroke` separate. Preserve masks and clip paths.
- Place MP4s directly under `public/gameplay/{minecraft,roblox}/`. Restart `pnpm dev` to regenerate `src/data/gameplay.json`.
- Keep page and fetch revalidation at 86400 seconds. Return platform errors and log by service. Keep secrets out of Git and logs.
- Merge CurseForge search and author ID results even when search succeeds. Cached lists can omit new projects.
- Merge platforms by normalized title. Keep single-platform projects. If either fails, set `totalDownloads` to `null`. If both fail, render the section without icons.
- Check both `images.remotePatterns` and `src/lib/mod-icon.ts` for new icon hosts. Preserve GIF fetch and decoding safeguards.

## Checks and commits

- Use pnpm, sync the lockfile, and run `pnpm lint` and `pnpm build` after changes. Resolve warnings.
- Check layout, overflow, and interactions on mobile (≤520px) and desktop. For affected features, verify hero readability over moving clouds, sticker SVG colors and hover playback, and partial or empty mod data.
- Use short, imperative commit subjects. Include checks, related issues, dependency or environment changes, and visual before/after screenshots in PRs as applicable.
