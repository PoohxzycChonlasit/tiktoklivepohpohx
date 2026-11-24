# NO CHILL CLUB — Live MVP Roadmap

**Plan date:** 2026-11-15
**Product lock:** mock-first, true 2D isometric social simulation; owner-approved 2026-11-14 master; five approved original adult NPC designs; circular photo heads for viewer actors; one World Director; noncombat interactions; portrait 9:16 output. Real TikTok access and broadcast activity require their own authorization.

This roadmap is a gated sequence, not a commitment to execute later gates automatically. Every visual gate requires owner review; tests alone do not establish acceptance.

## Gate 0 — Project consolidation

- **Goal / user outcome:** a new engineer can identify the current product, source of truth, verified state, protected paths, and next mission without relying on stale handoffs.
- **Scope:** consolidate README, baseline, cleanup plan, roadmap, and checkpoint; mark old instructions as superseded; validate current tests and entry paths. Documentation and safe metadata only.
- **Unknown / blocker:** local history has many untracked generated artifacts, and the public Studio still renders the old scene. The 2026-11-14 pack is outside the repository.
- **Dependencies:** recovery commit `89865f97f9bd0be32cd9986671cb99bb5ad5a0a0`; source inspection; `node --test`; local app entry files.
- **Deliverables:** the canonical documents, current working-tree inventory, preserved history, and one READY mission.
- **Tests / visual evidence:** full existing Node test suite; verify README links, server entry URLs, and experiment URL. Visual evidence is referenced and classified, not re-approved.
- **Definition of Done:** the five canonical docs agree on architecture and status; the test result is recorded; changes remain unstaged and uncommitted.
- **Stop / pivot:** if a local change or import conflicts with the recovery audit, preserve it and correct the baseline before proposing cleanup. Do not move or delete files.

## Gate 1 — Public 2D Studio integration

- **Goal / user outcome:** the owner can use the existing public Studio and see the approved living-club scene respond to mock events through the one production World Director.
- **Scope:** integrate the existing 2D scene/assets and renderer into the public 9:16 Studio/overlay; consume the existing console-owned Director projection; keep the isolated page as a fixture. Make only the necessary sofa registration/composition correction revealed by integration.
- **Unknown / blocker:** the current living-club page creates its own Director instance and renderer, while public Studio still uses the legacy SOCIAL LOUNGE scene. Sofa body/cushion/table registration is not visually accepted.
- **Dependencies:** current `WorldDirector` and event projections, loopback publisher/bridge, current environment and asset manifests, owner master, relevant regression tests. No shared contract change unless a concrete compatibility defect is demonstrated.
- **Deliverables:** integrated local preview, updated renderer/asset registration, mock replay trace, console diagnostics, and captures at 360×640 and 1080×1920 plus a sofa close-up.
- **Tests / visual evidence:** full regression suite; mock JOIN→BAR→interaction→RESUME and JOIN→VIP→SIT→STAND→RESUME; stable viewer identity; no duplicate actor, blocked movement, or slot leak; browser console and frame metrics; compare runtime against the master.
- **Definition of Done:** the public Studio follows the existing Director projection, interaction replays complete in the renderer, exact-size captures and traces exist, and the owner can review the remaining visual differences. Record visual status as pending until owner review.
- **Stop / pivot:** stop if integration requires a second in-product Director, shadow actor state, changed event semantics without compatibility tests, or replacement of approved artwork. Report the exact incompatibility.

## Gate 2 — Mock Comment/Gift show loop

- **Goal / user outcome:** a local operator can demonstrate the core comment- and gift-driven social show without provider credentials or a real account.
- **Scope:** complete the mock console-to-event gateway-to-Director-to-renderer loop for already-supported Comment and Gift events; make UI state and attribution clear as DEMO/mock. Use current contracts and bounded scheduling/dedupe.
- **Unknown / blocker:** prove that the public integrated scene presents each event consistently under repeated and burst deliveries; user-facing Gift behavior and provider payload mapping may still need explicit product decisions.
- **Dependencies:** Gate 1 accepted for technical integration; existing mock event source, event normalization, Director queue and renderer projection.
- **Deliverables:** repeatable demo scenario, documented mock controls, replay trace and operator-facing event/result display.
- **Tests / visual evidence:** normalized Comment/Gift contract and duplicate/burst tests; zero-viewer autonomous activity; browser replays at both portrait sizes; event-to-visible-result trace and console diagnostics.
- **Definition of Done:** mock Comment and Gift events produce the intended visible response exactly once per accepted event; normal NPC autonomy continues; no LIVE claim or external provider dependency.
- **Stop / pivot:** if Gift behavior needs a new game mechanic or provider data not in the contract, preserve the existing safe behavior and defer that mechanic for an owner decision.

