# AmedZ — Technical Architecture & Stack Design

Derived from `AmedZ.pdf` (Requirements Document v1). This translates the product
requirements into a concrete, buildable architecture using a current (2026)
technology stack. Where the requirements doc left a question open, an assumption
is stated inline — flagged with **[ASSUME]** — so it can be corrected without
re-deriving the whole design.

## 1. Design principles (carried over from the requirements doc)

These aren't optional — they drove every stack choice below:

- **AI proposes, humans dispose.** Every AI output (specialty, urgency, doctor
  ranking, ETA) is a suggestion with a rationale, never a direct write. Overrides
  are first-class data, not exceptions.
- **No dead ends.** No doctor available, pharmacy out of stock, delivery delayed —
  every failure path has a defined next step, never a silent stop.
- **Compliance is structural, not bolted on.** Consent, audit, and access control
  live in the data layer itself, not as a service that can be skipped.
- **Interoperability first.** Patient/clinical data is modeled as FHIR resources
  from day one, not retrofitted later for hospital integrations.

## 2. Stack at a glance

| Layer | Choice | Why |
|---|---|---|
| Clinical data platform | **Medplum** (open-source, FHIR R4-native, TypeScript) | Gives Patient/Practitioner/Encounter/MedicationRequest/Consent/AuditEvent, RBAC, consent tracking, and audit logging out of the box — directly satisfies §4 (Data Entities), §5.1, §7 Interoperability/Auditability instead of us building an EHR core from scratch. |
| Domain microservices | **NestJS (TypeScript)** | Booking, Pharmacy/Inventory, Payment/Billing — DI, guards, and decorators map cleanly onto RBAC + validation needs. Same language as Medplum SDK, so one hiring/skill surface. |
| Delivery/ETA/geospatial engine | **Go** | Continuous ETA re-estimation and geofencing under load is a concurrency-heavy, latency-sensitive workload — Go's goroutines and low GC pauses fit better than Node's event loop here. |
| AI Triage & Matching service | **Node/TypeScript + Claude (Anthropic) via the Claude Agent SDK** | Structured extraction from attender free-text, tool-calling into Doctor/Availability services, RAG-grounded specialty mapping. Claude's tool-use gives typed, auditable outputs instead of free-form text. |
| Primary datastore | **PostgreSQL 16+** with `pgvector` + `PostGIS` extensions | One RDBMS covers relational data, vector similarity search (symptom→specialty grounding), and geospatial queries (nearest pharmacy/delivery agent) — avoids unnecessary polyglot persistence. |
| Event backbone | **NATS JetStream** | Durable, low-ops pub/sub for status-change events (booked → assigned → prescribed → dispatched → delivered) driving §5.7 Notifications and cross-service choreography. |
| Cache / short-lived state | **Redis** | Slot-hold locks (payment grace window, §6.6), session state, rate limiting. |
| API gateway (client-facing) | **GraphQL Federation (Apollo Router)** over Medplum's FHIR GraphQL + service subgraphs | One typed contract for all four client apps; server-side field-level authorization. |
| Web clients | **Next.js 15 (App Router, React 19, Server Components)** | Attender Console, Doctor Dashboard, Admin/Ops — SSR for dashboards, streaming UI for live status. |
| Mobile clients | **React Native + Expo (New Architecture)** | Patient app, Delivery Agent app — one codebase, OTA updates, background geolocation (`expo-location` + task manager) for live delivery tracking. |
| Identity | **OIDC** — Medplum's built-in SMART-on-FHIR auth for clinical actors; same IdP issues tokens for patient/delivery/admin roles | Single auth boundary, RBAC enforced at the FHIR resource level. |
| Infra | **Kubernetes** (cloud-agnostic: EKS/AKS/GKE) + **Terraform** + **ArgoCD** (GitOps) | Portable across the geography decision in Open Question #1. |
| Observability | **OpenTelemetry** → Grafana stack (Tempo/Loki/Mimir) | Every AI decision and state transition traced end-to-end for §7 Auditability. |
| Notifications | **Twilio** (SMS/voice) + **FCM/APNs** (push) + **SendGrid** (email) | Behind a single Notification service subscribing to NATS events. |
| Payments | **Stripe** (or regional equivalent, e.g. Razorpay) behind a Payment Service | Abstracts COD/prepaid/insurance-billed per §5.8. |
| Maps/ETA | **Google Maps Platform / Mapbox** Distance Matrix + live traffic | Feeds the Go ETA engine. |

