# SwasthyaMitra AI — Capstone Project 2026

A multilingual AI-powered **voice and chat healthcare assistant** that helps underserved and non-English-speaking communities access reliable, trusted health information in their own language.

---

## Vision

**Enable every user to get understandable, trusted healthcare guidance in their own language anytime through voice or chat.**

---

## Problem Statement

Many users in underserved communities struggle to access trustworthy health information because healthcare experiences are often:
- English-first and text-heavy
- Filled with medical jargon
- Dependent on digital literacy
- Difficult to navigate

Language barriers, low health literacy, low digital literacy, and difficulty identifying reliable guidance lead to delayed or unsafe health decisions.

---

## Solution

SwasthyaMitra AI provides:
- **Voice-first interaction** — easy for low-literacy and elderly users
- **Multilingual support** — Hindi, Tamil, Bengali (extensible to Marathi, Kannada, Telugu)
- **Plain-language responses** — simplified health guidance for all literacy levels
- **Source-grounded answers** — verified health information, not guesses
- **Safe escalation** — emergency red-flag detection and professional care routing
- **No diagnosis claims** — clearly routes to clinicians when needed

---

## Key Features (MVP)

### Core Features
- ✅ **Language selection** at onboarding
- ✅ **Text chat** interface
- ✅ **Voice input** (speech-to-text)
- ✅ **Voice output** with replay (text-to-speech)
- ✅ **Verified health information retrieval** and answer generation
- ✅ **Emergency red-flag detection** and escalation guidance
- ✅ **Multi-turn conversations** with context awareness
- ✅ **Admin analytics dashboard** (anonymized by language, location, topic)

### Secondary Features
- 🔄 Hospital/clinic finder (location-based care navigation)
- 🔄 Vaccination and medication reminders
- 🔄 Partner clinic/NGO dashboard

### Future Features
- 🚀 Telemedicine integration
- 🚀 Health record storage (encrypted)
- 🚀 Appointment scheduling

---

## Target Users

### Primary Users
- **Rural families** — limited healthcare access, prefer voice
- **Elderly users** — low digital literacy, prefer voice and simpler UX
- **Low-literacy users** — benefit from plain language and voice
- **Women in remote areas** — need accessible maternal/child health info
- **Regional-language-first communities** — Hindi, Tamil, Bengali speakers

### Secondary Users (Partners)
- NGOs and community health organizations
- Clinics and healthcare providers
- Government health agencies
- Insurance companies and CSR programs
- ASHA workers (Accredited Social Health Activists)

---

## Pilot Language Strategy

| Phase | Languages | Status |
|-------|-----------|--------|
| **Phase 1** | Hindi | Primary anchor |
| **Phase 2** | Tamil, Bengali | Priority after Hindi |
| **Phase 3+** | Marathi, Kannada, Telugu | Extensible architecture |

---

## Non-Goals (Important)

- ❌ Providing definitive diagnosis
- ❌ Replacing clinicians or emergency services
- ❌ Acting as a full electronic health record in MVP
- ❌ Managing high-risk medical decisions without human oversight

---

## Project Structure

```
SwasthyaMitra AI
├── 0_Guidelines_and_Resources/          # Capstone guidelines & reference materials
├── 1_Problem_Discovery_and_Product_Strategy/  # Market research & problem signals
├── 2_User_Research_and_Product_Design/  # Personas, user stories, research
├── 3_Product_Execution_and_Operations/  # Ethics, safety, phase planning
├── 4_Go_to_Market_and_Customer_Experience/  # GTM strategy, onboarding, pitch
├── 5_MVP_Build_and_Demo/               # MVP PRD, demo script, slide deck
└── SwasthyaMitra AI — Product Requirements Document.md  # Master PRD
```

---

## Documentation

- **[Product Requirements Document](./SwasthyaMitra%20AI%20—%20Product%20Requirements%20Document.md)** — Complete product specification
- **[MVP PRD](./5_MVP_Build_and_Demo/SwasthyaMitra_MVP_PRD.md)** — MVP scope and functional requirements
- **[Go-To-Market Strategy](./4_Go_to_Market_and_Customer_Experience/SwasthyaMitra_GTM_Strategy.md)** — Market positioning and launch channels
- **[User Personas](./2_User_Research_and_Product_Design/swasthya_mitra_personas.txt)** — Research-backed user profiles
- **[User Stories](./2_User_Research_and_Product_Design/user_stories_swasthya_mitra.txt)** — Feature requirements from user perspective
- **[Ethics & Safety](./3_Product_Execution_and_Operations/Ethics_and_Safety_Documentation.md)** — Ethical guidelines and safety protocols
- **[Phase 3 Project Plan](./3_Product_Execution_and_Operations/Phase3_Project_Plan.md)** — Detailed execution plan

---

## Technical Approach (Planned)

- **AI Model**: LLM-based health guidance with source verification
- **Speech**: ASR/TTS for multilingual voice support (Hindi, Tamil, Bengali priority)
- **Architecture**: Cloud-based, low-latency (<5 seconds response time)
- **Security**: Encryption in transit & at rest, audit logs
- **Scale**: Support low-bandwidth environments (rural connectivity)
- **Distribution**: WhatsApp, mobile web, NGO partnerships

---

## Key Non-Functional Requirements

- Response latency: < 5 seconds for common queries
- Low-bandwidth support for rural connectivity
- ASR/TTS quality acceptable for pilot languages
- End-to-end encryption for user data
- Comprehensive audit logs for escalations
- Role-based access for partner dashboards

---

## Success Metrics (MVP)

- Monthly Active Health Conversations (MAHCs)
- Voice interaction completion rate
- Safe answer rate (no harmful guidance)
- User retention rate
- Red-flag escalation accuracy
- User satisfaction score
- Partner activation rate

---

## Initial Go-To-Market Channels

1. **WhatsApp** — familiar, accessible, high penetration
2. **Mobile web** — lightweight access
3. **NGO partnerships** — community distribution
4. **ASHA worker onboarding** — trusted community health workers
5. **Community health centers** — clinic-integrated pilot

---

## How to Use This Repository

### For Product/Design
- Start with **[PRD](./SwasthyaMitra%20AI%20—%20Product%20Requirements%20Document.md)** for complete context
- Review **[User Research](./2_User_Research_and_Product_Design/)** for personas and stories
- Check **[GTM Strategy](./4_Go_to_Market_and_Customer_Experience/)** for positioning

### For Development
- Reference **[MVP PRD](./5_MVP_Build_and_Demo/SwasthyaMitra_MVP_PRD.md)** for technical specs
- Review **[Ethics & Safety](./3_Product_Execution_and_Operations/Ethics_and_Safety_Documentation.md)** before coding
- Follow **[Phase 3 Plan](./3_Product_Execution_and_Operations/Phase3_Project_Plan.md)** for execution roadmap

### For Stakeholders
- Review **[MVP Demo Script](./5_MVP_Build_and_Demo/MVP_Demo_Script.md)** for demo guidance
- Check **[Slide Deck Outline](./5_MVP_Build_and_Demo/swasthyamitra_slide_deck_outline.md)** for presentation structure

---

## Team & Contributors

This is a **MASAi School Capstone Project** — a comprehensive product development exercise combining research, design, and strategy.

---

## License

[To be determined by the team]

---

## Contact & Questions

For questions about this project, please refer to the project documentation or contact the Capstone Project team at MASAi School.

---

**Last Updated:** June 2026
