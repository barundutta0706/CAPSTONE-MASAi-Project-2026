# SwasthyaMitra AI — Core Features Specification

## MVP Features Overview

This document outlines the core features for the MVP phase. Features are prioritized and organized by user type.

---

## 1. Feature Priority Matrix

### Phase 1 (Must Have) ⭐⭐⭐
Required for MVP launch. Cannot ship without these.

### Phase 2 (Should Have) ⭐⭐
Important for user experience. High priority for post-MVP.

### Phase 3 (Could Have) ⭐
Nice-to-have features. Future enhancement.

---

## 2. TEXT CHAT INTERFACE

### 2.1 Basic Chat (Must Have) ⭐⭐⭐

**Feature**: Users send text questions and receive AI-powered health guidance in their language.

**User Stories**:
- As a user, I want to type a health question and get an immediate response
- As a user, I want the response in my preferred language (Hindi, Tamil, Bengali)
- As a user, I want to see my chat history in a conversation thread

**Acceptance Criteria**:
✓ User can type and submit text (min 5 chars, max 500 chars)
✓ Invalid text shows inline validation before submission
✓ Response appears within 2 seconds (p99)
✓ Responses are formatted with bullet points, headers, warnings
✓ Responses are safe and not harmful medical advice
✓ Chat history persists during session
✓ User can copy responses to clipboard
✓ Network/API failures show retry without losing the user's message
✓ Image attachment is excluded from MVP unless a separate secure upload feature is approved

**Implementation Details**:
```typescript
// Request
POST /api/v1/chat
{
  "session_id": "uuid",
  "message": "मेरे सिर में दर्द है",
  "language": "hi",
  "user_context": {
    "age_group": "adults"
  }
}

// Response (2 sec)
{
  "id": "msg_001",
  "status": "success",
  "response": "सिर दर्द के...",
  "safety_level": "safe",
  "escalation_recommended": false
}
```

**Database**:
- `conversations` table: session_id, user_id, timestamp
- `messages` table: conversation_id, role, content, language
- Indexing: (session_id, timestamp) for fast queries

---

### 2.2 Suggested Follow-ups (Should Have) ⭐⭐

**Feature**: AI generates contextual follow-up questions to help users explore health topics.

**Example**:
- User: "मुझे बुखार है"
- Follow-ups:
  - "बुखार कितने दिन से है?"
  - "क्या आपको सर्दी-खांसी भी है?"
  - "घर में क्या देखभाल कर सकते हैं?"

**Acceptance Criteria**:
✓ System generates 2-3 contextual follow-up questions
✓ Follow-ups are clickable buttons for quick selection
✓ Clicking follow-up automatically sends question

---

### 2.3 Response Feedback (Should Have) ⭐⭐

**Feature**: Users rate response quality for continuous improvement.

**Acceptance Criteria**:
✓ Thumbs up/down buttons on each response
✓ Optional feedback text (max 200 chars)
✓ Feedback logged for model improvement
✓ Feedback visible to admin dashboard

---

## 3. VOICE CHAT INTERFACE

### 3.1 Voice Input (Must Have) ⭐⭐⭐

**Feature**: Users ask questions using voice in their native language.

**User Stories**:
- As a user, I want to speak my health question in Hindi/Tamil/Bengali
- As a user, I want the system to transcribe my voice to text
- As a user, I want to re-record if the transcription is incorrect

**Acceptance Criteria**:
✓ Record button initiates voice recording
✓ Visual recording indicator (pulsing animation + timer)
✓ Recording auto-stops after 30 seconds or manual stop
✓ Microphone permission denied/unavailable states are handled with plain-language fallback copy
✓ Audio quality ≥ 16kHz mono
✓ Speech-to-text accuracy ≥ 85%
✓ Supports background noise (up to 70dB)
✓ User can discard and re-record
✓ Low-confidence transcripts are shown for review before sending

