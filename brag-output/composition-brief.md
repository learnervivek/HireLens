# Hyperframes Composition Brief: HireLens

## Objective
Create a polished, cinematic 1080p launch-style brag video for **HireLens** highlighting its complete browser-native workflow from dual-source audio capture to pinned evidence, live rubric coverage, structured candidate evaluation reports, and grounded Ask AI citations.

## Output
- Composition directory: `brag-output/composition/`
- Rendered video: `brag-output/brag.mp4`
- Format: `landscape` — `1920x1080` @ `30fps`
- Duration: `20` seconds

## Source Material
- Project root: `/Users/vivekkumar/Downloads/Hirelens`
- Primary files read: `README.md`, `app/layout.jsx`, `src/styles.css`, `src/views/LandingPage.jsx`, `src/landing/HeroTranscriptDemo.jsx`, `src/interview.js`, `src/views/InterviewRoomView.jsx`, `src/components/CandidateReport.jsx`, `src/views/AskAiView.jsx`
- Product name: **HireLens**
- Tagline / strongest claim: **"Make Every Interview Count."** / **"Zero installs, zero meeting bots."**
- Key UI or visual moment to recreate: The crisp 3-panel Live Interview Room (`Live transcript` + `Skill rubric` + `Highlights`) capturing Jordan Lee's interview (`Microphone · Interviewer` + `Browser tab · Candidate`), pinning a `Strong Signal`, and resolving into the `ScoreRing` (`84/100 · Hire`) Candidate Report + Ask AI timestamp citations.
- Copy that must appear verbatim:
  - `"Make Every Interview Count."`
  - `"Zero installs, zero meeting bots"`
  - `"Live transcript"`
  - `"Skill rubric"`
  - `"Strong Signal"`
  - `"Candidate evaluation report"`
  - `"AI decision support — final hiring decision stays with the team."`

## Creative Direction
- Tone preset: `polished`
- Creative direction: Executive enterprise SaaS product film (Linear / Stripe / Vercel restraint) — sharp typography, purposeful camera transitions, real HireLens light/dark UI fidelity, smooth eased animations, and zero decorative slop.
- Interpretation: 5 cohesive scenes across `20.0s` with snappy `0.35–0.5s` entrances, generous settled holds so every headline and UI badge is effortlessly readable, crisp `1px` borders, and subtle tactile audio.
- Angle: Interviews generate insights, yet teams lose them taking fragmented notes — and nobody wants a meeting bot joining the call. HireLens runs natively inside Chrome/Edge, capturing both interviewer mic and shared meeting tab audio into one live transcript, rubric, report, and citation-backed Q&A workspace.
- Hook: Deep `#0B1120` canvas with the HireLens wave emblem, **"Make Every Interview Count."**, and **"Zero installs. Zero meeting bots."**
- Outro / punchline: **HireLens** — `"Every Interview. Captured. Understood."`
- Avoid:
  - Generic SaaS language (`"Streamline your workflow"`, `"AI-powered revolution"`)
  - Abstract filler visuals (floating blobs, generic equalizer bars, fake robot imagery)
  - Unrelated visual redesign (stay strictly inside HireLens tokens & real UI)

## Visual Identity
LOOK: Clean enterprise SaaS craft rooted in HireLens' exact light and dark tokens — crisp `#0B1120` midnight slate bookends framing `#F8FAFC` / `#FFFFFF` workspace scenes with `#4F46E5` Indigo primary, `#15803D` Strong Signal green, `#172033` ink, and Inter typography.
- Background (Dark frames): `#0B1120` canvas, `#111827` surface, `#1E293B` elevated subtle, `#F1F5F9` text
- Background (App scenes): `#F8FAFC` shell, `#FFFFFF` card surface, `#F1F5F9` subtle surface
- Text: `#172033` primary, `#64748B` secondary, `#94A3B8` muted
- Accent: `#4F46E5` (light Indigo) / `#6366F1` (dark Indigo), `#15803D` (Strong Signal green), `#B45309` (Bookmark amber)
- Display font: `Inter` (loaded via Google Fonts stylesheet in composition `index.html`, fallback `-apple-system, BlinkMacSystemFont, sans-serif`)
- Body font: `Inter`
- Visual references from the project: `HeroTranscriptDemo.jsx`, `InterviewRoomView.jsx`, `CandidateReport.jsx`, `ScoreRing.jsx`, `ScoreBar.jsx`, `AskAiView.jsx`

## Storyboard
Use the storyboard in `brag-output/brag-plan.md` as the creative contract.

