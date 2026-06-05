<img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" style="height:64px;margin-right:32px"/>

# SwasthyaMitra AI — Product Requirements Document

## Executive Summary

SwasthyaMitra AI is a multilingual voice and chat healthcare assistant designed to improve access to trustworthy health information for underserved communities, especially rural users, elderly users, women in remote areas, and people who prefer regional languages. The product addresses a documented gap created by language barriers, low health literacy, digital usability issues, and difficulty distinguishing reliable health guidance from misinformation.[^1][^2][^3]

The MVP will deliver simple, source-grounded health guidance through voice and chat, starting with high-frequency informational use cases such as symptom understanding, medicine explanation, preventive health education, and care navigation. The product will prioritize safe escalation and clearly state that it does not replace professional medical diagnosis or emergency services.[^4][^1]

## Problem Statement

Many users in underserved communities struggle to access trustworthy health information because healthcare experiences are often English-first, text-heavy, jargon-heavy, and dependent on digital literacy. Research on healthcare communication in India shows that language discordance reduces comprehension and satisfaction, while rural and older populations face additional digital-health adoption barriers.[^2][^3][^1]

## Background and Opportunity

Practo has publicly stated that only a little over 10% of India’s population can communicate in English and that 15 vernacular languages represented 30% of teleconsultations on its platform in 2021, indicating meaningful demand for local-language healthcare experiences. At the same time, studies of telemedicine barriers highlight low digital literacy and health literacy among older adults and rural populations, which supports a voice-first and low-friction product strategy rather than another conventional app-led telemedicine experience.[^5][^2]

## Vision

Enable every user to get understandable, trusted healthcare guidance in their own language anytime through voice or chat.

## Product Goal

Build an AI-powered multilingual healthcare guidance assistant that helps underserved users understand symptoms, medicines, preventive care, and next steps while escalating urgent cases safely.

## Objectives

- Reduce language and literacy barriers in first-line healthcare information access.
- Improve user comprehension through plain-language voice and chat responses.
- Increase trust through verified, bounded, source-grounded guidance.
- Route urgent situations to appropriate human or institutional care.
- Create a partner-ready platform for NGOs, clinics, and public-health programs.


## Non-Goals

- Providing definitive diagnosis.
- Replacing clinicians or emergency services.
- Acting as a full electronic health record in the MVP.
- Managing high-risk medical decision-making without human oversight.


## Target Users

### Primary Segments

- Rural families.
- Elderly users.
- Low-literacy users.
- Women in remote areas.
- Users who prefer regional languages such as Marathi, Hindi, Kannada, Tamil, Telugu, and Bengali.[^5]


### Secondary Segments

- NGOs.
- Clinics and healthcare providers.
- Government agencies.
- Insurance partners.
- CSR-backed health programs.


## Personas

### Rural Farmer

- Age: 42
- Location: Village in Nashik district
- Occupation: Small farmer
- Needs: Fast symptom understanding, local care navigation, Marathi support
- Pain Points: English apps, travel cost, lack of nearby providers


### Pregnant Mother

- Age: 27
- Location: Remote block in Maharashtra
- Occupation: Homemaker
- Needs: Pregnancy guidance, reminders, danger-sign awareness, voice support
- Pain Points: Limited doctor access, trust concerns, dependence on others for digital help


### Senior Citizen

- Age: 68
- Location: Semi-rural town
- Occupation: Retired worker
- Needs: Medicine explanations, easy voice interactions, larger and simpler UX
- Pain Points: Typing difficulty, reading fatigue, low trust in unfamiliar apps


## Jobs To Be Done

- Help me understand whether a health issue may need attention.
- Help me understand medicine instructions in simple language.
- Help me know when to seek urgent care.
- Help me find the right nearby facility.
- Help me learn preventive health information I can trust.


## User Stories

1. As a rural user, I want to ask questions in Marathi so that I can understand health guidance clearly.
2. As an elderly user, I want voice replies so that I do not need to read long text.
3. As a mother, I want simple pregnancy guidance so that I know when to seek help.
4. As a low-literacy user, I want short plain-language answers without jargon.
5. As a caregiver, I want medicine instructions explained simply so that I avoid mistakes.
6. As a user in a remote area, I want a nearby hospital suggestion when needed.
7. As a worried family member, I want emergency red-flag guidance so that I can act quickly.
8. As an NGO partner, I want anonymized usage metrics so that I can track impact.
9. As a clinic, I want structured symptom summaries so that referred users arrive prepared.
10. As a first-time user, I want one-tap language selection so onboarding feels easy.

