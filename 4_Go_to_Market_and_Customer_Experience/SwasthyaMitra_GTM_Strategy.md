# Phase 4: Go-To-Market Strategy — SwasthyaMitra AI

Source aligned with: `SwasthyaMitra AI — Product Requirements Document.md`

## Positioning
**The healthcare assistant that speaks your language.**

Value proposition: Get trusted healthcare guidance in your own language anytime through voice or chat.

## STP Strategy

### Segmentation
- Rural families.
- Elderly users.
- Low-literacy users.
- Women in remote areas.
- Regional-language-first users.
- Partner organizations: NGOs, clinics, government agencies, insurance partners, CSR-backed health programs.

### Targeting
Initial target: underserved users reached through NGOs, ASHA/community-health workers, and community health centers. Pilot language plan: Hindi first, Tamil and Bengali prioritized next.

### Positioning Statement
For underserved Indian users who struggle with English-first and text-heavy healthcare experiences, SwasthyaMitra AI is a voice-first, multilingual healthcare guidance assistant that provides plain-language, source-grounded information and safe escalation.

## Initial Channels
- WhatsApp.
- Mobile web.
- NGO-led community distribution.
- ASHA worker and clinic-assisted onboarding.
- Community health centers.

## Messaging Pillars
- Understandable health guidance.
- Trusted information.
- Voice and chat convenience.
- Safe escalation when needed.

## 7Ms Framework

| M | Strategy |
|---|---|
| Mission | Reduce language and literacy barriers in first-line healthcare information access. |
| Market | Rural families, elderly users, women in remote areas, low-literacy users, and regional-language-first communities. |
| Message | “Trusted health guidance in your own language.” |
| Media | WhatsApp, mobile web, NGO field demos, ASHA/clinic-assisted onboarding, community health centers. |
| Money | Start lean through NGO/CSR/government/clinic pilot partnerships; optimize cost per resolved conversation. |
| Measurement | Monthly Active Health Conversations, voice completion rate, safe-answer rate, retention, escalation rate, satisfaction score, partner activation. |
| Management | NGO + ASHA/community-health worker pilot ops, partner dashboard, weekly safety and adoption review. |

## Business Model
- NGO subscriptions.
- Government and public-health partnerships.
- Clinic subscriptions.
- Insurance and care-navigation partnerships.
- CSR-supported deployments.

## First District Pilot Trust Channel
The strongest trust signal should come from community-based NGOs working with ASHA workers/community health centers. This combines local credibility, assisted onboarding, and healthcare-system legitimacy.

## Resolved Open Questions

1. **Which two languages should be prioritized in pilot after Hindi?**  
   **Tamil and Bengali.** These add high-population, high-vernacular-demand markets after Hindi while testing two different language families and regional usage patterns.

2. **Which partner channel will deliver the strongest trust signal in the first district pilot?**  
   **Community-based NGOs working with ASHA workers/community health centers.** NGOs provide local credibility and field access; ASHA/community-health workers provide trusted last-mile onboarding and reassurance.

3. **What is the acceptable confidence threshold for direct answer versus escalation?**  
   **Direct answers only when retrieval + safety confidence is at least 80%.** Below 80%, the assistant should ask a clarifying question, provide conservative guidance, or escalate. Red-flag symptoms should bypass this threshold and trigger urgent escalation immediately.

4. **Which knowledge-source set should be approved first for MVP retrieval?**  
   **MoHFW/NHM/state public-health materials, WHO health-literacy guidance, ICMR-style public health references, and partner-clinic reviewed FAQs.** These should be versioned, source-tagged, and reviewed before inclusion in the retrieval layer.

