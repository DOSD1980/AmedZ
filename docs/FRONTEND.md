# AmedZ — Frontend Design

Companion to [ARCHITECTURE.md](./ARCHITECTURE.md), which fixed the client
inventory and base tech (Next.js 15 for web, React Native/Expo for mobile,
GraphQL Federation gateway). This document goes one level deeper: navigation,
screens, shared design system, state management, and the UI patterns that
enforce the requirements doc's non-negotiables — AI-vs-verified distinction,
no dead ends, override-is-first-class, accessibility, and graceful
degradation when AI is down.

## 1. Frontend-specific principles

- **The AI/human boundary must be visible, not just logged.** Every screen
  that shows an AI output (specialty suggestion, urgency tier, doctor
  ranking, ETA) renders it in a distinct visual language from
  human-confirmed data — never merged into one undifferentiated block.
- **Override is one click away, not buried.** If a human can override an AI
  decision per the requirements, the control sits next to the AI output
  itself, with a required reason code — not in a settings menu.
- **No dead-end screens.** Any blocking state (no doctor available, out of
  stock, payment failure, AI down) always renders a next-step action, never
  a bare error message.
- **The Attender Console is a live-call tool.** The attender is on the phone
  with a patient; every interaction in that app is designed against a
  sub-second perceived-latency budget and is keyboard-operable end to end.
- **Multi-language and accessibility are load-bearing, not polish.** The
  requirements doc calls these out as functional requirements (§7), so they're
  designed in from the component layer up, not retrofitted.

## 2. Client inventory (recap)

| App | Framework | Primary user | Interaction mode |
|---|---|---|---|
| Attender Console | Next.js 15 (App Router) | Attender | Desktop, keyboard-first, live call |
| Doctor Dashboard | Next.js 15 | Doctor | Desktop/tablet |
| Admin/Ops | Next.js 15 | Ops/Admin | Desktop |
| Patient App | React Native (Expo) | Patient/caregiver | Mobile, touch |
| Delivery Agent App | React Native (Expo) | Delivery agent | Mobile, one-handed, outdoors |

## 3. Shared design system

A single source of truth for visual language, consumed differently by web and
native so both stay pixel-consistent without forcing full component sharing:

- **Design tokens package** (`packages/design-tokens`): color, spacing, type
  scale, radii, elevation — defined once as JSON/TS, compiled to a Tailwind
  config for web and a NativeWind theme for mobile.
- **Web**: Tailwind CSS v4 + shadcn/ui (Radix primitives) — accessible by
  default (focus management, ARIA), fully themeable from the token package.
- **Mobile**: NativeWind v4 (Tailwind syntax on React Native) + Radix-equivalent
  headless primitives (`react-native-reusables` or Tamagui primitives) for
  accessible touch components.
- **Icons**: Lucide (consistent set, both web and native bindings).

### Status color language (used identically in every app)

| State | Color role | Used for |
|---|---|---|
| AI-suggested / unconfirmed | Violet, dashed border | Specialty suggestion, urgency tier, doctor ranking, ETA — before human confirms |
| Human-confirmed / verified | Green, solid border | Same field, after attender/doctor confirms or overrides |
| Routine urgency | Blue badge | Triage output |
| Urgent | Amber badge | Triage output |
| Emergency | Red badge, full-width banner, cannot be dismissed without action | Triage output — hard branch, not just a color |
| Blocked / needs action | Gray with a CTA button, never a plain error toast | Out of stock, no slot, payment failed |

This mapping is a shared component (`<AiConfidenceBadge>`, `<UrgencyBadge>`)
in the design-tokens/component package — not re-implemented per app, so the
distinction can never silently drift between, say, the Attender Console and
the Doctor Dashboard.

## 4. State & data layer

- **Apollo Client** in every app, generated types via **GraphQL Code
  Generator** against the Federation gateway schema — no hand-written
  fetch/response types.
- **GraphQL Subscriptions over WebSocket** for anything live: booking status,
  delivery location/ETA, doctor availability changes, AI triage result
  streaming into the Attender Console as it's produced (don't block the UI
  on the full round trip).
