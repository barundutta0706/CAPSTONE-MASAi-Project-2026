# Phase 3: Product Execution and Operations — SwasthyaMitra AI

Source aligned with: `SwasthyaMitra AI — Product Requirements Document.md`

## Execution Objective
Convert the validated product strategy into an MVP build plan for a voice-first, multilingual healthcare guidance assistant with retrieval-grounded answers, low-bandwidth usability, admin analytics, and safe escalation.

## MVP Build Scope

### Must Have
- Language selection at onboarding.
- Text chat.
- Voice input and voice output.
- Verified health information retrieval and answer generation.
- Emergency red-flag detection and escalation.
- Basic analytics dashboard for admins.
- Pilot language architecture: Hindi first, Tamil and Bengali next; extensible to other Indian regional languages.

### Should Have
- Hospital or clinic finder.
- Vaccination and medication reminders.

### Could Have
- Telemedicine integration.
- Health record storage.
- Appointment scheduling.

## Jira Board Structure

| Column | Purpose |
|---|---|
| Backlog | Ideas, future scope, unrefined tasks |
| To Do | Sprint-ready stories with acceptance criteria |
| In Progress | Currently active design/dev/research items |
| Testing | QA, safety review, localization checks |
| Done | Approved and documented deliverables |

## Suggested Sprint Backlog

| Epic | Story / Task | Priority | Acceptance Criteria |
|---|---|---|---|
| Onboarding | One-tap language selection for Hindi, Tamil, Bengali | Must | User can select language before first query |
| Voice UX | Voice input and replayable voice output | Must | User can ask and hear answer in selected language |
| Trusted Answer Engine | Retrieval-grounded answer generation | Must | Answers cite approved source set internally and avoid diagnosis claims |
| Safety | Red-flag detection and escalation | Must | Urgent symptoms trigger emergency/clinic/helpline guidance |
| Low Literacy UX | Plain-language answer rewriting | Must | Answers are short, jargon-free, action-oriented |
| Admin Tools | Anonymized analytics dashboard | Must | Partner can view usage by language/topic/location bucket |
| Care Navigation | Nearby hospital/clinic finder | Should | User can receive nearby care option when location is available |
| Retention | Reminder workflow | Should | User can receive vaccination/medication reminders |

## Milestones
- Phase 1: Research, interviews, partner validation, PRD finalization.
- Phase 2: Wireframes, conversation design, prototype, safety specification.
- Phase 3: MVP build, integrations, internal QA, limited pilot.
- Phase 4: Pilot review, GTM readiness, field launch.

## Operational Quality Gates
- Latency target: common-response latency under 5 seconds.
- Low-bandwidth readiness: lightweight WhatsApp/mobile-web flow.
- Data security: encryption in transit and at rest.
- Partner access: role-based dashboard access.
- Auditability: logs for escalations and moderation events.
- Safety threshold: direct answer only at >=80% retrieval + safety confidence; red flags escalate immediately.

## Resolved Open Questions

1. **Which two languages should be prioritized in pilot after Hindi?**  
   **Tamil and Bengali.** These add high-population, high-vernacular-demand markets after Hindi while testing two different language families and regional usage patterns.

2. **Which partner channel will deliver the strongest trust signal in the first district pilot?**  
   **Community-based NGOs working with ASHA workers/community health centers.** NGOs provide local credibility and field access; ASHA/community-health workers provide trusted last-mile onboarding and reassurance.

3. **What is the acceptable confidence threshold for direct answer versus escalation?**  
   **Direct answers only when retrieval + safety confidence is at least 80%.** Below 80%, the assistant should ask a clarifying question, provide conservative guidance, or escalate. Red-flag symptoms should bypass this threshold and trigger urgent escalation immediately.

4. **Which knowledge-source set should be approved first for MVP retrieval?**  
   **MoHFW/NHM/state public-health materials, WHO health-literacy guidance, ICMR-style public health references, and partner-clinic reviewed FAQs.** These should be versioned, source-tagged, and reviewed before inclusion in the retrieval layer.

