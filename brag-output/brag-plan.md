# Brag Plan: HireLens

## What is this app?
HireLens is a browser-native live interview intelligence workspace that captures microphone and shared meeting tab audio, transcribes conversations with speaker labels in real time, tracks rubric coverage live, and generates structured candidate reports and grounded Q&A — with zero desktop installs or meeting bots.

## The angle
Every hiring team runs back-to-back calls, scribbles fragmented notes, and tries to recall candidate details afterward — yet nobody wants an intrusive third-party bot sitting in the meeting. HireLens captures both sides of the conversation quietly from desktop Chrome or Edge and turns spoken answers directly into pinned evidence, rubric coverage, and verifiable evaluation reports.

## Hook (first 2-3 seconds)
Crisp, confident typographic hook on HireLens dark/slate canvas:
**"Make Every Interview Count."**
Followed by the grounded differentiator line: **"Zero installs. Zero meeting bots."**

## Key moments (the middle)
- **Dual-source live capture (`Live transcript`):** Real `Interviewer` (mic) and `Candidate` (browser tab) segments stream in with `mm:ss` timestamps during Jordan Lee's Senior Backend Engineer interview (`"Design a rate limiter for a public API."`).
- **One-click Strong Signal & Live Rubric coverage:** Candidate answer `"I'd use a token bucket for each API key... atomic update in Redis"` lands -> Strong Signal pinned at `04:28` / `04:55`, rubric progress animates to `4 of 6 covered`, and AI prompts the next probe (`"What happens if Redis is unreachable?"`).
- **Instant Candidate Report & Grounded Ask AI:** Score ring climbs smoothly to `84/100` (`Hire` recommendation) paired with direct transcript quotes and `Ask AI` cited responses linking straight back to the timestamp.

## Outro / punchline
Clean lockup of the HireLens audio-wave icon + brand mark (`HireLens`), `"Every Interview. Captured. Understood."`, and subtle browser-ready subline (`Browser-native · Live Transcription · Structured Scorecards`).

## User flow worth showing
1. **Entry (`Recording live`):** Open `/app`, connect Microphone (`Interviewer`) + Browser Tab (`Candidate`), stream real-time speech into one speaker-labeled timeline.
2. **Key Action (`Evidence & Rubric`):** Highlight candidate quote (`Strong Signal`), automatically mark rubric criteria covered (`Defines components and data flow`), and view targeted AI follow-up question.
3. **Result (`Report & Ask AI`):** Generate the structured Candidate Evaluation Report (`84/100 · Hire`), jump to transcript evidence, and query saved transcripts with timestamped citations.

*(Note: Built-in fictional demo record **Jordan Lee — Senior Backend Engineer** from `src/interview.js` & `HeroTranscriptDemo.jsx` is used on screen; no real candidate or user data is exposed.)*

## Tone
- Preset: `polished`
- Creative direction: Quiet confidence and executive SaaS craft — smooth eased motion, tight typographic hierarchy, real HireLens light/dark UI components, zero gimmickry.
- Interpretation: Fewer, longer-held scenes (5 cohesive beats across 20.0s) with crisp 0.4s entrances, generous reading holds on headlines and UI labels, clean slate/indigo palette fidelity, and restrained tactile SFX.

## Format: landscape — 1920x1080 (1080p @ 30fps)
## Duration: 20 seconds

## Visual identity (from the project)
- Background (Hero / Surface): `#F8FAFC` / `#FFFFFF` and dark contrast backdrop `#0B1120` / `#111827` (from `src/styles.css` `:root` and `:root[data-theme='dark']`)
- Surface subtle / borders: `#F1F5F9` / `#E5E7EB` (light), `#1E293B` / `#1F2937` (dark)
- Accent: `#4F46E5` (light primary) / `#6366F1` (dark primary), `#15803D` / `#4ADE80` (Strong Signal success), `#B45309` (Moment amber)
- Text: `#172033` / `#64748B` (light), `#F1F5F9` / `#94A3B8` (dark)
- Display font: `Inter`
- Body font: `Inter`
- Strongest visual element: The 3-panel HireLens Live Interview Room (`Live transcript` + `Skill rubric` + `Highlights`) and Candidate Evaluation `ScoreRing` (`84/100`).

