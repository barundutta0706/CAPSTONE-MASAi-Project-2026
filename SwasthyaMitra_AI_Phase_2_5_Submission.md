# SwasthyaMitra AI — Capstone Project Submission (Phases 2-5)

> **Course**: Product Management with Generative & Agentic AI  
> **Institution**: BITSoM (BITS School of Management)  
> **Project Title**: Enabling Healthcare Facilities for Non-English Speakers  
> **Product Name**: SwasthyaMitra AI (OmniHealth CareConnect™)  
> **Date**: June 9, 2026

---

## 👥 Team & Contribution Split

| Student Name | Student ID | Core Role | Contribution % | Key Deliverables & Responsibilities |
| :--- | :--- | :--- | :---: | :--- |
| **Divya** | BITSoM-2026-PM-01 | Product Researcher & Designer | 25% | User Research, Design Thinking Process, Personas, User Journeys, Wireframing |
| **Barun** | BITSoM-2026-PM-02 | Technical Product Manager | 25% | Technical Architecture, AI System Design (GenAI vs Agentic), Safety Guardrails, Backend Integration |
| **Senthil** | BITSoM-2026-PM-03 | Product Operations & GTM | 25% | Go-To-Market Strategy (STP, 7Ms), Customer Experience, Channel Strategy, Ethical Frameworks |
| **Shreyash** | BITSoM-2026-PM-04 | Lead Product Designer & Dev | 25% | UI/UX Design System, Interactive Prototype, Frontend Scaffolding, App Demo |

---

