# Phase 1: Problem Discovery and Product Strategy — SwasthyaMitra AI

Source aligned with: `SwasthyaMitra AI — Product Requirements Document.md`

## Product Goal
Build an AI-powered multilingual healthcare guidance assistant that helps underserved users understand symptoms, medicines, preventive care, and next steps while escalating urgent cases safely.

## Problem Statement
Underserved users struggle to access trustworthy health information because current healthcare journeys are often English-first, text-heavy, jargon-heavy, and require digital literacy. This especially affects rural families, elderly users, low-literacy users, women in remote areas, and regional-language-first users.

## Product Principles Captured
- Trust before breadth.
- Voice-first, not voice-added.
- Plain language over medical jargon.
- Escalate uncertainty.
- Build for low bandwidth and low literacy.
- Partner-friendly distribution.

## 10 Raw Problem Signals and Opportunities

| # | Signal | Source Basis | Problem Identified | Product Opportunity |
|---|---|---|---|---|
| 1 | Users cannot understand English-first health apps | PRD problem statement + Practo vernacular demand signal | Language mismatch reduces comprehension | Multilingual onboarding and same-language responses |
| 2 | Rural users delay care due to travel cost and lack of nearby provider awareness | Rural farmer persona | Users do not know where to go next | Nearby care navigation and referral guidance |
| 3 | Elderly users struggle with typing and long text | Senior citizen persona | Text-heavy UX excludes older users | Voice input, voice output, replayable answers |
| 4 | Pregnant mothers need danger-sign awareness but have limited doctor access | Pregnant mother persona | High-risk maternal questions may be missed | Maternal guidance with red-flag escalation |
| 5 | Users need medicine instructions explained simply | Jobs-to-be-done + user stories | Prescription literacy is low | Plain-language medicine explanation |
| 6 | Users cannot tell reliable advice from misinformation | Executive summary + research insights | Trust gap in online health information | Retrieval-grounded answers from approved sources |
| 7 | Low bandwidth blocks digital-health adoption | Non-functional requirements | Conventional app experiences may fail | Lightweight WhatsApp/mobile-web-first flow |
| 8 | Partner organizations need impact visibility | Admin/partner tools | NGOs and clinics need evidence of value | Anonymized analytics dashboard by language/topic/location bucket |
| 9 | Urgent cases need safe routing | Safety and escalation requirements | AI should not act as a doctor | Red-flag detection and escalation to emergency/clinic/helpline |
| 10 | First-time users need frictionless onboarding | User story #10 | Complex setup reduces adoption | One-tap language selection and assisted onboarding |

## Resolved Open Questions

1. **Which two languages should be prioritized in pilot after Hindi?**  
   **Tamil and Bengali.** These add high-population, high-vernacular-demand markets after Hindi while testing two different language families and regional usage patterns.

2. **Which partner channel will deliver the strongest trust signal in the first district pilot?**  
   **Community-based NGOs working with ASHA workers/community health centers.** NGOs provide local credibility and field access; ASHA/community-health workers provide trusted last-mile onboarding and reassurance.

3. **What is the acceptable confidence threshold for direct answer versus escalation?**  
   **Direct answers only when retrieval + safety confidence is at least 80%.** Below 80%, the assistant should ask a clarifying question, provide conservative guidance, or escalate. Red-flag symptoms should bypass this threshold and trigger urgent escalation immediately.

4. **Which knowledge-source set should be approved first for MVP retrieval?**  
   **MoHFW/NHM/state public-health materials, WHO health-literacy guidance, ICMR-style public health references, and partner-clinic reviewed FAQs.** These should be versioned, source-tagged, and reviewed before inclusion in the retrieval layer.


## Phase 1 Output Decision
Phase 1 is intentionally lightweight. The key validated direction is: a voice-first, low-literacy, retrieval-grounded healthcare guidance assistant with safe escalation and partner-led distribution.
