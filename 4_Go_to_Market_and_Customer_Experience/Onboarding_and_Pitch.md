# Phase 4: User Onboarding Journey and Pitch — SwasthyaMitra AI

Source aligned with: `SwasthyaMitra AI — Product Requirements Document.md`

## Onboarding Journey

1. **Discovery**  
   User hears about SwasthyaMitra through an NGO worker, ASHA worker, clinic, community health center, WhatsApp group, or local awareness session.

2. **Trust Signal**  
   The partner explains that the assistant gives general health guidance, uses approved information sources, and does not replace a doctor.

3. **Channel Entry**  
   User opens WhatsApp or mobile web.

4. **Language Selection**  
   User selects preferred language. Pilot plan: Hindi first, Tamil and Bengali prioritized next; architecture remains extensible to Marathi and other regional languages.

5. **First Query**  
   User asks a question via voice or text, such as symptom understanding, medicine explanation, preventive care, maternal health, or nearby care guidance.

6. **Trusted Response**  
   System detects intent and risk level, retrieves approved health content, generates a short plain-language response, and plays/displays it in the selected language.

7. **Safety / Next Step**  
   If red flags or low confidence are present, the assistant escalates to urgent action guidance, helpline, clinic, or human navigator.

8. **Retention Hook**  
   User receives optional reminder or preventive-care prompt when relevant.

## 60-Second Product Pitch
India’s healthcare access problem is not only about doctors — it is also about understanding. Millions of rural, elderly, low-literacy, and regional-language-first users struggle with English-first, text-heavy, jargon-heavy digital health experiences.

SwasthyaMitra AI is a voice-first multilingual healthcare guidance assistant that helps users ask health questions in their own language and receive simple, trusted guidance through voice or chat. It supports high-frequency needs like symptom understanding, medicine explanation, maternal and child health education, preventive care, and nearby care navigation.

Unlike generic chatbots, SwasthyaMitra is designed with safety boundaries: it does not diagnose, it uses approved public-health knowledge sources, and it escalates red-flag or low-confidence cases to human or institutional care. Our pilot starts with Hindi and prioritizes Tamil and Bengali next, delivered through trusted partners like NGOs, ASHA workers, clinics, and community health centers.

The vision is simple: trusted healthcare guidance that speaks your language, anytime.

## Resolved Open Questions

1. **Which two languages should be prioritized in pilot after Hindi?**  
   **Tamil and Bengali.** These add high-population, high-vernacular-demand markets after Hindi while testing two different language families and regional usage patterns.

2. **Which partner channel will deliver the strongest trust signal in the first district pilot?**  
   **Community-based NGOs working with ASHA workers/community health centers.** NGOs provide local credibility and field access; ASHA/community-health workers provide trusted last-mile onboarding and reassurance.

3. **What is the acceptable confidence threshold for direct answer versus escalation?**  
   **Direct answers only when retrieval + safety confidence is at least 80%.** Below 80%, the assistant should ask a clarifying question, provide conservative guidance, or escalate. Red-flag symptoms should bypass this threshold and trigger urgent escalation immediately.

4. **Which knowledge-source set should be approved first for MVP retrieval?**  
   **MoHFW/NHM/state public-health materials, WHO health-literacy guidance, ICMR-style public health references, and partner-clinic reviewed FAQs.** These should be versioned, source-tagged, and reviewed before inclusion in the retrieval layer.

