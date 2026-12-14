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

### 2. Birthday Song (`public/assets/audio/happy-birthday.wav`)
A built-in music-box rendition of "Happy Birthday" is included at:
- `public/assets/audio/happy-birthday.wav`

To use your own custom song (e.g. `happy-birthday.mp3`), place it in `public/assets/audio/` and update `SITE_ASSETS.birthdayAudio` in `src/data/content.ts`. Playback starts directly when she clicks **"Blow the Candle 🎂"** on Page 7, and Play/Pause + Mute/Unmute controls are always available in the top bar.

### 3. Special Video (`public/assets/video/birthday-video.mp4`)
Place your personal video file at:
- `public/assets/video/birthday-video.mp4`

### 4. Text, Letter & Quiz Answers (`src/data/content.ts`)
All headings, gift messages, photo captions, quiz questions, the Page 6 love letter, and the Page 8 final message are stored in `src/data/content.ts`.

## Deploying to Vercel

This repository includes `vercel.json` and builds cleanly with `npm run build` (`dist/` output). Import the GitHub repository in Vercel and deploy with the default Vite preset.