## Gate 3 — Local broadcast rehearsal

- **Goal / user outcome:** an operator can rehearse the complete mock show as a local browser source in a streaming setup and inspect audio/video/layout without going live.
- **Scope:** local browser-source/OBS rehearsal, capture sizing, loopback lifecycle, audio routing, recovery and operator checklist. No public broadcast.
- **Unknown / blocker:** the current repository evidence does not establish an end-to-end OBS/browser-source rehearsal for the approved scene and current integrated output.
- **Dependencies:** Gates 1 and 2; local Studio/overlay; OBS installed/configured locally; licensed or explicitly approved test audio, if used.
- **Deliverables:** repeatable local rehearsal steps, captured output, scene/audio settings summary, console/runtime diagnostics, and failure-recovery notes.
- **Tests / visual evidence:** 360×640 and 1080×1920 browser output, mock event replay while captured, sustained local session, reconnect/reload behavior, readable HUD, no console errors, measured frame intervals and render timings.
- **Definition of Done:** operator can start, run, stop, and recover the local demo with no external TikTok connection; captured result and evidence are reviewable.
- **Stop / pivot:** stop if capture requires account access, external publication, unlicensed media, paid service, or a machine change not separately authorized.

## Gate 4 — Authorized real LIVE pilot

- **Goal / user outcome:** validate the approved product against real provider events in a controlled, explicitly authorized pilot.
- **Scope:** only the minimum real event adapter and short pilot that the owner separately approves; provider access, credentials, privacy, account, broadcast, and data-handling boundaries must be explicit.
- **Unknown / blocker:** actual TikTok LIVE connectivity, account permissions, provider terms/eligibility, event identity/payload fidelity, rate limits, privacy handling, and operational safety are not verified. The optional local TikFinity WebSocket adapter does not prove direct TikTok access.
- **Dependencies:** Gates 1–3 complete; separate owner authorization for the account/provider and broadcast; documented provider source, permissions, credential handling and rollback.
- **Deliverables:** narrowly scoped adapter configuration, preflight, pilot event log with sensitive data minimized, visible mapping results, stop procedure, and pilot report.
- **Tests / visual evidence:** offline adapter contract tests, duplicate/out-of-order/malformed event tests, authorized preflight, controlled live event observation and browser capture, explicit event provenance, graceful disconnect and rollback.
- **Definition of Done:** one owner-authorized pilot completes with measured event mapping, no unapproved audience action, clear operational stop, and a written evidence-based result. This does not by itself establish production readiness.
- **Stop / pivot:** do not proceed without explicit owner authorization and valid provider access; stop on unclear terms, permissions, identity/privacy handling, unexpected effects, or unreliable event provenance.

## Gate 5 — Quality and gameplay expansion

- **Goal / user outcome:** improve reliability, accessibility, visual fidelity, and replay value based on observed user and pilot evidence.
- **Scope:** prioritize verified issues in scene readability, NPC activity balance, character animation, furniture interactions, performance, audio, accessibility, and operator tooling. Any new gameplay is separately scoped.
- **Unknown / blocker:** no real-player evidence exists to rank these improvements, and overall runtime visual acceptance remains pending.
- **Dependencies:** Gate 1 owner review; Gate 3 rehearsal evidence; Gate 4 only for changes whose value depends on real LIVE data.
- **Deliverables:** prioritized quality backlog with evidence, bounded improvements, regression coverage, before/after captures, and updated operator docs.
- **Tests / visual evidence:** full applicable regression suite, long-run autonomy checks, event replay, two physical portrait sizes, console/frame metrics, visual comparison and owner review for artwork changes.
- **Definition of Done:** each change resolves an evidenced issue, preserves single-Director ownership and approved art direction, passes regressions, and has a documented owner-facing result.
- **Stop / pivot:** do not expand systems or modes without user evidence and explicit scope; defer or reverse a change that weakens readability, interaction reliability, or the approved noncombat 2D direction.

## Current recommendation

Proceed with **`PUBLIC-2D-VERTICAL-SLICE-INTEGRATION-01`** as the single next READY mission. Finish Gate 0 documentation validation first; do not automatically begin Gate 1 as part of this consolidation task.
