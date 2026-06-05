# SwasthyaMitra AI — UI Wireframes & Design

## 1. Welcome/Home Screen

```
┌─────────────────────────────────────┐
│  🏥 SwasthyaMitra AI                │ (Header)
│─────────────────────────────────────│
│                                     │
│   Welcome Screen                    │
│   ═════════════════════════════     │
│                                     │
│     [Language Selector ▼]           │ (Select: Hindi, Tamil, Bengali)
│                                     │
│    👋 नमस्ते / வணக்கம் / হ্যালো     │
│                                     │
│   Your AI Health Assistant          │
│   Available 24/7 in your language   │
│                                     │
│         [ Start Chat ]              │ (Primary CTA)
│         [ Use Voice ]               │ (Secondary CTA)
│                                     │
│    ─────────────────────────────   │
│    Privacy: Your health data is    │
│    encrypted & not shared          │
│                                     │
└─────────────────────────────────────┘
```

### Components:
- **Language Selector**: Dropdown showing 3 pilot languages (icons + text)
- **Greeting**: Dynamic greeting in selected language
- **CTA Buttons**: Large, accessible buttons for text/voice
- **Privacy Notice**: Build trust with users

---

## 2. Chat Interface

```
┌─────────────────────────────────────────────────────┐
│ 🏥 SwasthyaMitra  [Settings ⚙️]  [Language: हिंदी ▼] │ (Header)
├─────────────────────────────────────────────────────┤
│                                                       │
│  Today, 2:30 PM                                     │ (Date divider)
│                                                       │
│  ┌─────────────────────────────────────────────┐   │
│  │ मुझे पिछले 3 दिन से बुखार है              │   │ (User message - right)
│  │ क्या यह गंभीर है?                         │   │
│  └─────────────────────────────────────────────┘   │
│                                                       │
│  ┌─────────────────────────────────────────────┐   │
│  │ 🏥 बुखार के बारे में कुछ जानकारी:      │   │ (Bot response - left)
│  │                                             │   │
│  │ सामान्य कारण:                           │   │
│  │ • वायरल संक्रमण (कॉमन कोल्ड/फ्लू)     │   │
│  │ • जीवाणु संक्रमण                        │   │
│  │ • दांतों में संक्रमण                     │   │
│  │                                             │   │
│  │ घर पर देखभाल:                           │   │
│  │ • तरल पदार्थ पिएं                       │   │
│  │ • पेरासिटामॉल ले सकते हैं              │   │
│  │                                             │   │
│  │ ⚠️ डॉक्टर से मिलें अगर:                │   │
│  │ • बुखार 3 दिन से ज्यादा रहे           │   │
│  │ • 104°F (40°C) से ऊपर हो                │   │
│  │ • साथ में अन्य गंभीर लक्षण हों          │   │
│  │                                             │   │
│  │ क्या यह आपकी मदद कर सकी? [👍] [👎]   │   │
│  └─────────────────────────────────────────────┘   │
│                                                       │
│  [Suggested Follow-ups]:                           │
│  • बुखार कम करने के घरेलू तरीके                    │
│  • कब डॉक्टर के पास जाएं                        │
│                                                       │
│─────────────────────────────────────────────────────│
│ Type your question... [Attach Image] [🎤 Voice]  │ (Input area)
│ [ Send ➜ ]                                          │
│                                                       │
│ [ Emergency Alert - Call 112 ]                      │ (Floating button - red)
│                                                       │
└─────────────────────────────────────────────────────┘
```

### Key Elements:
- **Message Bubbles**: Different styling for user (right) vs. bot (left)
- **Formatted Responses**: Bullet points, headers, warnings for readability
- **Feedback Buttons**: Thumbs up/down for response quality
- **Suggested Follow-ups**: Quick replies for common next questions
- **Voice Input**: Prominent microphone button
- **Emergency Alert**: Red floating action button for escalation
- **Language Display**: Shows current active language

---

## 3. Voice Interface

