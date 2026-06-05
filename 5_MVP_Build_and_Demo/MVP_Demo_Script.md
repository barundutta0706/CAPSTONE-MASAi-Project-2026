# SwasthyaMitra AI MVP Demo Script

Source aligned with: `SwasthyaMitra AI — Product Requirements Document.md`

## Demo Goal
Show the core MVP journey: language selection -> voice/text health question -> intent and risk detection -> retrieval-grounded plain-language answer -> red-flag escalation when needed.

## Demo Setup
- Channel: WhatsApp or mobile web.
- Pilot language options shown: Hindi, Tamil, Bengali.
- Safety disclaimer shown during onboarding: “SwasthyaMitra provides general health guidance. It is not a doctor and does not replace emergency services.”

## Scene 1: Onboarding
**Narrator:** A user hears about SwasthyaMitra through a local NGO/ASHA worker and opens the WhatsApp/mobile-web link.

**Screen:** Select your language: Hindi / Tamil / Bengali.

**User Action:** User selects Tamil or Bengali for the demo variation.

## Scene 2: Voice Query
**User:** Speaks a health question in the selected language, for example: “I have fever and body pain for two days. What should I do?”

**System Action:**
1. Transcribes the voice input.
2. Detects intent: symptom explanation.
3. Detects risk level: non-emergency unless red flags are present.
4. Retrieves approved public-health content.
5. Generates a plain-language response.

## Scene 3: Plain-Language Guidance
**Assistant Response:**
“I understand you are worried. Fever and body pain can happen due to common infections, but I cannot diagnose you. Drink fluids, rest, and monitor your temperature. If you have breathing difficulty, chest pain, confusion, very high fever, severe weakness, or symptoms continue/worsen, please contact a doctor or visit the nearest clinic.”

**Screen Feature:** Replay audio response button.

## Scene 4: Red-Flag Escalation
**User Follow-up:** “I also have chest pain and difficulty breathing.”

**System Action:** Red-flag detection triggers immediate escalation.

**Assistant Response:**
“This may be urgent. Please seek medical help immediately. If emergency services are available, call them now or go to the nearest emergency facility. I can help show nearby clinics or hospitals if you share your location.”

## Scene 5: Care Navigation
**User:** Shares location.

**Assistant:** Shows nearest health center/clinic options and suggests contacting a trusted caregiver or local health worker.

## Scene 6: Partner/Admin Value
**Narrator:** The NGO/clinic dashboard shows anonymized usage by language, topic, location bucket, escalation rate, and safe-answer rate — without exposing personal conversation details.

## Closing Pitch
SwasthyaMitra AI helps underserved users receive trusted health guidance in their own language through voice or chat. It is designed for low literacy, low bandwidth, and safety: it uses approved health information, avoids diagnosis, and escalates urgent or low-confidence cases to human or institutional care.

## Resolved Open Questions

1. **Which two languages should be prioritized in pilot after Hindi?**  
   **Tamil and Bengali.** These add high-population, high-vernacular-demand markets after Hindi while testing two different language families and regional usage patterns.

2. **Which partner channel will deliver the strongest trust signal in the first district pilot?**  
   **Community-based NGOs working with ASHA workers/community health centers.** NGOs provide local credibility and field access; ASHA/community-health workers provide trusted last-mile onboarding and reassurance.

3. **What is the acceptable confidence threshold for direct answer versus escalation?**  
   **Direct answers only when retrieval + safety confidence is at least 80%.** Below 80%, the assistant should ask a clarifying question, provide conservative guidance, or escalate. Red-flag symptoms should bypass this threshold and trigger urgent escalation immediately.

4. **Which knowledge-source set should be approved first for MVP retrieval?**  
   **MoHFW/NHM/state public-health materials, WHO health-literacy guidance, ICMR-style public health references, and partner-clinic reviewed FAQs.** These should be versioned, source-tagged, and reviewed before inclusion in the retrieval layer.

