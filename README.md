# A Little Birthday Surprise ❤️

An interactive, mobile-first 8-page romantic birthday surprise web journey built with React, TypeScript, Vite, Tailwind CSS, and Framer Motion.

## Local Development

```bash
npm install
npm run dev
```

Run checks and production build:

```bash
npm run typecheck
npm test
npm run build
```

## Personalizing Photos, Audio, Video & Text

### 1. Memory Photos (`public/assets/images/memories/`)
Replace the 7 placeholder files in `public/assets/images/memories/`:
- `photo-1.svg` through `photo-7.svg`

If you use `.jpg`, `.jpeg`, or `.png` files (for example `photo-1.jpg`), update the `src` paths in `src/data/content.ts` (`PAGE_4_CONTENT.photos`).

### 2. Romantic Background & Birthday Songs (`public/assets/audio/`)
Built-in instrumental tracks are included at:
- `public/assets/audio/romantic-instrumental.wav` (soft piano, acoustic guitar & ambient pad across Pages 1–6)
- `public/assets/audio/happy-birthday.wav` (plays when blowing the candle on Page 7)

To use your own custom songs (e.g. `.mp3` files), place them in `public/assets/audio/` and update `SITE_ASSETS.romanticAudio` / `SITE_ASSETS.birthdayAudio` in `src/data/content.ts`. Play/Pause and Mute/Unmute controls are always available in the top-right corner.

### 3. Special Video (`public/assets/video/birthday-video.mp4`)
Place your personal video file at:
- `public/assets/video/birthday-video.mp4`

### 4. Text, Letter & Quiz Answers (`src/data/content.ts`)
All headings, gift messages, photo captions, quiz questions, the Page 6 love letter, and the Page 8 final message are stored in `src/data/content.ts`.

## Deploying to Vercel

This repository includes `vercel.json` and builds cleanly with `npm run build` (`dist/` output). Import the GitHub repository in Vercel and deploy with the default Vite preset.