## Share copy (draft)
Meet HireLens: browser-native live interview intelligence. Capture mic and shared tab audio, map candidate answers to your rubric in real time, and ship timestamp-backed evaluation reports — zero installs, zero meeting bots.

## Audio direction
- Role: Steady, clean musical bed with subtle tactile UI accents
- Music: `happy-beats-business-moves-vol-12-by-ende-dot-app.mp3` (109.96 BPM, steady and clean, ideal for `polished` / `cinematic` SaaS launch)
- Music treatment: Starts cleanly at `0.0s`, warm `0.28–0.34` volume bed, `0.4s` fade-in, subtle swell through the Report reveal (`13.11s`), and smooth `1.6s` fade-out starting at `18.4s` under the final logo ring-out.
- Music cue guidance: Read bundled preset `~/.gemini/config/skills/brag/assets/music/cues/happy-beats-business-moves-vol-12-by-ende-dot-app.music-cues.md`.
  - Strong cues for major reveals (within ±0.15s): `8.74s` (`strong_beat` 0.99 — Strong Signal pin & rubric coverage jump), `13.11s` (`strong_beat` 0.98 — Candidate Report 84/100 reveal), `17.47s` (`strong_beat` 0.99 — Final HireLens brand lockup).
  - Beat-grid windows (109.96 BPM, ~0.55s spacing; use every other beat ~1.09s for readable UI cards/rows): `3.27s`, `4.39s`, `5.34s`, `6.56s` for transcript utterances & UI arrivals.
- Audio-reactive treatment: Subtle; use extracted per-frame RMS/bass energy (if `extract-audio-data.py` & ffmpeg are ready) to modulate ambient indigo backdrop radial halo opacity/scale and soft elevation glow behind the active product window — never waveform bars or strobing text.
- SFX posture: Minimal, low high-frequency-risk polished layer (`0.55–0.72` volume) matched directly to cursor clicks, card landings, and the final reveal bell.
- Audio-coupled moments:
  - Scene 1 hook entrance + badge pill settle
  - Scene 2 live mic/tab toggle click + sequential transcript segments landing
  - Scene 3 Strong Signal pin lock + rubric meter filling on `8.74s` strong cue
  - Scene 4 Candidate Report score ring sweep + `Hire` badge payoff at `13.11s`
  - Scene 5 final logo settle at `17.47s`
- Restraint rule: No rapid tick chatter on dense transcript lines; keep SFX well below distortion and let readability rule every hold time.

## Storyboard

### Scene 1 — Hook: No Installs, No Bots — 2.8s (0.0s → 2.8s)
Deep midnight-slate studio canvas (`#0B1120`) transitioning into a crisp radial Indigo glow. Brand pill `HireLens` + audio waveform emblem fades in crisp (`0.1s`), followed immediately by display headline: **"Make Every Interview Count."** (`0.3s`), and grounded sub-claim pill: **"Capture conversations cleanly — zero meeting bots, zero installs."** (`0.85s`). Holds cleanly for effortless reading through `2.8s`.
Sequential/interaction: `yes` — headline lines stagger crisply `0.3s` / `0.85s` then hold settled for ~1.8s.
Audio intent: Confident, clean opening downbeat; subtle soft thud on headline lock.
Audio-coupled idea: Soft drop accent as the `Zero meeting bots` badge settles.
Music: `happy-beats-business-moves-vol-12-by-ende-dot-app.mp3` fade-in (`0.0s → 0.4s`).
Transition mood: Smooth depth push / crossfade → Scene 2.

### Scene 2 — Entry & Live Capture (`Interview room`) — 5.2s (2.8s → 8.0s)
Transitions to the crisp light-mode HireLens application window (`#F8FAFC` shell, `#FFFFFF` panels, `1px solid #E5E7EB` crisp SaaS borders). Header shows **Jordan Lee · Senior Backend Engineer · Recording live `04:28`**, with active dual-source pills: **Microphone · Interviewer** and **Browser tab · Candidate** connected. A subtle simulated cursor taps `Browser tab · Connected` (`3.27s`), triggering live interim pulse (`Transcribing…`) followed by staggered verbatim segments arriving cleanly in `Live transcript` (`3.27s`, `4.39s`, `6.00s`).
Sequential/interaction: `yes` — simulated source indicator pulse + 3 transcript turns (`Interviewer` question → `Candidate` clarification → `Candidate` Redis token-bucket solution) snap smoothly to every other beat while holding the full exchange readable.
Audio intent: Crisp software-in-action precision; subtle click on audio source connect and gentle drop on segments landing.
Audio-coupled idea: `interface/click_003` on tab source indicator (`3.27s`), `interface/drop_001` as candidate answer lands (`6.00s`).
Transition mood: Focus glide / subtle camera zoom into right-side Rubric & Evidence panels → Scene 3.