## Value Proposition

Get trusted healthcare guidance in your own language anytime through voice or chat.

## Key Use Cases

- Symptom explanation and next-step guidance.
- Medicine and prescription explanation.
- Maternal and child health education.
- Preventive care and vaccination support.
- Nearby care navigation.
- Emergency red-flag escalation.


## Competitive Context

| Competitor | Strengths | Weaknesses | SwasthyaMitra Opportunity |
| :-- | :-- | :-- | :-- |
| Practo | Large doctor network and vernacular initiative [^5] | Still broad-platform oriented, not built primarily for low-literacy voice-first use | Own low-friction voice + guidance access layer |
| Apollo 24/7 | Strong hospital integration [^6] | More hospital-ecosystem and urban-service oriented | Serve users before formal care entry |
| Ada Health | Strong symptom-checker reputation | Less visibly localized for Indian regional-language underserved workflows in this research set | Build India-first multilingual and partner-integrated experience |
| ChatGPT | Flexible conversational AI | Not medically bounded by default, hallucination risk without grounding | Deliver trusted, constrained health guidance |
| Government helplines | Public-service trust potential | Variable responsiveness and conversational UX | Offer scalable first-line support and routing |

## Product Principles

- Trust before breadth.
- Voice-first, not voice-added.
- Plain language over medical jargon.
- Escalate uncertainty.
- Build for low bandwidth and low literacy.
- Partner-friendly distribution.


## MVP Scope

### Must Have

- Language selection at onboarding.
- Text chat.
- Voice input.
- Voice output.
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


## Feature Prioritization

| Feature | Why It Matters | Priority |
| :-- | :-- | :-- |
| Multilingual onboarding | Critical for first-session comprehension | Must |
| Text chat | Fastest path to broad usability | Must |
| Voice input | Key for low literacy and elderly users | Must |
| Voice output | Improves comprehension and accessibility | Must |
| Verified answer engine | Core trust layer | Must |
| Emergency escalation | Core safety layer | Must |
| Hospital finder | Converts guidance into action | Should |
| Reminder engine | Drives retention and preventive value | Should |
| Telemedicine integration | Valuable but not required for MVP learning | Could |
| Record storage | High effort and privacy complexity | Could |

## Functional Requirements

### Core Experience

- Users can choose their preferred language at onboarding.
- Users can ask questions by voice or text.
- The assistant responds in the same language used by the user or selected by preference.
- Answers are rewritten into plain language suitable for low-literacy users.
- Users can replay voice responses.
- Users can ask follow-up questions within the same conversation.


### Safety and Escalation

- The system detects red-flag symptoms and presents urgent escalation guidance.
- The system avoids definitive diagnosis claims.
- The system can route users to emergency services, helplines, or partner clinics when needed.
- The system can decline unsupported or unsafe requests.


### Navigation and Information Access

- The system can suggest nearby hospitals, clinics, or health centers when location is available.
- The system can explain common medicines, precautions, and preventive-health topics.
- The system can support maternal and child health guidance topics in MVP content.


### Admin and Partner Tools

- Admins can access anonymized conversation analytics.
- Partners can review usage by language, location bucket, and topic category.
- Internal tools can flag low-confidence or escalated sessions for review.


## Non-Functional Requirements

- Common-response latency under 5 seconds.
- Support for low-bandwidth environments.
- Priority language coverage with acceptable ASR and TTS quality.
- Encryption in transit and at rest.
- Clear audit logs for escalations and moderation events.
- Role-based access for partner dashboards.


## AI System Design

### Generative AI

- Respond to health information queries using retrieval-grounded generation.
- Translate and localize responses into regional languages.
- Summarize long medical information into plain-language guidance.


### Agentic AI

- Search for hospitals and clinics.
- Trigger reminder workflows.
- Coordinate escalation workflows.
- Support appointment or referral handoff in future phases.