**Implementation**:
```typescript
// Web Audio API for recording
navigator.mediaDevices.getUserMedia({ audio: true })
  .then(stream => {
    const recorder = new MediaRecorder(stream);
    recorder.start();
```typescript
// Web Audio API for recording
navigator.mediaDevices.getUserMedia({ audio: true })
  .then(stream => {
    const recorder = new MediaRecorder(stream);
    recorder.start();
    // ... recording logic
    recorder.stop();
    const blob = new Blob(chunks, { type: 'audio/wav' });
    // Send to backend
  });

// Backend (using Sarvam AI Speech-to-Text: saaras:v3)
POST /api/v1/voice/transcribe
{
  "audio": "<base64 encoded audio>",
  "language": "hi"
}

Response:
{
  "transcribed_text": "मेरे सिर में दर्द है",
  "confidence": 0.95,
  "language": "hi"
}
```

---

### 3.2 Voice Output (Must Have) ⭐⭐⭐

**Feature**: System reads the health guidance aloud in the user's language.

**User Stories**:
- As a user, I want to listen to the response in my language
- As a user, I want to adjust speech speed and volume
- As a user, I want to replay the response

**Acceptance Criteria**:
✓ Response auto-converts to speech
✓ Speech synthesis < 5 seconds per response
✓ User can pause/resume playback
✓ User can adjust speed (0.8x - 2x)
✓ User can adjust volume (0% - 100%)
✓ Supports natural pronunciation for medical terms
✓ Text fallback remains available if audio generation fails
✓ Works offline after download (future)

**Implementation**:
```typescript
// Sarvam AI (Text-to-Speech)
POST https://api.sarvam.ai/text-to-speech

Headers:
  api-subscription-key: [key]
  Content-Type: application/json

Body:
{
  "text": "आपके सिर दर्द के लिए...",
  "speaker": "meera",
  "model": "bulbul:v3",
  "speech_sample_rate": 16000,
  "enable_preprocessing": true
}

// Frontend: Play using Web Audio API
const audioContext = new (window.AudioContext || window.webkitAudioContext)();
const audio = new Audio(audioBlob);
audio.play();
```

---

### 3.3 Language-Specific Voices (Should Have) ⭐⭐

**Feature**: Different voice options for each language with natural accent.

**Voice Options**:
- **Hindi**: meera (default), generic male/female models
- **Tamil**: Sarvam Tamil speaker profiles
- **Bengali**: Sarvam Bengali speaker profiles

**Acceptance Criteria**:
✓ Users can select male/female voice
✓ Pronunciation of medical terms is correct
✓ Voice settings persist in user profile

---

## 4. HEALTH INFORMATION RETRIEVAL

### 4.1 Knowledge Base Search (Must Have) ⭐⭐⭐

**Feature**: System retrieves relevant health information based on user query.

**Health Topics Covered** (MVP):
- Common Illnesses: Fever, Cold, Cough, Headache, Diarrhea, Vomiting
- First Aid: Cuts, Burns, Sprains, Poisoning
- Maternal Health: Pregnancy symptoms, Breastfeeding, Postpartum care
- Child Health: Vaccination, Growth milestones
- Nutrition: Basic nutritional advice
- Hygiene: Hand washing, Sanitation

**Acceptance Criteria**:
✓ Knowledge base has 100+ health topics
✓ Search latency < 1 second
✓ Top-3 relevant results returned
✓ Results ranked by relevance

**Implementation**:
```
User Query: "मेरे 2 साल के बच्चे को दस्त हैं"

Knowledge Base Search:
1. "Diarrhea in Children" (relevance: 0.95)
2. "Dehydration Prevention" (relevance: 0.87)
3. "Oral Rehydration Therapy" (relevance: 0.82)