**[ASSUME]** Region/regulation (Open Question #1) is not yet fixed, so the
compliance layer (encryption, consent, audit, data residency config) is built
regime-agnostic — the same design satisfies HIPAA or India's DPDP Act; only
deployment region and a few retention/consent-copy parameters change.

## 3. Service map

```mermaid
flowchart TB
    subgraph Clients
        PA[Patient App<br/>React Native]
        AC[Attender Console<br/>Next.js]
        DD[Doctor Dashboard<br/>Next.js]
        DA[Delivery Agent App<br/>React Native]
        AD[Admin/Ops<br/>Next.js]
    end

    GW[GraphQL Federation Gateway]

    subgraph Core Platform
        MED[(Medplum<br/>FHIR-native EHR:<br/>Patient, Practitioner,<br/>Encounter, MedicationRequest,<br/>Consent, AuditEvent)]
        BOOK[Booking Service<br/>NestJS]
        TRIAGE[AI Triage & Matching<br/>Node + Claude Agent SDK]
        RX[Prescription Service<br/>NestJS]
        PHARM[Pharmacy/Inventory Service<br/>NestJS]
        DELIV[Delivery/Logistics + ETA Engine<br/>Go]
        PAY[Payment/Billing Service<br/>NestJS]
        NOTIF[Notification Service<br/>NestJS]
    end

    BUS[[NATS JetStream<br/>event bus]]
    PG[(PostgreSQL<br/>+ pgvector + PostGIS)]
    REDIS[(Redis)]

    Clients --> GW
    GW --> MED
    GW --> BOOK
    GW --> TRIAGE
    GW --> DD
    GW --> DELIV

    BOOK <--> MED
    TRIAGE <--> MED
    TRIAGE -- tool calls --> BOOK
    RX <--> MED
    RX --> PHARM
    PHARM --> DELIV
    PAY <--> BOOK
    BOOK --> BUS
    RX --> BUS
    PHARM --> BUS
    DELIV --> BUS
    PAY --> BUS
    BUS --> NOTIF
    NOTIF --> PA
    NOTIF --> DD
    NOTIF --> DA

    BOOK --- PG
    PHARM --- PG
    DELIV --- PG
    TRIAGE --- PG
    BOOK --- REDIS
    PAY --- REDIS
```

## 4. Mapping requirements → services

| Requirements doc section | Owning service(s) | Notes |
|---|---|---|
| §5.1 Identity & Record Retrieval | Medplum (Patient resource) + Booking Service | Phone/OTP/biometric lookup; duplicate-identity check is a Medplum `$match` operation reviewed by a human before merge — never silent. |
| §5.2 AI Symptom Triage & Doctor Matching | AI Triage Service | Free text → structured signals via Claude tool-use; pgvector similarity search against a symptom↔specialty knowledge base (RAG, not raw LLM guess) for grounding; every suggestion carries a rationale + confidence, logged as a Medplum `AuditEvent` before any human sees it. Override is a first-class field on the record, feeding a feedback loop for future ranking tuning. |
| §5.3 Booking | Booking Service | Idempotency via a client-supplied idempotency key + Redis dedup lock; calendar sync via FHIR `Schedule`/`Slot` resources, adapters for external calendars (Google Calendar, hospital HIS). |
| §5.4 Record Handoff to Doctor | Medplum + Doctor Dashboard | Dashboard explicitly renders two panels: "AI-suggested summary" vs. "Verified record," never merged into one blob. |
| §5.5 Prescription & Fulfillment | Prescription Service + Pharmacy Service | Interaction/allergy check runs against Medplum `AllergyIntolerance`/`MedicationStatement` before a FHIR `MedicationRequest` is allowed to transition to "sent" — a hard status-machine gate, not a soft warning. |
| §5.6 Delivery Timing Engine | Delivery/Logistics (Go) | Consumes clinic geocode, patient address, mode of transport, live traffic (Maps API), pharmacy prep-time signal; recomputes on a timer + on trigger events (patient updates destination, agent delay) — implemented as a small state machine per order, not a one-shot calculation. |
| §5.7 Notifications | Notification Service | Subscribes to all domain events on NATS; templated per channel/locale. |
| §5.8 Payments & Billing | Payment Service | Strategy pattern for COD / prepaid / insurance-billed; insurance verification is an external API call cached in Redis with a short TTL. |
| §5.9 Feedback & Records Update | Medplum + Booking Service | Diagnosis/prescription/new allergies written back as FHIR resources, not a separate "notes" table — keeps the record the single source of truth. |
| §6.x Edge cases | Enforced as explicit states in each service's state machine (e.g., Appointment: `booked → doctor_cancelled → reassigning → rebooked`), not exception handlers bolted on after the fact. |
| §6.4 Emergency | Hard branch in AI Triage output: `urgency_tier: emergency` short-circuits the Booking Service entirely and routes to a dedicated Emergency Redirect flow (nearest ER lookup + ambulance guidance), bypassing slot booking. |
| §6.7 AI/network downtime | Attender Console ships a manual booking path that talks directly to Booking Service/Medplum, with Triage Service calls made best-effort and clearly marked "AI unavailable — manual mode" in the UI. |
| §7 Interoperability | Native — Medplum speaks FHIR R4/HL7 out of the box. |
| §7 Auditability | Every AI decision and every override is written as a Medplum `AuditEvent` with the exact inputs (symptom text, retrieved context, model version) that produced it. |

## 5. AI Triage flow (detail)

```mermaid
sequenceDiagram
    participant At as Attender
    participant TS as Triage Service
    participant Vec as pgvector KB
    participant Claude as Claude (Agent SDK)
    participant Bk as Booking Service
    participant Med as Medplum (Audit)

    At->>TS: symptoms (free text + structured tags)
    TS->>Vec: similarity search (symptom embeddings)
    Vec-->>TS: candidate specialty/urgency signals
    TS->>Claude: structured-extraction call (tool use)<br/>context = free text + retrieved signals + patient history summary
    Claude-->>TS: {urgency_tier, specialty, rationale, confidence}
    TS->>Bk: query available doctors (specialty, location, language, insurance)
    Bk-->>TS: ranked candidate list
    TS->>Med: write AuditEvent (inputs, outputs, model version)
    TS-->>At: urgency + specialty + ranked doctors + rationale
    At->>At: confirm or override
    At->>Med: write AuditEvent (override, reason) if applicable
```

Key guardrail: the Claude call never has pharmacy, prescription, or payment
tools available to it — its tool surface is read-only (patient summary,
doctor availability) plus one structured-output return. It cannot take an
action in the system; it can only produce a recommendation object.

## 6. Data model anchor points

Built on FHIR R4 resources (via Medplum) rather than a bespoke schema:

- **Patient Profile** → `Patient`
- **Medical Record** → `Condition`, `AllergyIntolerance`, `MedicationStatement`, `DiagnosticReport`
- **Doctor Profile** → `Practitioner`, `PractitionerRole`, `Schedule`/`Slot`
- **Symptom/Triage Record** → custom `Observation` profile (structured tags) + `Basic` resource for AI rationale/confidence (kept separate from clinical truth)
- **Appointment** → `Appointment`
- **Prescription** → `MedicationRequest`
- **Medication Order** → custom resource in Pharmacy Service, referencing `MedicationRequest`
- **Delivery Record** → owned by Go service in Postgres/PostGIS, referencing the order
- **Consent Log** → `Consent` + `AuditEvent`

Non-clinical operational data (delivery routes, pharmacy stock, payment
records) intentionally lives outside Medplum in service-owned Postgres
schemas — keeps the clinical core auditable and small, and lets
delivery/payment scale independently.

## 7. Security & compliance

- Encryption at rest (Postgres TDE / cloud-provider KMS) and in transit (mTLS
  between services, TLS 1.3 to clients).
- RBAC enforced at the FHIR resource level (Medplum Access Policies) — an
  attender's token literally cannot read fields a doctor's token can.
- Every consent grant/revocation is a `Consent` resource with a full history,
  not a boolean flag.
- Controlled-substance orders carry a `chain_of_custody` log (ID verification
  event, no-unattended-drop-off flag) enforced in the Delivery service's state
  machine (§6.3).
- Automatic lockout + audit trail on anomalous access patterns (§6.7),
  implemented as a rules layer over the OpenTelemetry/audit event stream.

## 8. Suggested repo layout

```
amedz/
├── apps/
│   ├── patient-app/          # React Native (Expo)
│   ├── delivery-agent-app/   # React Native (Expo)
│   ├── attender-console/     # Next.js
│   ├── doctor-dashboard/     # Next.js
│   └── admin-ops/            # Next.js
├── services/
│   ├── booking/               # NestJS
│   ├── prescription/          # NestJS
│   ├── pharmacy-inventory/    # NestJS
│   ├── payment-billing/       # NestJS
│   ├── notification/          # NestJS
│   ├── ai-triage/              # Node + Claude Agent SDK
│   └── delivery-logistics/    # Go
├── platform/
│   ├── medplum/                # config, Access Policies, FHIR profiles
│   ├── gateway/                 # Apollo Router / GraphQL Federation config
│   └── infra/                    # Terraform + Kubernetes manifests + ArgoCD apps
└── packages/
    ├── shared-types/            # generated FHIR + GraphQL types
    └── ui-kit/                    # shared design system components
```

Monorepo tooling: **pnpm workspaces + Turborepo** for the TS/JS side; the Go
service builds independently and is published as its own container image.

## 9. Open items still needing a business decision

Carried over from the requirements doc, unresolved by this design (these
change parameters, not the architecture):

1. **Target geography** → sets deployment region, data residency config, and
   which regulation's retention/consent copy to load.
2. **Delivery fleet** → in-house vs. third-party courier is an adapter choice
   behind the Delivery/Logistics service's dispatch interface; either way the
   ETA-reconciliation logic is unchanged.
3. **Insurance model for v1** → changes which Payment Service strategies are
   enabled at launch, not the service's shape.