```
┌─────────────────────────────────────────────────────┐
│  🏥 SwasthyaMitra  [Language: தமிழ் ▼]  [⏪ Back]   │
├─────────────────────────────────────────────────────┤
│                                                       │
│           🎤 Voice Chat Mode                         │
│           ═════════════════════                       │
│                                                       │
│                                                       │
│              ┌─────────────┐                         │
│              │    ⏺️ REC   │  (Pulsing red circle)   │
│              │  Recording  │                         │
│              └─────────────┘                         │
│                                                       │
│        🔊 Listening... Say your question             │
│                                                       │
│        Recording: 0:23 seconds                       │
│                                                       │
│     [ Stop Recording 🟥 ]  [ Cancel ]               │
│                                                       │
│  ────────────────────────────────────────────        │
│                                                       │
│  Previous Response (Playing):                       │
│  ┌──────────────────────────────────────┐           │
│  │ 🔊 आपके बुखार की देखभाल...        │           │
│  │                                      │           │
│  │  ▶️ ──●───────────────  1:23 / 2:45 │  (Audio)   │
│  │      [Rewind 10s]  [Pause]  [FF 10s]│           │
│  │                                      │           │
│  │ [ 🗣️ Speak Again ]  [ 👁️ Read Text]│           │
│  └──────────────────────────────────────┘           │
│                                                       │
│  [ Emergency Alert ]                                │
│                                                       │
└─────────────────────────────────────────────────────┘
```

### Voice Features:
- **Visual Recording Indicator**: Pulsing animation + timer
- **Audio Playback**: Scrubber bar with rewind/fast-forward
- **Transcript Option**: Show text version of response
- **Language Display**: Clear indication of current language
- **Accessibility**: Large touch targets for easy use

---

## 4. Health Information Card Component

```
┌──────────────────────────────────────┐
│  🏥 Fever (बुखार)                    │ (Title with icon)
│  Category: Common Illness             │
├──────────────────────────────────────┤
│                                       │
│  What is it?                          │ (Section headers)
│  Elevated body temperature above 98°F │
│  (37°C) due to infection or illness. │
│                                       │
│  🔍 Common Causes:                   │
│  • Viral infections                   │
│  • Bacterial infections               │
│  • Inflammatory conditions            │
│                                       │
│  ⚕️ When to see a doctor:            │
│  🔴 URGENT (Call 112):              │ (Color-coded severity)
│  • Fever > 105°F (40.5°C)            │
│  • Difficulty breathing               │
│  • Loss of consciousness              │
│                                       │
│  🟡 SOON (Today):                    │
│  • Fever > 101°F + other symptoms    │
│  • Persistent high fever              │
│                                       │
│  🟢 NOT URGENT:                      │
│  • Mild fever with cold symptoms     │
│                                       │
│  💊 Home Care:                       │
│  ✓ Stay hydrated                     │
│  ✓ Rest                              │
│  ✓ Cool compress                     │
│  ✓ Light clothing                    │
│                                       │
│  💉 When to take medication:        │
│  Paracetamol/Ibuprofen if temp > 39°C│
│                                       │
│  [ Get More Information ]             │
│  [ Share with Family ]                │
│  [ Save for Later ]                   │
│                                       │
└──────────────────────────────────────┘
```

### Content Strategy:
- **Color Coding**: Red (urgent), Yellow (soon), Green (not urgent)
- **Hierarchy**: Clear sections with headers
- **Actionable Info**: What to do at each severity level
- **Multi-language Support**: All content translatable
- **Accessibility**: Large text, good contrast, clear icons

---

## 5. Settings & Language Selection

