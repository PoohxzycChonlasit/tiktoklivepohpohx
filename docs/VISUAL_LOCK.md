# SUPERSEDED — HISTORICAL VISUAL LOCK V1

This 2026-11-10 blob-character concept is historical and conflicts with the current owner-approved 2026-11-14 master pack. The current pack is outside the repository; use it as visual authority. Keep this file as project history, not as current art direction.

---

# NO CHILL CLUB — VISUAL LOCK V1 (HISTORICAL)

**Status:** OWNER APPROVED visual target on 2026-11-10.
**Reference:** `design/reference/no-chill-club-approved-concept.png`.
**Scope:** Broadcast-facing visual direction, not authorization to connect TikTok accounts, launch broadcasts, purchase gifts, install software, or deploy.

## 1. Product visual identity — LOCKED

- Portrait 9:16 **LIVE overlay**, authoritative output target 1080×1920, with a strong mobile reading hierarchy.
- Original, minimalist rounded **blob characters** with two slanted oval eyes. Character bodies remain expressive abstract shapes, not human faces pasted onto heads.
- **Neon nightclub** art direction: deep navy/near-black backgrounds, vibrant magenta/purple, electric blue, hot pink, orange/gold spotlight, mirror disco ball, luminous floor, and purposeful stage lights. Follow the reference image's composition and playful energy; do not perform an unrelated redesign.
- **Clothing is LOCKED**: characters wear simple shirts/hoodies. The front chest carries a **circular user-profile avatar badge** with a small readable user display name/handle below/near it *when valid, permitted profile data is available*. If none is available use a non-identifying placeholder. Never fabricate that a real viewer gifted.
- 20 characters **maximum visible**, with 1–4 featured stage characters, 8–10 supporting dancers, rest lounge/queue, composed without obstructing the main event.
- User-visible fictional cast/host has quirky names and an informal Thai voice, e.g. DJ ปากแจ๋ว, ไอ้ส้มจี๊ด, เจ๊แสบ, Mr. ง่วง. Distinguish fictional cast name from actual viewer identity; the latter only appears when grounded in received data.
- Layout: brand/header at top, very compact activity/leaderboard/now-playing if useful; a large center-stage spotlight; below-stage animated crowd; bottom DJ subtitle area (1–2 lines). TikTok app chrome may cover safe areas.
- **Gift interactions** produce stage focus, avatar-shirt highlight, and in-world activity; no fixed end time for autopilot.
- Keep on-air controls, debug status, port identifiers and owner-only data off the public overlay.

## 2. Clothing & accessories

**Now (implementation):** preserve the shirt/hoodie silhouette; show the profile badge + a short name when the identity is known; no physics-heavy garment simulation required. Avoid dozens of continuously readable names competing for attention.

**Later (not in this mission):** hats, glasses, headphones, novelty outfit variants, cosmetics shop/evolution, accessory unlock rules. Design the character renderer so optional accessory layers can be composed above the body/shirt without redoing the character core. No business logic or paid cosmetic design is approved yet.

## 3. Separation of visual reference from actual implementation

The approved image is **concept art**, not an implemented 3D scene, and contains illustrative counters, text, avatars and TikTok-style UI. It must not be used as a flat video background or misrepresented as a screenshot of the running game. Convert key visual layers into programmatically independent components: club background, lighting, disco ball, stage, crowd positions, character body/shirt/identity/accessories, overlay HUD, captions, and gift highlights.

Do not use invented live viewer totals (e.g. 12.4K), fake activity, fake TikTok brand badges, unverified gift prices, or generated portraits as if they were live participants. When offline, data can be visibly labeled **DEMO** in a preview mode, not in a pretend live session.

## 4. Owner console vs public overlay

- `public/overlay/`: clean 9:16 viewer-facing composition; no Start/Stop buttons.
- `public/console/`: Start / Pause / Resume / Stop, audio controls, event source status, mock interactions, logs, and owner-only gift mapping.
- The existing M3/M4 transport, director, and adapter lifecycle are baseline and must not be regressed. Do not move real viewer data into an open demo.

## 5. Explicitly parked (not approved yet)

- Music library, playlist rules, sound design, voice identity, dynamic AI speech policy, chat-to-speech choices, detailed gift mapping/prices, progression/economy, hats/glasses/outfit systems, commercial monetization mechanics.
- Account connection, OBS installation, TikTok LIVE Studio broadcast launch, public streams and real Gift testing.

## 6. M5 acceptance: working visual slice

The smallest useful implementation MUST demonstrate:

1. Actual **running overlay** visually closer to the approved image: nightclub depth, disco ball, glowing stage and clear featured performer, not just a pasted concept-art bitmap.
2. A reusable character renderer with body + minimal face + shirt/hoodie + chest profile-badge placeholder and optional readable name layer.
3. A simulated Gift in existing mock mode brings **one character wearing the corresponding DEMO profile image/name** to the spotlight; baseline event ordering/dedup is preserved.
4. A show with **zero events** remains visually alive through autonomous NPC animations, using the existing world director.
5. Max 20 visible characters, mobile-safe subtitles, no clipped/broken names; compare 1080×1920 screenshot at phone-scale against approved reference.
6. Existing `node --test` regression suites pass, including source disabled-by-default and safe Stop cleanup. Add minimal visual smoke tests.
7. Evidence screenshots and honest `IMPLEMENTED / TESTED / BLOCKED` updates in `CHECKPOINT.md`.

**Do not claim pixel parity with concept art.** Visual acceptance still requires owner review of actual screenshots. Any performance, font legibility, resource use, or streaming compatibility claims must cite measured checks, not assumptions.

## 7. Architecture guidance

Prefer reuse of existing DOM/CSS/canvas and game state. Build layered components and small assets; avoid adding Phaser/Three.js, a backend/cloud, image generation pipeline, arbitrary installations, or wholesale rewrite as prerequisites. If the existing renderer cannot support the target fidelity, document one focused blocker and propose the smallest alternative. One mission, one writer, local file edits and tests only.
