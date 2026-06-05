# Phase 3: Ethics and Safety Documentation — SwasthyaMitra AI

Source aligned with: `SwasthyaMitra AI — Product Requirements Document.md`

## Product Safety Position
SwasthyaMitra AI provides understandable health guidance, not diagnosis. It must never replace clinicians, emergency services, or high-risk medical decision-making without human oversight.

## Non-Goals and Boundaries
- No definitive diagnosis.
- No replacement for doctors or emergency services.
- No full EHR in MVP.
- No high-risk medical decisions without human oversight.

## Safety Architecture
- Retrieval only from approved medical and public-health knowledge sources.
- Policy layer blocks unsafe claims and unsupported medical advice.
- Confidence thresholds determine direct answer vs. clarification/escalation.
- Low-confidence fallback messaging explains uncertainty in plain language.
- Human escalation path for urgent or ambiguous cases.

## Confidence and Escalation Rules
- Direct informational guidance requires >=80% retrieval + safety confidence.
- Below 80%, the system asks clarification, gives conservative next steps, or escalates.
- Red-flag symptoms bypass confidence scoring and trigger urgent action guidance.
- The assistant must decline unsafe requests, unsupported medication changes, or diagnosis demands.

## Red-Flag Escalation Examples
- Chest pain, severe breathlessness, stroke-like symptoms.
- Pregnancy bleeding, severe abdominal pain, high fever, reduced fetal movement.
- Suicidal ideation or self-harm risk.
- Severe allergic reaction, unconsciousness, seizures, severe dehydration.

## Privacy and Data Security
- Data minimization by default.
- Encryption in transit and at rest.
- Role-based access for partner dashboards.
- Anonymized analytics for NGOs, clinics, and public-health partners.
- Audit logs for escalation and moderation events.

## Bias and Localization Controls
- Pilot language QA for Hindi, Tamil, and Bengali.
- Plain-language response testing with low-literacy users.
- Dialect and speech-recognition fallback flows.
- Human review for low-confidence/high-risk responses.

## Approved Knowledge Source Set
Initial retrieval should use MoHFW/NHM/state public-health materials, WHO health-literacy guidance, ICMR-style public health references, and partner-clinic reviewed FAQs.

## Resolved Open Questions

1. **Which two languages should be prioritized in pilot after Hindi?**  
   **Tamil and Bengali.** These add high-population, high-vernacular-demand markets after Hindi while testing two different language families and regional usage patterns.

2. **Which partner channel will deliver the strongest trust signal in the first district pilot?**  
   **Community-based NGOs working with ASHA workers/community health centers.** NGOs provide local credibility and field access; ASHA/community-health workers provide trusted last-mile onboarding and reassurance.

3. **What is the acceptable confidence threshold for direct answer versus escalation?**  
   **Direct answers only when retrieval + safety confidence is at least 80%.** Below 80%, the assistant should ask a clarifying question, provide conservative guidance, or escalate. Red-flag symptoms should bypass this threshold and trigger urgent escalation immediately.

4. **Which knowledge-source set should be approved first for MVP retrieval?**  
   **MoHFW/NHM/state public-health materials, WHO health-literacy guidance, ICMR-style public health references, and partner-clinic reviewed FAQs.** These should be versioned, source-tagged, and reviewed before inclusion in the retrieval layer.