- **Zustand** for ephemeral local UI state (active call context, form draft
  state) — deliberately not Redux; nothing here needs that ceremony.
- **React Hook Form + Zod** for all forms; the same Zod schemas are shared
  with backend validation (`packages/shared-types`) so a symptom-intake form
  and the Booking Service agree on shape by construction, not convention.
- **Offline/degraded handling**: Apollo's cache-first policies plus a small
  `useAiAvailability()` hook that flips every AI-dependent panel into its
  manual-fallback rendering when the AI Triage service's health check fails —
  see §7.

## 5. Attender Console

The highest-stakes screen in the system: everything downstream (doctor match,
record handoff, delivery timing) starts here, live, on a call.

```mermaid
flowchart LR
    A[Identify patient<br/>phone/OTP/ID] --> B{Match found?}
    B -- no --> C[Quick registration<br/>minimal fields]
    B -- duplicate candidates --> D[Disambiguation modal<br/>never auto-pick]
    B -- yes --> E[Symptom intake<br/>free text + tags]
    C --> E
    D --> E
    E --> F[AI suggestion streams in<br/>urgency + specialty + ranked doctors]
    F --> G{Urgency tier}
    G -- emergency --> H[Emergency redirect screen<br/>full-width, non-dismissable]
    G -- routine/urgent --> I[Attender confirms or<br/>overrides specialty/doctor]
    I --> J[Slot picker<br/>conflict-checked inline]
    J --> K[Booking confirmation]
```

Layout: three-pane desktop layout —
- **Left rail**: patient identity card, call timer, consent status.
- **Center**: symptom intake (chip-based structured tags + free-text box),
  with the AI suggestion panel appearing directly below as it streams in.
- **Right rail**: pulled patient history summary (allergies, chronic
  conditions, past visits) — always visible during the call, never a
  separate tab the attender has to remember to open.

Every AI-suggested field in the center pane has an inline "Override" affordance
right next to it; choosing it opens a required reason-code select + optional
note, logged as part of the booking record.

A global banner component (`<DegradedModeBanner>`) replaces the AI suggestion
panel with a manual specialty/doctor picker when the Triage Service is
unreachable — same screen, same flow, just without the AI panel.

## 6. Doctor Dashboard

- **Schedule view**: today's appointments as a timeline, each row showing
  patient name, urgency badge, and consultation mode (in-person/tele).
- **Encounter view**: the requirement that AI summary and verified record
  never blur together is enforced as a hard layout split — two side-by-side
  cards, not two tabs (tabs hide information; side-by-side doesn't):
  - Left card, violet-accented: "AI-Suggested Summary" (symptom extraction,
    suggested specialty/urgency, confidence).
  - Right card, solid border: "Verified Patient Record" (EHR history,
    allergies, past prescriptions) pulled straight from Medplum.
  - A "Request more history" button sends a structured request back to the
    attender/patient rather than leaving the doctor to just note it verbally.
- **Prescription composer**: structured drug/dose/frequency/duration fields
  with drug-name autocomplete; interaction/allergy conflicts render as a
  **hard-stop modal** (not an inline warning) requiring explicit
  acknowledgment before the order can proceed — mirrors the backend's
  hard-gate state machine so the UI can never let a doctor "miss" the
  warning by scrolling past it.
- **Tele-consult mode**: embedded video (LiveKit or Daily.co React SDK) in
  the same encounter view, so the AI-summary/verified-record split stays on
  screen during the call instead of switching to a separate video app.

## 7. Patient App

Bottom-tab navigation: **Home · Appointments · Track · Records · Profile**.

- **Home**: primary CTA ("Contact care"), current appointment card, active
  delivery card if one exists — the app's job is to surface exactly these
  two things without burying them in menus.
- **Track (delivery)**: live map with courier position, ETA reconciled
  against the patient's own predicted arrival (per §5.6), a prominent
  **"Update my destination"** action (covers §6.5 — patient not going
  straight home), and delivery-exception states (delayed, redirected,
  held-at-pharmacy) rendered as clear status cards, never a spinner with no
  explanation.
- **Records**: what's stored, and a **consent ledger** — every grant/revoke
  event, matching the `Consent` resource history 1:1, with a revoke action
  that's real (not just hidden client-side).
- **Guardian mode**: profile switcher for dependents; notifications for a
  minor route to the guardian's device, enforced by which profile is active,
  not by a setting that can be forgotten.
- **Payment**: itemized bill (consultation/medication/delivery), COD/prepaid/
  insurance status shown per §5.8.

## 8. Delivery Agent App

Built for one-handed outdoor use — large touch targets, high contrast, short
task chains.

- **Queue**: assigned orders as cards; **cold-chain** and
  **controlled-substance** orders carry a persistent colored badge at every
  step (list, detail, delivery-confirmation) — never just a note in fine
  print.
- **Order detail**: pickup pharmacy, drop address, one-tap handoff to native
  Maps for turn-by-turn, while the app itself keeps sending background
  location pings (`expo-location` task) that feed the ETA-reconciliation
  loop.
- **Delivery confirmation**: for controlled substances, the "complete
  delivery" action is gated behind an ID-verification capture step (photo/
  scan), not skippable.