### Safety Architecture

- Retrieval only from approved medical and public-health knowledge sources.
- Policy layer that blocks unsafe claims and unsupported medical advice.
- Confidence thresholds for answer delivery.
- Fallback messaging when confidence is low.
- Human escalation path for urgent or ambiguous cases.


## User Flow

1. User opens WhatsApp or app.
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


## Research Insights

- Language mismatch remains a structural healthcare communication barrier in India.[^3][^1]
- Elderly and rural populations often face digital literacy barriers that reduce telemedicine accessibility.[^2]
- Health literacy affects a person’s ability to locate, understand, and use health information effectively.[^7][^4]
- Vernacular digital-health demand is already visible in mainstream platforms.[^5]


## Go-To-Market

### Initial Channels

- WhatsApp.
- Mobile web.
- NGO-led community distribution.
- ASHA worker and clinic-assisted onboarding.
- Community health centers.


### Positioning

The healthcare assistant that speaks your language.

### Messaging Pillars

- Understandable health guidance.
- Trusted information.
- Voice and chat convenience.
- Safe escalation when needed.


## Business Model

- NGO subscriptions.
- Government and public-health partnerships.
- Clinic subscriptions.
- Insurance and care-navigation partnerships.
- CSR-supported deployments.


## Risks and Mitigations

| Risk | Mitigation |
| :-- | :-- |
| Hallucinated medical advice | Retrieval grounding, policy filters, human review pathways |
| Low trust | Source signaling, partner branding, clear disclaimers |
| Poor speech accuracy in dialects | Start with priority languages, build fallback flows |
| Low retention | Add reminders and preventive use cases |
| Regulatory concerns | Clear scope boundaries and legal review |
| Data sensitivity | Minimum data collection and secure storage |

## Milestones

### Phase 1

Research, interviews, partner validation, PRD finalization.

### Phase 2

Wireframes, conversation design, prototype, safety specification.

### Phase 3

MVP build, integrations, internal QA, limited pilot.

### Phase 4

Pilot review, GTM readiness, field launch.

## Open Questions

1. **Which two languages should be prioritized in pilot after Hindi?**  
   **Tamil and Bengali.** These add high-population, high-vernacular-demand markets after Hindi while testing two different language families and regional usage patterns.

2. **Which partner channel will deliver the strongest trust signal in the first district pilot?**  
   **Community-based NGOs working with ASHA workers/community health centers.** NGOs provide local credibility and field access; ASHA/community-health workers provide trusted last-mile onboarding and reassurance.

3. **What is the acceptable confidence threshold for direct answer versus escalation?**  
   **Direct answers only when retrieval + safety confidence is at least 80%.** Below 80%, the assistant should ask a clarifying question, provide conservative guidance, or escalate. Red-flag symptoms should bypass this threshold and trigger urgent escalation immediately.

4. **Which knowledge-source set should be approved first for MVP retrieval?**  
   **MoHFW/NHM/state public-health materials, WHO health-literacy guidance, ICMR-style public health references, and partner-clinic reviewed FAQs.** These should be versioned, source-tagged, and reviewed before inclusion in the retrieval layer.



## Appendix: Research Basis

This PRD is informed by public evidence on language barriers in Indian healthcare, telemedicine adoption barriers in rural and older populations, and published market signals around vernacular teleconsultation demand[^1][^3][^2][^5]

<div align="center">⁂</div>

[^1]: https://pubmed.ncbi.nlm.nih.gov/24758452/

[^2]: https://pmc.ncbi.nlm.nih.gov/articles/PMC11414145/

[^3]: https://www.pnrjournal.com/index.php/home/article/view/8118

[^4]: https://www.who.int/news-room/fact-sheets/detail/health-literacy

[^5]: https://blog.practo.com/a-step-toward-breaking-the-language-barrier-in-healthcare/

[^6]: https://www.linkedin.com/posts/himanshi-rana-19a245240_100daychallenge-digitalhealth-apollohospitals-activity-7365421655927513088-VATN

[^7]: https://uwm.edu/publichealth/wp-content/uploads/sites/571/2024/07/M.-Emer-Health-Literacy.pdf