Scene summary:
1. **Hook: No Installs, No Bots** — `2.8s` (`0.0s → 2.8s`) — Midnight canvas `#0B1120`, HireLens brand pill, **"Make Every Interview Count."**, **"Zero installs. Zero meeting bots."**
2. **Entry & Live Capture** — `5.2s` (`2.8s → 8.0s`) — HireLens light workspace opens (`Jordan Lee · Senior Backend Engineer · 04:28`), mic + shared tab audio stream live `Interviewer` & `Candidate` segments into `Live transcript`.
3. **Key Action: Evidence Pinning & Live Rubric** — `5.2s` (`8.0s → 13.2s`) — Cursor selects Redis Lua token-bucket quote, locks **Strong Signal** pin (`8.74s` strong cue), `Skill rubric` advances to `4 of 6 covered` (`67%`), AI **Follow-up probe** appears (`10.37s`).
4. **Payoff: Candidate Report & Ask AI** — `4.3s` (`13.2s → 17.5s`) — Anchored on `13.11s` strong cue, `Candidate evaluation report` reveals with animated `ScoreRing` (`84/100`), **AI recommendation: Hire**, verbatim transcript quote, and **Ask AI** citation pill (`[04:55]`).
5. **Outro: Brand Lockup** — `2.5s` (`17.5s → 20.0s`) — Locked to `17.47s` strong beat, midnight `#0B1120` closing card with **HireLens** wave emblem + **"Every Interview. Captured. Understood."**

## Audio
- Audio role: Steady, clean musical bed (`vol-12`) with restrained, motion-matched low-HF-risk SFX accents
- Audio arc: Smooth `0.4s` fade-in under Hook -> subtle tactile clicks/drops across Live Capture & Rubric pinning -> warm soft bell resolve on Candidate Report `84/100` -> `1.6s` smooth fade-out under final brand lockup.
- Music: `assets/music/happy-beats-business-moves-vol-12-by-ende-dot-app.mp3`
- Music treatment: `data-start="0"`, `data-duration="20"`, `data-track-index="10"`, `data-volume="0.32"`, `data-fade-in="0.4"`, `data-fade-out="1.6"`.
- Music cue guidance: Bundled preset `~/.gemini/config/skills/brag/assets/music/cues/happy-beats-business-moves-vol-12-by-ende-dot-app.music-cues.json` (109.96 BPM).
  - Strong cue locks: `8.74s` (Strong Signal pin), `13.11s` (Report reveal), `17.47s` (Outro lockup).
  - Beat-grid windows (every other beat for readable text/cards): `3.27s`, `4.39s`, `6.00s`, `10.37s`, `14.20s`, `15.29s`.
- Audio-reactive treatment: Subtle; use pre-extracted RMS/bass audio envelope (via `extract-audio-data.py` if available once `ffmpeg` finishes installing, else `hyperframes` fallback) to modulate ambient Indigo radial halo glow and product window box-shadow depth gently — zero equalizer bars or text pulsing.
- SFX selection guidance: Low/medium HF risk Kenney files from `sfx-analysis.md` (`interface/click_003.ogg`, `interface/drop_001.ogg`, `interface/drop_002.ogg`, `ui/click2.ogg`, `impact/impactSoft_medium_001.ogg`, `impact/impactBell_heavy_000.ogg`, `interface/bong_001.ogg`).
- SFX analysis guidance: `~/.gemini/config/skills/brag/assets/sfx/sfx-analysis.md`
- Exact SFX choice: Wire matched SFX timestamps into `index.html` after finalizing exact GSAP tween timestamps, giving each overlapping clip its own ascending `data-track-index` (`11`, `12`, `13`...).
- Audio files: Copied into `brag-output/composition/assets/`.

## Hyperframes Instructions
- Native Hyperframes HTML composition (`<div id="root" data-composition-id="root" data-width="1920" data-height="1080" data-fps="30">`) using GSAP (`{ paused: true }` registered on `window.__timelines["root"]`) and explicit seek-safe `data-start` / `data-duration` clips.
- All text must pass WCAG contrast verification (`npx hyperframes check` -> non-zero elements checked, zero errors) using sRGB hex / `rgb()` colors (avoid `oklch()` so contrast checker audits every element!).
- Self-contained offline-friendly fonts or clean Google Fonts `Inter` + fallback metrics, zero external unverified images/assets, strictly local `assets/...` relative paths.
- Run `npx hyperframes check` cleanly before `npx hyperframes render --quality delivery --output ../brag.mp4`.