- **Exception actions are explicit buttons** — "No one home," "Redirect,"
  "Hold at pharmacy" — each with its own defined next step per §6.5, instead
  of one generic "Cancel."

## 9. Admin/Ops

- **Analytics dashboard** surfacing the §8 success metrics directly:
  time-to-confirmed-appointment funnel, AI-suggestion acceptance rate,
  on-time delivery rate, interaction/allergy catch rate, satisfaction scores,
  reassignment rate. (Chart design — palette, mark choice, layout — follows
  this workspace's `dataviz` skill guidance rather than ad hoc styling.)
- **Doctor/pharmacy network management**: onboarding, credential status,
  network coverage gaps.
- **Escalations/disputes queue**: worklist pattern, SLA countdown per item.
- **Audit log viewer**: searchable/filterable stream over `AuditEvent`
  records — the human-facing side of §7 Auditability, so any AI decision or
  override can be pulled up by patient, doctor, or time range.

## 10. Cross-cutting components (shared package)

| Component | Purpose |
|---|---|
| `<AiConfidenceBadge>` / `<UrgencyBadge>` | Enforces the AI-vs-verified and urgency-tier color language everywhere. |
| `<StatusTimeline>` | booked → assigned → prescribed → dispatched → delivered — reused in Patient App, Doctor Dashboard, Admin. |
| `<DegradedModeBanner>` | App-wide indicator + fallback trigger when AI/network health check fails. |
| `<BlockedStateCard>` | Standard "no dead end" pattern: message + explicit next-step CTA, used for no-doctor / out-of-stock / payment-failed states. |
| `<OverridePrompt>` | Required reason-code + note capture, wired to the audit log on every AI override across apps. |

## 11. Accessibility & i18n

- **i18n**: `next-intl` (web) / `i18next` + `react-i18next` (native), ICU
  message format, driven by the same translation source so Attender Console
  and Patient App never drift on medical terminology.
- **WCAG 2.2 AA** target: color is never the sole signal (badges carry text/
  icon + color), full keyboard operability on web apps, minimum touch target
  44×44pt on mobile.
- Attender Console specifically supports full keyboard-only operation
  (call-center throughput requirement) — every action has a shortcut,
  discoverable via a `?` overlay.

## 12. Testing & tooling

- **Storybook** for the shared component package, with **Chromatic** visual
  regression so the AI/human color language can't silently drift screen to
  screen.
- **Playwright** for web e2e (Attender Console booking flow, Doctor
  Dashboard prescription hard-stop, Admin dashboards).
- **Maestro** for React Native e2e (Patient tracking flow, Delivery
  confirmation flow).
- **MSW** (Mock Service Worker) against the generated GraphQL schema for
  component-level tests, so UI logic is verified without a live backend.

## 13. Repo layout addendum

```
packages/
├── design-tokens/     # color/spacing/type scale, compiled to Tailwind + NativeWind themes
├── ui-web/            # shadcn/ui-based components (Next.js apps)
├── ui-native/         # NativeWind-based components (Expo apps)
└── shared-types/      # GraphQL codegen + Zod schemas shared with backend
```
