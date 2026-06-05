# Product Requirements Document: SwasthyaMitra AI MVP

Source aligned with: `SwasthyaMitra AI — Product Requirements Document.md`

## Executive Summary
SwasthyaMitra AI is a multilingual voice and chat healthcare assistant for underserved communities, especially rural users, elderly users, women in remote areas, low-literacy users, and people who prefer regional languages. The MVP delivers simple, source-grounded health guidance for symptom understanding, medicine explanation, preventive health education, maternal/child health, nearby care navigation, and emergency red-flag escalation.

## Vision
Enable every user to get understandable, trusted healthcare guidance in their own language anytime through voice or chat.

## Problem Statement
Many underserved users struggle to access trustworthy health information because healthcare experiences are often English-first, text-heavy, jargon-heavy, and dependent on digital literacy. Language discordance, low health literacy, low digital literacy, and difficulty identifying reliable guidance lead to delayed or unsafe decisions.

## Target Users
### Primary
- Rural families.
- Elderly users.
- Low-literacy users.
- Women in remote areas.
- Regional-language-first users.

### Secondary / Partners
- NGOs.
- Clinics and healthcare providers.
- Government agencies.
- Insurance partners.
- CSR-backed health programs.

## Pilot Language Strategy
- Hindi is the pilot anchor language.
- Tamil and Bengali are the two priority languages after Hindi.
- Architecture should remain extensible to Marathi, Kannada, Telugu, and other regional languages.

## Non-Goals
- Definitive diagnosis.
- Replacement for clinicians or emergency services.
- Full EHR in MVP.
- High-risk medical decisions without human oversight.

## MVP Scope
### Must Have
- Language selection at onboarding.
- Text chat.
- Voice input.
- Voice output and replay.
- Verified health information retrieval and answer generation.
- Emergency red-flag detection and escalation.
- Basic analytics dashboard for admins.

### Should Have
- Hospital or clinic finder.
- Vaccination and medication reminders.

### Could Have
- Telemedicine integration.
- Health record storage.
- Appointment scheduling.

## Functional Requirements
- Users can choose preferred language at onboarding.
- Users can ask questions by voice or text.
- Assistant responds in the same selected/user language.
- Answers are rewritten into plain language for low-literacy users.
- Users can replay voice responses.
- Users can ask follow-up questions within the same conversation.
- System detects red-flag symptoms and presents urgent escalation guidance.
- System avoids definitive diagnosis claims.
- System can route users to emergency services, helplines, or partner clinics.
- System can suggest nearby hospitals/clinics when location is available.
- Admins can access anonymized analytics by language, location bucket, and topic category.

## Non-Functional Requirements
- Common-response latency under 5 seconds.
- Low-bandwidth support.
- Acceptable ASR/TTS quality for pilot languages.
- Encryption in transit and at rest.
- Audit logs for escalations and moderation events.
- Role-based access for partner dashboards.

## AI System Design
### Generative AI
- Retrieval-grounded answer generation.
- Translation/localization into regional languages.
- Plain-language summarization of medical information.

### Agentic AI
- Hospital/clinic search.
- Reminder workflows.
- Escalation workflows.
- Future appointment/referral handoff.

### Safety Architecture
- Retrieval only from approved medical/public-health sources.
- Policy layer to block unsafe claims and unsupported advice.
- Confidence thresholds for answer delivery.
- Fallback messaging when confidence is low.
- Human escalation for urgent or ambiguous cases.

## User Flow
1. User opens WhatsApp or app/mobile web.
2. User selects preferred language.
3. User asks question via text or voice.
4. System detects intent and risk level.
5. Retrieval engine fetches approved health content.
6. AI generates plain-language answer.
7. User hears or reads answer.
8. If red flags are present, system escalates to urgent action guidance.
9. User receives follow-up reminder or care-navigation option where relevant.

## Success Metrics
### North Star Metric
Monthly Active Health Conversations.

### Supporting Metrics
- Daily active users.
- 7-day and 30-day retention.
- Voice session completion rate.
- Resolution rate.
- Escalation rate.
- Safe-answer rate.
- User satisfaction score.
- Partner activation rate.
- Cost per resolved conversation.

## Risks and Mitigations
| Risk | Mitigation |
|---|---|
| Hallucinated medical advice | Retrieval grounding, policy filters, human review pathways |
| Low trust | Partner branding, source signaling, clear disclaimers |
| Poor speech accuracy in dialects | Start with priority languages, build fallback flows |
| Low retention | Add reminders and preventive use cases |
| Regulatory concerns | Clear scope boundaries and legal review |
| Data sensitivity | Minimum data collection and secure storage |

## Resolved Open Questions

1. **Which two languages should be prioritized in pilot after Hindi?**  
   **Tamil and Bengali.** These add high-population, high-vernacular-demand markets after Hindi while testing two different language families and regional usage patterns.

2. **Which partner channel will deliver the strongest trust signal in the first district pilot?**  
   **Community-based NGOs working with ASHA workers/community health centers.** NGOs provide local credibility and field access; ASHA/community-health workers provide trusted last-mile onboarding and reassurance.

3. **What is the acceptable confidence threshold for direct answer versus escalation?**  
   **Direct answers only when retrieval + safety confidence is at least 80%.** Below 80%, the assistant should ask a clarifying question, provide conservative guidance, or escalate. Red-flag symptoms should bypass this threshold and trigger urgent escalation immediately.

4. **Which knowledge-source set should be approved first for MVP retrieval?**  
   **MoHFW/NHM/state public-health materials, WHO health-literacy guidance, ICMR-style public health references, and partner-clinic reviewed FAQs.** These should be versioned, source-tagged, and reviewed before inclusion in the retrieval layer.