### Scene 3 — Key Action: Evidence Pinning & Live Rubric — 5.2s (8.0s → 13.2s)
Camera shifts seamlessly across the 3-panel Live Interview Room (`Live transcript` + `Skill rubric` + `Highlights`). At `8.74s` (strong beat lock), cursor selects the candidate's Redis Lua token-bucket quote (`04:55`) and locks a **Strong Signal** bookmark (`#15803D` accent). Simultaneously, **Skill rubric** coverage bar animates smoothly from `33%` to `67%` (`4 of 6 covered`), marking `Clarifies requirements` and `Defines components & data flow` as **Covered**, while the **Follow-up probe** card slides in: `"What happens if Redis becomes unreachable during peak traffic?"`
Sequential/interaction: `yes` — Strong Signal pin clicks into `Highlights` rail (`8.74s`), rubric meter sweeps cleanly (`8.9s–9.6s`), AI Follow-up card appears (`10.37s`).
Audio intent: Tangible "this just solved my real workflow" click-and-resolve satisfaction.
Audio-coupled idea: `ui/click2` on Strong Signal pin (`8.74s`), `interface/drop_002` on Follow-up probe reveal (`10.37s`).
Transition mood: Clean vertical wipe / card elevation → Scene 4.

### Scene 4 — Payoff: Candidate Evaluation Report & Ask AI — 4.3s (13.2s → 17.5s)
Anchored on the `13.11s` strong cue, the screen resolves into the **Candidate Evaluation Report** alongside **Ask AI**:
- Hero scorecard (`Jordan Lee · Senior Backend Engineer`): animated `ScoreRing` sweeps cleanly `0 → 84` (`13.2s–14.4s`) next to green **AI recommendation: Hire** badge and verbatim **Transcript evidence** quote card.
- Right-hand **Ask AI** drawer asks `"What were the candidate's strongest technical skills?"` -> grounded answer resolves cleanly with clickable `[04:55]` timestamp citation pill.
Sequential/interaction: `yes` — ScoreRing counter ticks up to `84`, `Hire` badge locks in, Ask AI citation card settles at `15.29s` with ~2.0s comfortable reading hold.
Audio intent: Resolution & proof — warm resonant accent as `84/100 · Hire` completes.
Audio-coupled idea: `impact/impactSoft_medium_001` at `13.11s` transition, `impact/impactBell_heavy_000` (soft `0.55` volume) when `84` locks in at `14.20s`.
Transition mood: Clean crossfade with subtle scale (`0.97 → 1.0`) → Scene 5.

### Scene 5 — Outro: Brand Lockup — 2.5s (17.5s → 20.0s)
Locked to `17.47s` strong beat, transitions onto a clean, spacious midnight-slate/indigo brand frame (`#0B1120` with soft Indigo `#4F46E5` ambient glow). The HireLens audio-wave icon + bold wordmark **HireLens** enters cleanly alongside the tagline: **"Every Interview. Captured. Understood."** and small bottom metadata: **Chrome & Edge · Live Transcription · Structured Scorecards**. Music fades gracefully out over the final 1.5s while the logo holds steady.
Sequential/interaction: `yes` — mark → wordmark → tagline settle cleanly by `18.3s`, holding crisp through `20.0s`.
Audio intent: Confident final stamp and warm fade-out.
Audio-coupled idea: Soft `interface/bong_001` at `17.47s` + music fade-out `18.4s → 20.0s`.
Transition mood: Hold to end.

**Music mood for this video:** steady polished instrumental (`happy-beats-business-moves-vol-12-by-ende-dot-app.mp3`)
**Audio summary:** A clean 110 BPM instrumental bed enters smoothly beneath the zero-bots hook, underscores crisp UI clicks during live capture and rubric pinning, swells cleanly into the 84/100 Candidate Report payoff at 13.11s, and fades gently beneath the final HireLens lockup.