Prompt to LLM:
"Answer question about: {query}
Use this reference: {kb_results}
Be specific, safe, not a diagnosis.
Answer in: {language}"
```

---

### 4.2 Safety Validation (Must Have) ⭐⭐⭐

**Feature**: Ensure all responses are safe, medically sound, and appropriate.

**Safety Checks**:
✓ No diagnosis provided (say "consult doctor")
✓ No dangerous medical advice
✓ No pharmaceutical recommendations without disclaimers
✓ Appropriate escalation recommendations
✓ No hallucinated information

**Implementation**:
```python
# Content safety check
def validate_response(response_text: str, query: str) -> dict:
    checks = {
        "contains_diagnosis": detect_diagnosis(response_text),
        "contains_dangerous_advice": detect_dangerous_content(response_text),
        "escalation_needed": assess_escalation(query),
        "factual_accuracy": check_kb_alignment(response_text)
    }
    
    if any([checks["contains_diagnosis"], checks["contains_dangerous_advice"]]):
        response_text = sanitize_response(response_text)
    
    return {
        "is_safe": all([not checks["contains_diagnosis"], 
                       not checks["contains_dangerous_advice"]]),
        "escalation_recommended": checks["escalation_needed"]
    }
```

---

### 4.3 Context-Aware Responses (Should Have) ⭐⭐

**Feature**: Responses tailored to user context (age, region, literacy).

**Context Factors**:
- **Age Group**: Children, Adults, Elderly
- **Region**: Rural, Urban, Semi-urban
- **Literacy Level**: Basic, Intermediate, Advanced
- **Medical History**: Allergies, Chronic conditions (stored with permission)

**Example**:
```
Rural elderly user with low literacy asking about fever:

Response Style:
- Simple language (not medical jargon)
- Clear bullet points
- Local remedies mentioned
- When to see local doctor/ASHA
- Estimated timeline for recovery
```

---

## 5. LANGUAGE SUPPORT

### 5.1 Multi-Language Chat (Must Have) ⭐⭐⭐

**Feature**: Users choose language at start, entire conversation in that language.

**Supported Languages** (MVP):
1. **Hindi** (हिंदी) - Pilot focus
2. **Tamil** (தமிழ்) - Priority
3. **Bengali** (বাংলা) - Priority

**Acceptance Criteria**:
✓ Language selector at home screen
✓ Language persists during session
✓ All UI text translated (using i18n library)
✓ All responses in selected language
✓ Medical terminology accurate in each language
✓ Static prototype includes representative Hindi, Tamil, and Bengali UI strings before React build

**Implementation** (i18n):
```typescript
// React-i18next
import { useTranslation } from 'react-i18next';

export function ChatInterface() {
  const { t, i18n } = useTranslation();
  
  return (
    <div>
      <h1>{t('chat.title')}</h1>
      <p>{t('chat.welcome')}</p>
      
      <select onChange={(e) => i18n.changeLanguage(e.target.value)}>
        <option value="hi">हिंदी</option>
        <option value="ta">தமிழ்</option>
        <option value="bn">বাংলা</option>
      </select>
    </div>
  );
}
```

---

### 5.2 Language Detection (Should Have) ⭐⭐

**Feature**: System detects language if user doesn't manually select.

**Acceptance Criteria**:
✓ Auto-detects from voice input
✓ Auto-detects from text input (if code-switched, defaults to selected)
✓ Confidence > 85%

---

## 6. SESSION & USER MANAGEMENT

### 6.1 Session Management (Must Have) ⭐⭐⭐

**Feature**: Maintain conversation context across requests.

**Acceptance Criteria**:
✓ Session created on app open
✓ Session persists for 8 hours of inactivity
✓ Conversation history stored locally (browser cache) + server
✓ User can start new session anytime
✓ Session data encrypted
✓ Private-session mode is represented in wireframes before server-side storage is implemented

---

### 6.2 Conversation History (Should Have) ⭐⭐

**Feature**: Users can view past conversations (with privacy controls).

**Acceptance Criteria**:
✓ History available without login (optional)
✓ Can mark conversations as "private" (not stored)
✓ Can delete individual messages/sessions
✓ History searchable

---

## 7. EMERGENCY & ESCALATION

### 7.1 Emergency Escalation (Must Have) ⭐⭐⭐

**Feature**: One-click access to emergency services.

**User Stories**:
- As a user in emergency, I want to quickly reach help
- As a user, I want to call 112 without navigating menus

**Acceptance Criteria**:
✓ Red floating emergency button always visible
✓ Clicking shows:
  - Direct call to 112 (emergency)
  - Contact nearest hospital
  - Video consult (when available)
✓ Location-aware hospital list (if location permission granted)
✓ Location denied/unavailable state shows non-location emergency guidance
✓ Response time to button click < 1 second

---

### 7.2 Escalation Detection (Must Have) ⭐⭐⭐

**Feature**: Automatically detect urgent symptoms and recommend doctor visit.

**Urgent Symptoms** (Examples):
- Severe chest pain
- Difficulty breathing
- Loss of consciousness
- Severe bleeding
- Suicidal thoughts
- Sudden paralysis

**Acceptance Criteria**:
✓ System detects urgent symptoms
✓ Shows prominent "⚠️ See doctor immediately" alert
✓ Offers emergency call option
✓ Does NOT delay response (check happens after sending response)
✓ Static prototype includes at least one urgent-symptom conversation state

---

## 8. ANALYTICS & MONITORING

### 8.1 Usage Analytics (Should Have) ⭐⭐

**Feature**: Track key metrics for product improvement.

**Metrics to Track**:
- Daily Active Users (DAU)
- Most asked health topics
- Average session length
- Response satisfaction (thumbs up/down ratio)
- Common follow-up questions
- Language distribution
- Device breakdown (mobile vs web)

**Implementation**:
```python
# Log to Application Insights
def log_interaction(session_id, query, response, satisfaction):
    telemetry_client.track_event("query_answered", {
        "session_id": session_id,
        "language": language,
        "topic": extract_topic(query),
        "response_time_ms": response_time,
        "satisfaction": satisfaction  # 1, 0, -1 for like/neutral/dislike
    })