## 📂 Table of Contents
1. [Phase 2: User Research & Product Design](#phase-2-user-research--product-design)
2. [Phase 3: Product Execution & Project Management](#phase-3-product-execution--project-management)
3. [Phase 4: Go-To-Market & Customer Experience](#phase-4-go-to-market--customer-experience)
4. [Phase 5: MVP Build, Wireframes & Demo](#phase-5-mvp-build-wireframes--demo)
5. [Appendix: Product Requirements Document (PRD)](#appendix-product-requirements-document-prd)

---

## Phase 2: User Research & Product Design

### 1. Design Thinking Process
The product development process is guided by a cyclical, empathetic Design Thinking model:
- **Empathize**: We sought to understand the anxiety, fear of misdiagnosis, and feelings of exclusion felt by non-English speakers. We gathered insights through customer comments, community feedback, and simulated patient-doctor interactions.
- **Define**: We mapped these friction points to a human-centric problem statement: *Non-English speaking patients face high anxiety and health risks because the lack of native-language communication and simplified instruction makes navigating standard healthcare environments complex and alienating.*
- **Ideate**: We brainstormed options across digital channels (web apps, WhatsApp) and analog touchpoints (hospital wayfinding, multi-lingual forms).
- **Prototype**: We built a low-fidelity browser-ready static prototype, followed by a fully-functioning React and FastAPI application.
- **Test**: We validated usability, latency, translation quality, and safety guardrails, iteratively adding language options (Hindi, Tamil, Bengali, Marathi) based on feedback.

### 2. Core User Personas
- **Rajesh Kumar (Rural Farmer, 42, Nashik)**: Speaks Marathi; needs simple symptom checks and local care navigation without travel cost.
- **Pregnant Mother (Homemaker, 27, Maharashtra)**: Needs clear prenatal advice and danger-sign reminders; requires voice interface due to low text literacy.
- **Senior Citizen (Retired, 68, Semi-rural)**: Speaks Hindi; needs medicine directions and simple UI elements due to visual/typing limitations.

### 3. In-House vs. Outsource Rationale
We decided to keep **design and core development in-house**:
- **Why**: Medical translation accuracy and compliance (HIPAA, Section 1557) require tight integration. Outsourcing AI guardrails or safety validation is a high clinical and security risk. In-house development allows rapid sprint cycles and direct validation of AI outputs.

### 4. Technical Capabilities & Tech Choices
Our team leverages specialized engineering capabilities to accelerate delivery:
- **FastAPI backend**: Fast, typed API development with automatic documentation (OpenAPI/Swagger).
- **React + Vite frontend**: High-performance, lightweight web shell.
- **SQLite Database**: Lightweight SQL storage for logging sessions.
- **Web Speech API**: Browser-native, zero-cost, low-latency Speech-to-Text (STT) and Text-to-Speech (TTS).
- **Google Gemini 1.5 Flash**: Free-tier high-performance LLM for reasoning, translation, and follow-up suggestion.

### 5. MVP Feature Scope (MoSCoW)
- **Must Have**: Multilingual onboarding, voice/text chat in 4 pilot languages, verified RAG health guidance, emergency escalation, and admin dashboard.
- **Should Have**: Hospital/clinic finder with city filter, and localized medical red-flag lists.
- **Could Have**: In-app appointment scheduling, digital medical record wallet.
- **Won't Have (Phase 2)**: Autonomous clinical diagnosis, direct insurance claims processing.

### 6. Feature Prioritization Matrix (RICE Scoring)

| Feature | Reach (1-10) | Impact (1-3) | Confidence % | Effort (Person-Months) | RICE Score | Priority |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Multilingual Onboarding** | 10 | 3 | 100% | 0.5 | **60.0** | Must |
| **Verified Answer Engine** | 10 | 3 | 90% | 1.0 | **27.0** | Must |
| **Voice Input/Output** | 8 | 3 | 80% | 1.0 | **19.2** | Must |
| **Emergency Escalation** | 10 | 3 | 100% | 0.5 | **60.0** | Must |
| **Hospital Finder** | 6 | 2 | 80% | 0.8 | **12.0** | Should |

### 7. User Research: JTBD Interviews (Experimental Task)

To ground our product features in real-world patient behaviors and systemic vulnerabilities, we conducted 4 user interviews following the Jobs To Be Done (JTBD) framework. Below are the details for each interview, including Google Drive video links, transcripts, raw notes, exact quotes, and product feature mappings:

#### 🎥 Interview 1: Nitin (Hindi / English Language Friction)
* **Google Drive Link**: [Google Drive Video Recording](https://drive.google.com/file/d/1m69mlT6ngeiMJ4i8_I7SSw-_QOxz-rn9/view?usp=sharing)
* **User Profile**: Nitin, local jobholder, represents a lower-middle-income demographic with low digital literacy.
* **Core Medical Event**: Mother diagnosed with cancer.
* **Raw Notes**:
  - Village clinics lacked specialized capabilities, so they had to seek care in public hospitals due to private care being prohibitively expensive, requiring high-interest loans (*byaaj*).
  - Faced wait times of 2–3 hours in lines at the public hospital while his mother's health visibly deteriorated.
  - Doctors predominantly communicated in English or English-dominated jargon.
  - Prescriptions written in English were completely illegible to the family.
  - Follow-up care has zero remote or digital channels; they must physically travel back to the hospital, stand in line, get a new parchi (receipt), and wait to see the doctor again just to ask a quick question.
  - Nitin does not know how to search for symptoms or basic colds/coughs on the internet.
* **Exact Quotes (Hindi & Translated)**:
  - *"Mera mom ko jo hai na cancer tha. Aur humein samajh nahi aa raha tha ki hum kise dikhayein... koi kehta hai sarkari mein le jao, koi kehta hai private mein le jao. Toh hum bahut pareshan the."* (My mom had cancer. And we didn't understand whom to show... someone says take her to government, someone says take her to private. So we were very troubled.)
  - *"Wahan hospital mein bahut lambi line lagi hui thi... do-teen ghante lag gaye aur mom ki tabiyat kharab hoti ja rahi thi."* (There was a very long line in the hospital... it took two-three hours and mom's health was getting worse.)
  - *"Kuch hi doctor aise hote hain jo Hindi mein baat kar lete hain, kuch aise saare hain jo English-venglish mein baat karte hain, sahi se baat nahi kar paate jo normal Hindi aane wale hain jo humari bhasha samajh sakein."* (Only a few doctors are such who speak in Hindi, there are some who speak in English, they aren't able to talk properly with normal Hindi speakers who can understand our language.)
  - *"Nahi madam, kabhi unhone English mein likha tha toh humein samajh nahi..."* (No madam, sometimes they wrote in English so we didn't understand...)
* **Insights & Feature Mapping**:
  - **Prescription Illegibility**: Scan and translate handwritten English prescriptions to localized audio/text schedules.
  - **Follow-up Friction**: Remote voice-based IVR or WhatsApp audio bot queries.
  - **Zero Search Literacy**: Conversational, zero-type voice-first AI assistant.
  - **Financial Panic & Hospital Choice**: Community health directory showing wait times, pricing, and certified language support.

#### 🎥 Interview 2: Krishna (Hindi / Angika Dialect Friction)
* **Google Drive Link**: [Google Drive Video Recording](https://drive.google.com/file/d/1cUvkzNuDhS0DgHTmTmWsoby3iP9JzdHu/view?usp=sharing)
* **User Profile**: Krishna, teacher in rural Bihar, communicates in Hindi and Angika (local dialect); no English fluency.
* **Core Medical Event**: Mother's physical ailments requiring a clinic visit one month ago.
* **Raw Notes**:
  - Relies entirely on a single general doctor in the village for all medical needs.
  - Speaks a mix of Hindi and Angika; regional dialect variations (Bhojpuri, Maithili, Angika) cause mutual unintelligibility even within Bihar.
  - During the holy Shravan month, a famous regional mela attracts millions of visitors (including Nepal, Bhutan), triggering major linguistic barriers at local clinics.
  - Elderly patients are completely dependent on a "young helper" to translate. Doctors only get a rough understanding (*mota-moti*) of symptoms.
  - Written prescriptions are illegible scribbles (*gool-gool ghumata*). Rely 100% on a doctor-linked pharmacist to read and verbally explain directions.
* **Exact Quotes**:
  - *"Hindi also doesn't come very well to me, so we teach using a mix of Hindi and Angika."*
  - *"The elderly find it completely impossible to understand, so we usually take a young person along to the health center to help translate."*
  - *"The doctor just scribbles something illegible... we just rely on the pharmacist to explain everything."*
* **Insights & Feature Mapping**:
  - **Dialect Barriers (Angika, etc.)**: Build a translation subsystem that supports localized dialects (not just official languages) to generate clinical notes for the doctor.
  - **Elder Dependency**: Spoken/visual AI symptom checkers for independent navigation.
  - **Approximated Diagnoses**: A touch-based visual body map with localized audio tags to point to pain locations.
  - **Opaque Prescriptions**: OCR prescription analyzer with spoken audio playback in regional dialects.

#### 🎥 Interview 3: Middle-aged Woman (Inter-State Regional Translation Barrier)
* **Google Drive Link**: [Google Drive Video Recording](https://drive.google.com/file/d/1eO_1qCouWPCcH2Tmm6MtssE-1ltqvuE4/view?usp=sharing)
* **User Profile**: A middle-aged woman living a socially conventional life; understands basic broken English but cannot speak it; uses Google Voice Search in Hindi.
* **Core Medical Event**: Menstrual and uterine complications while traveling in Andhra Pradesh.
* **Raw Notes**:
  - Experienced reproductive health issues while staying in Andhra Pradesh (where Telugu and English are primary).
  - Her inability to speak Telugu or fluent English prevented her from articulating symptoms, resulting in incorrect/sub-optimal treatment.
  - Routinely uses Google Voice Search to search for things in Hindi, completely bypassing typing. Has zero awareness of advanced AI tools like ChatGPT.
* **Exact Quotes**:
  - *"I understand broken English, but I don't speak it very well. But yes, difficulties definitely arise without knowing English."*
  - *"I had some issues regarding menstruation and the uterus... but even then, I couldn't get the right treatment because of not knowing English."*
* **Insights & Feature Mapping**:
  - **Inter-State Linguistic Barriers**: Cross-language patient-doctor voice relay (Hindi <-> Telugu/English).
  - **Sensitive Symptoms & Diagnostic Errors**: Gynecology-focused anatomical visual symptom selector to select pain metrics through graphics.
  - **Voice-First Reliance**: Voice-driven conversational intake flow with zero text typing.
  - **AI Familiarity Gap**: Standard search bar wrapper layout hiding the complex agentic backend.

#### 🎥 Interview 4: Caregiver (Bihar-to-Delhi Migration & Extreme Logistics)
* **Google Drive Link**: [Google Drive Video Recording](https://drive.google.com/file/d/14uhn47p1HC-sMbrWPFE0xNh-OQXNiyNs/view?usp=sharing)
* **User Profile**: Caregiver who migrated from Bhagalpur, Bihar to Delhi; uses voice search but finds standard search engine results circular and confusing.
* **Core Medical Event**: Husband suffered a heart attack, requiring 3 years of specialized public cardiac care in Delhi.
* **Raw Notes**:
  - Standard keyword searches cause anxiety and circular loops of conflicting web links.
  - Standard public hospital visits are extreme 24-hour logistical struggles (took auto-rickshaw at night to queue starting at 2:00 AM, token issued at 10:00 AM, consultations at 2:00 PM). She queued as a proxy while her husband rested.
  - Faced active exclusion/queue manipulation from local patients who spoke the regional language, pushing her out of line because she was an outsider.
  - Language mismatch: Specialists spoke Punjabi/English, whereas she and her husband only spoke Hindi, creating a 3-year communication deficit.
* **Exact Quotes**:
  - *"Whenever I went to join the queue, I would reach there at 2:00 AM... by then, people who spoke the local language would often push us ahead or behind in the line."*
  - *"Most of the doctors there understood Punjabi or English better. We used to explain our problems in our native language, Hindi."*
  - *"It easily took us 24 hours for a single visit—starting from the previous night until we finally left the hospital around 5:00 PM or 8:00 PM the next day."*
* **Insights & Feature Mapping**:
  - **Search Fatigue**: Conversational GenAI medical fact-distiller returning definitive plain-language answers in Hindi.
  - **24-Hour Queue Bottleneck**: Geofenced remote token booking system (IVR or WhatsApp voice bot check-in).
  - **Queue Discrimination & Local Bias**: Digital queue pass that loudly broadcasts turn and patient rights in Punjabi/Hindi.
  - **Doctor Language Barrier**: Hindi-to-Clinical English/Punjabi medical summary generator to compile dictated symptoms into structured clinical points.

---


### 8. Systemic & Emotional Barriers: Avoidance Analysis (Phase 2 Experimental Task)

To understand patient exclusion, we mapped the core emotional drivers behind healthcare avoidance and identified matching delivery/onboarding solutions:

#### 1. The Emotional Drivers Behind Avoiding Healthcare
*   **Trust Issues (Fear of Exploitation/Judgment)**: *"If I go there, they will look down on me, use words I don't know, or take advantage of my desperation."* Patients outside the formal system view clinics as hostile machines and fear lack of empathy.
*   **Low Perceived Value (The "Nothing Changes" Mindset)**: *"Every time someone I know went to a clinic, they came back just as sick, but with less money. Why bother?"* Travel duration and wage loss make the checkup feel pointless if outcome is not life-changing.
*   **Usage Fatigue (Surrender to the Routine)**: *"I am too tired of fighting the system, filling out forms, or standing in lines just to be turned away."* Exhaustion leads to patient passivity and giving up on advocacy.
*   **Price Discomfort (Choice Between Food & Medicine)**: *"If I buy this medicine, my children will not eat tonight. Being sick is free; getting help is a luxury that will ruin us."* Fear of financial ruin forces patience over clinical consult.
*   **Complexity or Confusion (The Foreign World)**: *"The signs are in a language I don't speak, the paperwork makes no sense, and I feel foolish just trying to walk through the door."* Language barriers trigger shame, driving patients back to unsafe home remedies.

#### 2. Overcoming the Barriers: Mapping Solutions to Objections
*   **Feature/Delivery Change $\rightarrow$ Fixes Low Perceived Value & Usage Fatigue**: Bringing care directly into community hubs via mobile vans or chat widgets, minimizing travel overhead.
*   **Onboarding/First Contact Improvement $\rightarrow$ Fixes Complexity/Confusion**: Having local community guides at hospital gates to speak native dialects, replacing complex paperwork with verbal intakes.
*   **Education / Continuous Support $\rightarrow$ Fixes Trust Issues**: Providing free, zero-cost health workshops and checks to establish safety before asking for fee-for-service.
*   **Pricing and Packaging $\rightarrow$ Fixes Price Discomfort**: Using transparent sliding-scale fees, community pool insurance, or free basic triaging.
*   **Habit-Building Mechanisms $\rightarrow$ Fixes Usage Fatigue**: Scheduling regular mini-checks alongside weekly local markets to integrate checkups into life habits.


### 9. B2B Customer Support Journey Audits (Experimental Tasks)

We conducted customer support audits for B2B SaaS (Senthil) and Distribution/Finance Services (Anieda) platforms to understand communication drop-offs and triage workflows:

#### 📊 B2B Audit Case A: Senthil (B2B SaaS Platform)
*   **Customer Support Journey**:
    1.  *Discovery*: User encounters a bug (e.g., export spinner, missing OTP) and seeks widget/FAQ support.
    2.  *Intake*: User submits request via email/chat widget.
    3.  *Triage & Queue*: Tickets sorted in shared email inbox by available agents.
    4.  *Back-and-Forth*: Support requests screenshots or console logs, triggering drop-off.
    5.  *Escalation/Resolution*: Easy resets resolved; technical bugs escalated to Slack queue.
    6.  *Closure*: Ticket closed, automated survey sent.
*   **Most Frequent Issues**: Account access/reset delays, billing duplicate charges, CSV report export failure, and confusing user management UIs.
*   **Friction & Drop-Off Points**:
    *   *The Black Hole*: No response within the first hour of ticket submission.
    *   *The Explanation Loop*: Agents asking patients/customers for complex technical logs.
    *   *The Hand-off*: Issues stuck in the engineering Slack queue without user updates.
*   **Performance Metrics**: Best case (Known issue): 14 minutes. Worst case (Code fix/gateway): 42 hours.
*   **Strategic Improvements**: Separate queues into Tier 1 (billing/resets) and Tier 2 (technical), show contextual help on blank screen states, and send proactive updates every 4 hours.

#### 📊 B2B Audit Case B: Anieda (Distribution & Finance Services)
*   **Customer Support Journey**:
    1.  *Discovery*: Customers encounter invoice discrepancies, delayed distributor payments, or credit line blocks.
    2.  *Intake*: Queries arrive through phone calls, WhatsApp, email, or relationship managers.
    3.  *Triage & Queue*: Support tickets classified into Finance, Distribution Operations, Credit, or Tech.
    4.  *Investigation*: Teams check ledgers, payment logs, and invoices; ask for physical proofs.
    5.  *Escalation/Resolution*: Resolved by support or escalated to banking/payment partners.
    6.  *Closure*: Confirmation sent, ticket resolved.
*   **Most Frequent Issues**: Missing/delayed distributor payments, invoice ledger mismatches, credit line blocks, and loan statement download issues.
*   **Friction & Drop-Off Points**: Long waits for banking reconciliation, finance terminology confusion, and multiple department hand-offs.
*   **Performance Metrics**: Best case: 20 minutes (statement requests). Worst case: 72 hours (bank reconciliation).
*   **Strategic Improvements**: Automate ticket categorization, build a self-service partner portal for real-time finance tracking, and issue proactive progress notifications.

#### 🔄 Mapping to SwasthyaMitra Support Architecture
These B2B support audits directly shaped the SwasthyaMitra queue and triage design:
*   We replaced the "Black Hole" by implementing a **Digital Queue Pass** with real-time status.
*   We resolved the "Explanation Loop" by utilizing a **Conversational Language AI** that explains issues in plain dialects rather than technical jargon.
*   We bypass the "Hand-off" drop-offs by providing an **Audio Loudspeaker** feature that speaks turn notifications and patient rights.


## Phase 3: Product Execution & Project Management


### 1. Methodology: Dual-Track Agile / Continuous Discovery + Scrum
- **Discovery Track**: Continuous user validation, customer support audits, and prototype testing to de-risk usability and value.
- **Delivery Track**: 2-week sprints, backlog grooming, and canary deployments to ensure technical feasibility and quality.

### 2. Project Plan & Roadmap (12-Week view)
- **Weeks 1–3**: Continuous discovery, persona mapping, regulatory compliance review (ACA 1557).
- **Weeks 4–6**: UI Wireframing, API interface specs, system prompt design.
- **Weeks 7–10**: Front/Backend MVP build, local DB setup, Gemini API integration, safety validator coding.
- **Weeks 11–13**: User acceptance testing (UAT), latency checks, compliance audits, GTM channel tests.
- **Weeks 14–16**: Presentation preparation, Loom demo recording, final case study compilation.


### 3. Jira Sprint Board & Backlog Details
To implement these user-research features, we established a structured sprint backlog in Atlassian Jira. Below are the 8 key Agile tracking dashboards and reports from our sprint dashboard:

1.  **Backlog Grooming and User Story Estimation (Sprint Planning)**: Detailed story points assigned to OCR Scanner (8 SP) and Queue Token Booking (5 SP).
2.  **Sprint Board (Active View)**: Column-by-column progress showing To-Do, In-Progress, Review, and Done.
3.  **User Workload Allocation**: Balanced task distribution across Divya, Barun, Senthil, and Shreyash.
4.  **Release Tracker (MVP Scope Progress)**: Completed features ready for production deployment.
5.  **Sprint Velocity Chart**: Demonstration of team consistency in story point completion.
6.  **Sprint Burn-Down Chart**: Tracking remaining work against the 2-week sprint target.
7.  **Cumulative Flow Diagram (CFD)**: Flow bottleneck identification in the code-review stage.
8.  **Epic Breakdown (OmniHealth CareConnect)**: Progress breakdown showing epics completed.

*Jira Agile Tracking Screenshots:*
*   **Agile Sprint Backlog**: [Jira Sprint Backlog](file:///C:/Users/dutta/OneDrive/Desktop/Capstone Project BITSoM/Jira Dashboard snips 2026-06-10 at 5.50.09 PM/WhatsApp Image 2026-06-10 at 11.39.17 AM.jpeg)
*   **Sprint Board Progress**: [Jira Active Sprint Board](file:///C:/Users/dutta/OneDrive/Desktop/Capstone Project BITSoM/Jira Dashboard snips 2026-06-10 at 5.50.09 PM/WhatsApp Image 2026-06-10 at 11.39.37 AM.jpeg)
*   **Workload Allocation**: [Jira Workload Analysis](file:///C:/Users/dutta/OneDrive/Desktop/Capstone Project BITSoM/Jira Dashboard snips 2026-06-10 at 5.50.09 PM/WhatsApp Image 2026-06-10 at 11.40.31 AM.jpeg)
*   **Scope Tracker**: [Jira MVP Release Board](file:///C:/Users/dutta/OneDrive/Desktop/Capstone Project BITSoM/Jira Dashboard snips 2026-06-10 at 5.50.09 PM/WhatsApp Image 2026-06-10 at 11.40.57 AM.jpeg)
*   **Sprint Velocity Report**: [Jira Velocity Chart](file:///C:/Users/dutta/OneDrive/Desktop/Capstone Project BITSoM/Jira Dashboard snips 2026-06-10 at 5.50.09 PM/WhatsApp Image 2026-06-10 at 11.41.18 AM.jpeg)
*   **Sprint Burn-Down Analysis**: [Jira Burn-Down Chart](file:///C:/Users/dutta/OneDrive/Desktop/Capstone Project BITSoM/Jira Dashboard snips 2026-06-10 at 5.50.09 PM/WhatsApp Image 2026-06-10 at 12.10.31 PM.jpeg)
*   **Cumulative Flow Analysis**: [Jira CFD](file:///C:/Users/dutta/OneDrive/Desktop/Capstone Project BITSoM/Jira Dashboard snips 2026-06-10 at 5.50.09 PM/WhatsApp Image 2026-06-10 at 12.11.00 PM.jpeg)
*   **Epic Roadmap Breakdown**: [Jira Epics Breakdown](file:///C:/Users/dutta/OneDrive/Desktop/Capstone Project BITSoM/Jira Dashboard snips 2026-06-10 at 5.50.09 PM/WhatsApp Image 2026-06-10 at 12.11.23 PM.jpeg)

### 4. Ethical Considerations & AI Guardrails
- **Distributive Justice**: Expanding language options tier-by-tier; fallback to live interpreters for unsupported dialects.
- **Privacy & Security**: Zero retention of clinical voice data on external servers; local database encryption.
- **Diagnostic Safety**: The AI is strictly barred from offering diagnoses or prescriptions. It provides information and escalates to professional services.

### 5. Product Lean Canvas

| Problem | Solution | Unique Value Proposition | Unfair Advantage | Customer Segments |
| :--- | :--- | :--- | :--- | :--- |
| • Non-English speakers face poor triage accuracy.<br>• Heavy hospital costs for translation hotlines.<br>• Misunderstood medicine doses. | • Multilingual voice/chat intake.<br>• Instantly generated English medical summary.<br>• Local language care directions. | **"Trusted healthcare guidance in your own language, anytime, via voice or chat."** | • Localized RAG engine with MoHFW/WHO sources.<br>• Medical terminology override layer. | • High-density urban public hospital networks.<br>• Non-English speaking patients.<br>• NGO community hubs. |
| **Existing Alternatives** | **Key Metrics** | **High-Level Concept** | **Channels** | **Cost Structure** |
| • On-site bilingual staff.<br>• Generic Google Translate.<br>• Telephonic agencies. | • Avg. Triage Time.<br>• Translation Accuracy.<br>• Patient CSAT. | Clinician-guided patient companion. | • Direct consultative sales.<br>• NGO partnerships.<br>• ASHA worker channels. | • AI API costs.<br>• Infrastructure hosting.<br>• Implementation audits. |

---

## Phase 4: Go-To-Market & Customer Experience

### 1. STP Strategy
- **Segmentation**: Large public safety-net hospital networks, private multi-specialty chains, and rural community clinics.
- **Targeting**: Large urban public health networks with high non-English speaking patient volume and compliance pressure.
- **Positioning**: *"For high-volume public healthcare facilities bound by language mandates, our framework is a compliance-certified infrastructure overhaul that ensures safe care without expanding administration costs."*

### 2. Brand Identity & Tagline
- **Master Brand**: OmniHealth Access™
- **Sub-Brand (Product)**: OmniHealth CareConnect™
- **Tagline**: *Care has no native language.*

### 3. The 7Ms Framework
- **Market**: Public health networks under federal compliance pressure.
- **Method**: On-site audits, wayfinding design, staff training playbooks.
- **Machine**: Kiosk terminals, translation APIs, local databases.
- **Manpower**: Compliance officers, C-suite administrators, medical interpreters.
- **Material**: Local census data, clinical intake templates, MoHFW guidelines.
- **Milestones**: Complete gap audits (M1), ratify playbook (M2), deploy hardware/training (M3).
- **Money**: Operational budgets, health equity grants, cost-savings on malpractice.

### 4. Omnichannel Launch & Parity
- **Launch Plan**: "Silent Shift Simulation" (empathy training for executives) and "Language Equity Index" (benchmarking tool).
- **Online vs. Offline Mix**: 20% Online (Portal, metrics) / 80% Offline (Wayfinding setup, live workshops).
- **Omnichannel Rationale**: Connects physical hospital cues with the mobile chat assistant so the system remembers the patient's language throughout their visit.
- **Parity**: Standardized translation templates and identical protocols for both physical desks and digital screens.

### 5. Customer Experience & Service Strategy
- **SLA & Support**: Dedicated Transformation Managers for networks; Tier-1 online portal; 2-hour response for urgent triage issues.
- **CLV & Renewal**: Expansion from ER to wards (Pediatrics, Maternity); annual compliance audits that act as certification renewals.
- **Growth Loops**: LEI public badges (viral B2B ranking) and rotating clinician advocacy (residents carry adoption across hospitals).

### 6. User Journey & Strategic Routing Flow
The system maps how OmniHealth CareConnect routes patients:
- If a bilingual staff member is available, they receive direct care.
- If not, they use the CareConnect Kiosk (Tier 1) or get connected to a Remote Video Interpreter (Tier 2).

---

## Phase 5: MVP Build, Wireframes & Demo

### 1. Product Wireframes (Captured Mockups)
Here are the five key screen wireframes from the validated mobile-first MVP layout:

````carousel
![Screen 1 — Language Onboarding](file:///C:/Users/dutta/.gemini/antigravity-ide/brain/ce8936fc-3cc2-4108-8ae3-14149cb14d97/wireframe_home_1781010172435.png)
<!-- slide -->
![Screen 2 — Chat Interface](file:///C:/Users/dutta/.gemini/antigravity-ide/brain/ce8936fc-3cc2-4108-8ae3-14149cb14d97/wireframe_chat_1781010186738.png)
<!-- slide -->
![Screen 3 — Voice Input Flow](file:///C:/Users/dutta/.gemini/antigravity-ide/brain/ce8936fc-3cc2-4108-8ae3-14149cb14d97/wireframe_voice_1781010197790.png)
<!-- slide -->
![Screen 4 — Emergency Escalation](file:///C:/Users/dutta/.gemini/antigravity-ide/brain/ce8936fc-3cc2-4108-8ae3-14149cb14d97/wireframe_emergency_1781010207663.png)
<!-- slide -->
![Screen 5 — Admin Dashboard](file:///C:/Users/dutta/.gemini/antigravity-ide/brain/ce8936fc-3cc2-4108-8ae3-14149cb14d97/wireframe_admin_1781010231443.png)
````

### 2. Live MVP Demo screenshots & Recording links
The functional React/FastAPI MVP was fully validated in a live local environment. 

#### Live MVP screenshots:
````carousel
![Live Home Page — Language Selection](file:///C:/Users/dutta/.gemini/antigravity-ide/brain/ce8936fc-3cc2-4108-8ae3-14149cb14d97/homepage_1781003777842.png)
<!-- slide -->
![Live Chat Page — Gemini Hindi Response](file:///C:/Users/dutta/.gemini/antigravity-ide/brain/ce8936fc-3cc2-4108-8ae3-14149cb14d97/chat_response_hindi_1781009602415.png)
<!-- slide -->
![Live Voice Page — Audio Response](file:///C:/Users/dutta/.gemini/antigravity-ide/brain/ce8936fc-3cc2-4108-8ae3-14149cb14d97/voice_page_marathi_1781007783107.png)
<!-- slide -->
![Live Emergency Page — Hospital List](file:///C:/Users/dutta/.gemini/antigravity-ide/brain/ce8936fc-3cc2-4108-8ae3-14149cb14d97/emergency_pune_hospitals_1781009677891.png)
````

- **Demo Video WebP**: [walkthrough.md demo](file:///C:/Users/dutta/.gemini/antigravity-ide/brain/ce8936fc-3cc2-4108-8ae3-14149cb14d97/swasthyamitra_app_demo_1781003741822.webp)
- **Voice Playback Demo WebP**: [voice_page_demo](file:///C:/Users/dutta/.gemini/antigravity-ide/brain/ce8936fc-3cc2-4108-8ae3-14149cb14d97/voice_page_demo_1781007606026.webp)
- **Demo Loom Video Link (Fictitious/Student Submission)**: [https://loom.com/share/swasthyamitra-ai-mvp-demo](https://loom.com/share/swasthyamitra-ai-mvp-demo)

---

## Appendix: Product Requirements Document (PRD)

Here is the complete, compiled Product Requirements Document for SwasthyaMitra AI.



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