```
┌─────────────────────────────────────────────────────┐
│  Settings ⚙️                         [ Back ◄ ]     │
├─────────────────────────────────────────────────────┤
│                                                       │
│  🌍 Language Selection                              │
│  ═══════════════════════════════════════════        │
│                                                       │
│  Current: हिंदी (Hindi)  ✓                          │
│                                                       │
│  [ ] தமிழ் (Tamil)              ⭐⭐⭐⭐⭐          │
│  [ ] বাংলা (Bengali)             ⭐⭐⭐⭐⭐          │
│  [ ] हिंदी (Hindi)                ⭐⭐⭐⭐⭐ ✓       │
│                                                       │
│  Future Languages:                                  │
│  [ ] मराठी (Marathi)  - Coming soon                │
│  [ ] ಕನ್ನಡ (Kannada)   - Coming soon               │
│  [ ] తెలుగు (Telugu)   - Coming soon                │
│                                                       │
│  ─────────────────────────────────────────────────  │
│                                                       │
│  🎤 Voice Preferences                              │
│  ═══════════════════════════════════════════        │
│                                                       │
│  Voice Speed:  [Slow ←  ───●─────→ Fast]           │
│  Volume:       [Low  ←  ───●─────→ High]           │
│  Voice Gender: [ ] Male  [●] Female                │
│                                                       │
│  ─────────────────────────────────────────────────  │
│                                                       │
│  👤 User Profile                                   │
│  ═══════════════════════════════════════════        │
│                                                       │
│  Age Group:    [ ] Child (0-12)                    │
│                [●] Adult (13-60)                    │
│                [ ] Senior (60+)                     │
│                                                       │
│  Region:       [ ] Urban                           │
│                [●] Semi-Urban                       │
│                [ ] Rural                           │
│                                                       │
│  [ Save Changes ]  [ Cancel ]                       │
│                                                       │
└─────────────────────────────────────────────────────┘
```

---

## 6. Responsive Design (Mobile vs Tablet)

### Mobile (320px - 480px)
```
┌──────────────────┐
│ 🏥 SwasthyaMitra │ (Compact header)
├──────────────────┤
│ Chat messages    │
│ stack vertically │
│ (Full width)     │
│                  │
│ Input area       │
│ (Bottom sticky)  │
└──────────────────┘
```

### Tablet (768px - 1024px)
```
┌────────────────────────────────────┐
│ 🏥 SwasthyaMitra  Settings ⚙️      │
├──────────────────┬─────────────────┤
│ Sidebar          │ Chat messages   │
│ • Home           │ and input       │
│ • History        │                 │
│ • Settings       │                 │
│ • Emergency      │                 │
└──────────────────┴─────────────────┘
```

---

## 7. Emergency/Escalation Flow

```
┌──────────────────────────────────────┐
│  🚨 Need Immediate Help?             │
├──────────────────────────────────────┤
│                                       │
│  [ 🚑 Call Emergency (112) ]         │ (Red, large)
│                                       │
│  [ 📱 Contact Local Hospital ]       │ (Secondary)
│                                       │
│  [ 👨‍⚕️ Video Consult (Coming Soon) ]  │ (Disabled)
│                                       │
│  ─────────────────────────────────   │
│                                       │
│  Symptoms requiring urgent care:     │
│  • Severe chest pain                 │
│  • Difficulty breathing              │
│  • Loss of consciousness             │
│  • Severe bleeding                   │
│  • Choking/Airway obstruction        │
│                                       │
│  [ Back to Chat ]                    │
│                                       │
└──────────────────────────────────────┘
```

---

## Design System

### Colors
- **Primary**: #2E7D32 (Health green - trust)
- **Secondary**: #1976D2 (Information blue)
- **Danger/Emergency**: #D32F2F (Alert red)
- **Warning**: #F57C00 (Caution orange)
- **Success**: #388E3C (Confirmation)
- **Background**: #F5F5F5 (Light gray)
- **Text**: #212121 (Dark gray/black)

### Typography
- **Headers**: Bold, 24px - 28px (Hindi fonts: Devanagari)
- **Body**: Regular, 14px - 16px
- **Captions**: 12px - 13px
- **Font Family**: Noto Sans (supports multiple scripts)

### Spacing
- **Padding**: 8px, 16px, 24px, 32px
- **Margins**: 8px, 16px, 24px
- **Border Radius**: 4px (buttons), 8px (cards)

### Interactive Elements
- **Buttons**: Min touch target 48px × 48px
- **Icons**: 24px - 32px
- **Cards**: 8px shadow, subtle hover effect

---

## Accessibility Features

✓ High contrast text (WCAG AA compliant)  
✓ Large touch targets for mobile users  
✓ Voice control support  
✓ Screen reader friendly labels  
✓ Keyboard navigation  
✓ RTL language support (future - Tamil)  
✓ Text scaling support  

---

## Next Steps

1. Create React components based on wireframes
2. Set up Figma design file for visual design
3. Create component library (Storybook)
4. Implement responsive CSS Grid/Flexbox layouts
5. Add accessibility testing (axe, WAVE)