```

---

## 9. PHASE-WISE DELIVERY

### MVP Release (Month 1-2)

**Must Haves Implemented**:
- ✅ Text chat with LLM
- ✅ Voice input (speech-to-text)
- ✅ Voice output (text-to-speech)
- ✅ 3 languages (Hi, Ta, Bn)
- ✅ Safety validation
- ✅ Emergency escalation
- ✅ Session management
- ✅ Health KB (100+ topics)

**Testing Coverage**: 80%+ unit + integration tests

**Documentation**: API docs, deployment guide, user guide

**Deployment**: Azure Container Apps (Dev + Staging)

---

### Post-MVP Enhancements (Month 3+)

**Phase 2 Features**:
- Conversation history & login
- Hospital/clinic finder
- Medical records upload (secure)
- Appointment scheduling
- Healthcare provider dashboard
- Analytics dashboard
- Multi-regional deployment
- Offline-first capability

**Phase 3 Features**:
- Video consultation integration
- Prescription generation (via partner doctors)
- Medicine reminder system
- Wearable device integration
- Multilingual telemedicine
- Government health scheme integration

---

## 10. Success Metrics (MVP)

| Metric | Target | How to Measure |
|--------|--------|----------------|
| **Response Time** | < 2s (p99) | Application Insights |
| **Uptime** | 99.5% | Pingdom/Datadog |
| **Voice Accuracy** | ≥ 85% | Manual testing + user feedback |
| **Safety Compliance** | 100% safe responses | Human review + automated checks |
| **User Satisfaction** | ≥ 4/5 stars | In-app rating, thumbs up/down |
| **Concurrent Users** | 500+ | Load testing, metrics dashboard |
| **Response Quality** | ≥ 80% helpful | User feedback |
| **Escalation Detection** | ≥ 95% recall | Test coverage |

---

## 11. Implementation Roadmap

**Week 1-2**: Setup infrastructure, database, basic API  
**Week 3-4**: Chat interface + LLM integration  
**Week 5-6**: Voice I/O + Language support  
**Week 7-8**: Safety validation + Emergency flow  
**Week 9-10**: Testing + Bug fixes  
**Week 11-12**: Deployment + Documentation  

---

## Next Steps

1. Create backend endpoints for each feature
2. Build React components following wireframes
3. Integrate Sarvam AI Voice Services
4. Set up testing suite
5. Create E2E tests for critical flows
