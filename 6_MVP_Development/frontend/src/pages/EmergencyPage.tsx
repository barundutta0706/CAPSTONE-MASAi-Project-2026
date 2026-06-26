import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { getHospitals, bookQueueToken } from "../services/api";
import type { LanguageCode } from "../types";

const LANG_BCP47: Record<LanguageCode, string> = {
  hi: "hi-IN",
  mr: "mr-IN",
  ta: "ta-IN",
  bn: "bn-IN",
};

type LocationState = "idle" | "requesting" | "granted" | "denied";

interface Hospital {
  name: string;
  phone: string;
  address: string;
  emergency: boolean;
  distance?: string;
}

// Multilingual content
const UI: Record<LanguageCode, Record<string, any>> = {
  hi: {
    title: "आपातकालीन सहायता",
    subtitle: "गंभीर लक्षण या खतरे की स्थिति में तुरंत मदद लें",
    call_btn: "🚨 आपातकाल — 112 पर कॉल करें",
    find_hosp: "नज़दीकी अस्पताल खोजें",
    requesting: "स्थान खोजा जा रहा है...",
    video: "वीडियो परामर्श (जल्द आएगा)",
    nearby: "नज़दीकी अस्पताल",
    emergency_badge: "आपातकाल",
    general_badge: "सामान्य",
    loc_active: "📍 स्थान सक्रिय",
    loc_denied: "स्थान नहीं मिला",
    call: "कॉल करें",
    red_title: "⚠️ तत्काल आपातकालीन लक्षण",
    red_flags: [
      "सीने में तेज़ दर्द या दबाव",
      "सांस लेने में गंभीर कठिनाई",
      "बेहोशी, भ्रम, या दौरा",
      "गंभीर रक्तस्राव जो न रुके",
      "गला घुटना या श्वास मार्ग बंद होना",
      "चेहरे, हाथ या पैर में अचानक कमज़ोरी",
      "तेज़ बुखार (104°F+) शिशु में",
    ],
    back_chat: "चैट पर वापस जाएं",
    go_home: "होम पर जाएं",
    default_city: "डिफ़ॉल्ट सूची",
    city_prompt: "किस शहर के अस्पताल देखें?",
    disclaimer: "* यह सूची केवल संदर्भ के लिए है। आपातकाल में 112 डायल करें।",
    book_token: "कतार टिकट बुक करें",
    queue_title: "🎫 सक्रिय कतार पास",
    token_num: "टोकन नंबर",
    wait_time: "अनुमानित समय",
    pos_ahead: "कतार में स्थान",
    audio_broadcast: "📢 अधिकार और बारी सुनें",
    cancel_token: "टिकट रद्द करें",
    booking_progress: "टिकट बुक हो रहा है...",
  },
  mr: {
    title: "आणीबाणी सहाय्य",
    subtitle: "गंभीर लक्षणांसाठी किंवा धोकादायक परिस्थितीत तत्काळ मदत घ्या",
    call_btn: "🚨 आणीबाणी — 112 ला कॉल करा",
    find_hosp: "जवळचे रुग्णालय शोधा",
    requesting: "स्थान शोधत आहे...",
    video: "व्हिडिओ सल्ला (लवकरच)",
    nearby: "जवळची रुग्णालये",
    emergency_badge: "आणीबाणी",
    general_badge: "सामान्य",
    loc_active: "📍 स्थान सक्रिय",
    loc_denied: "स्थान मिळाले नाही",
    call: "कॉल करा",
    red_title: "⚠️ तातडीची आणीबाणी लक्षणे",
    red_flags: [
      "छातीत तीव्र वेदना किंवा दाब",
      "श्वास घेण्यास गंभीर त्रास",
      "बेशुद्धी, गोंधळ, किंवा झटके",
      "गंभीर रक्तस्त्राव जो थांबत नाही",
      "गळा दाबणे किंवा श्वासमार्ग बंद होणे",
      "चेहरा, हात किंवा पायात अचानक अशक्तपणा",
      "लहान मुलांमध्ये तीव्र ताप (104°F+)",
    ],
    back_chat: "चॅटवर परत जा",
    go_home: "मुख्यपृष्ठावर जा",
    default_city: "डीफॉल्ट यादी",
    city_prompt: "कोणत्या शहराचे रुग्णालय पहायचे?",
    disclaimer: "* ही यादी केवळ संदर्भासाठी आहे. आणीबाणीत 112 डायल करा.",
    book_token: "रांग तिकीट बुक करा",
    queue_title: "🎫 सक्रिय रांग पास",
    token_num: "टोकन क्रमांक",
    wait_time: "अंदाजे वेळ",
    pos_ahead: "रांगेतील स्थान",
    audio_broadcast: "📢 अधिकार आणि वेळ ऐका",
    cancel_token: "तिकीट रद्द करा",
    booking_progress: "तिकीट बुक होत आहे...",
  },
  ta: {
    title: "அவசர உதவி",
    subtitle: "தீவிர அறிகுறிகள் அல்லது ஆபத்தான நிலையில் உடனடி உதவி பெறுங்கள்",
    call_btn: "🚨 அவசரம் — 112 அழைக்கவும்",
    find_hosp: "அருகிலுள்ள மருத்துவமனை தேடு",
    requesting: "இடம் கண்டறியப்படுகிறது...",
    video: "வீடியோ ஆலோசனை (விரைவில்)",
    nearby: "அருகிலுள்ள மருத்துவமனைகள்",
    emergency_badge: "அவசரம்",
    general_badge: "பொது",
    loc_active: "📍 இடம் செயலில் உள்ளது",
    loc_denied: "இடம் கிடைக்கவில்லை",
    call: "அழைக்கவும்",
    red_title: "⚠️ உடனடி அவசர அறிகுறிகள்",
    red_flags: [
      "மார்பில் கடுமையான வலி அல்லது அழுத்தம்",
      "சுவாசிக்க மிகவும் கஷ்டம்",
      "மயக்கம், குழப்பம் அல்லது வலிப்பு",
      "நிறுத்த முடியாத கடுமையான இரத்தப்போக்கு",
      "தொண்டை அடைப்பு அல்லது மூச்சுக்குழாய் அடைப்பு",
      "முகம், கை அல்லது கால்களில் திடீர் பலவீனம்",
      "குழந்தைகளில் அதிக காய்ச்சல் (104°F+)",
    ],
    back_chat: "அரட்டைக்கு திரும்பு",
    go_home: "முகப்புக்கு செல்",
    default_city: "இயல்புநிலை பட்டியல்",
    city_prompt: "எந்த நகரின் மருத்துவமனைகள் பார்க்க?",
    disclaimer: "* இது குறிப்பு மட்டுமே. அவசரநிலையில் 112 அழைக்கவும்.",
    book_token: "வரிசை டோக்கன் பதிவு செய்",
    queue_title: "🎫 செயலில் உள்ள வரிசை பாஸ்",
    token_num: "டோக்கன் எண்",
    wait_time: "மதிப்பிடப்பட்ட நேரம்",
    pos_ahead: "வரிசை நிலை",
    audio_broadcast: "📢 ஒலிபெருக்கி - உரிமைகள் மற்றும் முறையை கேளுங்கள்",
    cancel_token: "டோக்கனை ரத்துசெய்",
    booking_progress: "டோக்கன் முன்பதிவு செய்யப்படுகிறது...",
  },
  bn: {
    title: "জরুরি সহায়তা",
    subtitle: "গুরুতর লক্ষণ বা বিপজ্জনক পরিস্থিতিতে তাৎক্ষণিক সাহায্য নিন",
    call_btn: "🚨 জরুরি — 112 এ কল করুন",
    find_hosp: "নিকটস্থ হাসপাতাল খুঁজুন",
    requesting: "অবস্থান খোঁজা হচ্ছে...",
    video: "ভিডিও পরামর্শ (শীঘ্রই)",
    nearby: "কাছের হাসপাতাল",
    emergency_badge: "জরুরি",
    general_badge: "সাধারণ",
    loc_active: "📍 অবস্থান সক্রিয়",
    loc_denied: "অবস্থান পাওয়া যায়নি",
    call: "কল করুন",
    red_title: "⚠️ তাৎক্ষণিক জরুরি লক্ষণ",
    red_flags: [
      "বুকে তীব্র ব্যথা বা চাপ",
      "শ্বাস নিতে গুরুতর কষ্ট",
      "অজ্ঞান, বিভ্রান্তি বা খিঁচুনি",
      "থামানো যাচ্ছে না এমন রক্তক্ষরণ",
      "গলায় বাধা বা শ্বাসনালী বন্ধ",
      "মুখ, হাত বা পায়ে হঠাৎ দুর্বলতা",
      "শিশুর তীব্র জ্বর (104°F+)",
    ],
    back_chat: "চ্যাটে ফিরুন",
    go_home: "হোমে যান",
    default_city: "ডিফল্ট তালিকা",
    city_prompt: "কোন শহরের হাসপাতাল দেখবেন?",
    disclaimer: "* এটি শুধু রেফারেন্সের জন্য। জরুরি অবস্থায় 112 ডায়াল করুন।",
    book_token: "টোকেন বুক করুন",
    queue_title: "🎫 সক্রিয় কিউ পাস",
    token_num: "টোকেন নম্বর",
    wait_time: "আনুমানিক সময়",
    pos_ahead: "লাইনের অবস্থান",
    audio_broadcast: "📢 লাউডস্পিকার - অধিকার এবং আপনার সময় শুনুন",
    cancel_token: "টোকেন বাতিল করুন",
    booking_progress: "টোকেন বুক করা হচ্ছে...",
  },
};

const CITIES = [
  { value: "default", label: "National (112/104)" },
  { value: "pune", label: "Pune" },
  { value: "mumbai", label: "Mumbai" },
  { value: "nashik", label: "Nashik" },
];

export default function EmergencyPage() {
  const { language } = useAppContext();
  const [locationState, setLocationState] = useState<LocationState>("idle");
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [selectedCity, setSelectedCity] = useState("default");
  const [loadingHospitals, setLoadingHospitals] = useState(false);

  // Token booking state variables
  const [activeTokenPass, setActiveTokenPass] = useState<any | null>(null);
  const [bookingInProgress, setBookingInProgress] = useState(false);

  const t = UI[language];

  // Fetch hospitals whenever city changes (after user initiates)
  const fetchHospitals = async (city: string) => {
    setLoadingHospitals(true);
    try {
      const data = await getHospitals(city);
      const enriched = (data.hospitals as Hospital[]).map((h, i) => ({
        ...h,
        distance: `${(i * 1.8 + 0.9).toFixed(1)} km`,
      }));
      setHospitals(enriched);
    } catch {
      setHospitals([]);
    } finally {
      setLoadingHospitals(false);
    }
  };

  const handleFindHospitals = () => {
    setLocationState("requesting");

    if (!navigator.geolocation) {
      setLocationState("denied");
      fetchHospitals(selectedCity);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      () => {
        setLocationState("granted");
        fetchHospitals(selectedCity);
      },
      () => {
        setLocationState("denied");
        fetchHospitals(selectedCity);
      },
      { timeout: 5000 }
    );
  };

  // Auto-fetch when city dropdown changes (if already opened)
  useEffect(() => {
    if (locationState !== "idle") {
      fetchHospitals(selectedCity);
    }
  }, [selectedCity]);

  // Book token handlers
  const handleBookToken = async (hospitalName: string) => {
    setBookingInProgress(true);
    try {
      const patientName = "SwasthyaMitra Patient";
      const pass = await bookQueueToken(hospitalName, selectedCity, patientName, language);
      setActiveTokenPass(pass);
    } catch (err: any) {
      alert("Error booking token: " + err.message);
    } finally {
      setBookingInProgress(false);
    }
  };

  const handleCancelToken = () => {
    setActiveTokenPass(null);
  };

  const handleBroadcast = () => {
    if (!activeTokenPass) return;
    const text = activeTokenPass.rights_broadcast_text;
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = LANG_BCP47[language] || "hi-IN";
      utter.rate = 0.85;
      window.speechSynthesis.speak(utter);
    } else {
      alert("TTS not supported: " + text);
    }
  };

  return (
    <section className="screen is-active" id="emergency">
      <div style={{ maxWidth: "680px", margin: "0 auto", padding: "20px 16px" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <div style={{
            width: "56px", height: "56px", borderRadius: "16px",
            background: "var(--soft-red)", border: "2px solid #f5c5c2",
            display: "grid", placeItems: "center",
            fontSize: "28px", margin: "0 auto 12px",
          }}>🚨</div>
          <h1 style={{ fontSize: "22px", margin: "0 0 6px", color: "var(--danger)" }}>
            {t.title}
          </h1>
          <p style={{ color: "var(--muted)", fontSize: "14px", margin: 0 }}>
            {t.subtitle}
          </p>
        </div>

        {/* 112 Emergency Call Button */}
        <a
          id="emergency-call-112"
          href="tel:112"
          style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
            minHeight: "68px", background: "var(--danger)", color: "#fff",
            textDecoration: "none", borderRadius: "14px",
            fontSize: "20px", fontWeight: "900", marginBottom: "12px",
            boxShadow: "0 4px 20px rgba(201,51,43,0.35)",
            transition: "transform 0.1s, box-shadow 0.1s",
            animation: "emergencyPulse 2s ease-in-out infinite",
          }}
          onMouseDown={(e) => { e.currentTarget.style.transform = "scale(0.97)"; }}
          onMouseUp={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
        >
          {t.call_btn}
        </a>

        {/* Secondary actions */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "20px" }}>
          <button
            id="emergency-find-hospital"
            onClick={handleFindHospitals}
            disabled={locationState === "requesting" || loadingHospitals}
            style={{
              minHeight: "52px", borderRadius: "10px",
              background: locationState === "idle" ? "var(--soft-blue)" : "var(--soft-green)",
              border: "1px solid #c5dcf0", color: "var(--info)",
              fontWeight: "700", fontSize: "14px", cursor: "pointer",
            }}
          >
            {locationState === "requesting" || loadingHospitals ? t.requesting : t.find_hosp}
          </button>
          <button disabled style={{
            minHeight: "52px", borderRadius: "10px",
            background: "#f0f2f5", border: "1px solid var(--line)",
            color: "var(--muted)", fontWeight: "700", fontSize: "14px", cursor: "not-allowed",
          }}>
            📹 {t.video}
          </button>
        </div>

        {/* Active Queue Pass Card */}
        {activeTokenPass && (
          <div
            id="active-queue-pass"
            style={{
              background: "#eef7f6",
              border: "2px dashed var(--primary)",
              borderRadius: "14px",
              padding: "20px",
              marginBottom: "20px",
              boxShadow: "0 4px 15px rgba(0, 91, 92, 0.08)",
              position: "relative",
            }}
          >
            {/* Ticket Notch effect */}
            <div style={{
              position: "absolute", left: "-10px", top: "50%", transform: "translateY(-50%)",
              width: "20px", height: "20px", borderRadius: "50%", background: "#f5f5f5",
              borderRight: "2px dashed var(--primary)", zIndex: 1
            }} />
            <div style={{
              position: "absolute", right: "-10px", top: "50%", transform: "translateY(-50%)",
              width: "20px", height: "20px", borderRadius: "50%", background: "#f5f5f5",
              borderLeft: "2px dashed var(--primary)", zIndex: 1
            }} />

            <div style={{ textAlign: "center", borderBottom: "1px dashed #b2d8d8", paddingBottom: "12px", marginBottom: "12px" }}>
              <span style={{ fontSize: "12px", color: "var(--primary)", fontWeight: "bold", textTransform: "uppercase", letterSpacing: "1px" }}>
                {t.queue_title}
              </span>
              <h2 style={{ fontSize: "18px", margin: "6px 0 2px", color: "var(--ink)" }}>{activeTokenPass.hospital_name}</h2>
              <span style={{ fontSize: "11px", color: "var(--muted)" }}>Pass ID: {activeTokenPass.pass_id}</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", textAlign: "center", marginBottom: "16px" }}>
              <div style={{ background: "#fff", padding: "10px", borderRadius: "8px", border: "1px solid #d0e7e5" }}>
                <span style={{ fontSize: "11px", color: "var(--muted)", display: "block" }}>{t.token_num}</span>
                <strong style={{ fontSize: "28px", color: "var(--primary)" }}>#{activeTokenPass.token_number}</strong>
              </div>
              <div style={{ background: "#fff", padding: "10px", borderRadius: "8px", border: "1px solid #d0e7e5" }}>
                <span style={{ fontSize: "11px", color: "var(--muted)", display: "block" }}>{t.wait_time}</span>
                <strong style={{ fontSize: "22px", color: "var(--ink)" }}>{activeTokenPass.estimated_wait_minutes} min</strong>
                <span style={{ fontSize: "10px", color: "var(--muted)", display: "block", marginTop: "2px" }}>
                  {t.pos_ahead}: {activeTokenPass.queue_position}
                </span>
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={handleBroadcast}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
                  flex: 2, minHeight: "44px", background: "var(--primary)", color: "#fff",
                  fontWeight: "bold", border: "none", borderRadius: "8px", cursor: "pointer",
                  fontSize: "13px", boxShadow: "0 2px 8px rgba(0, 91, 92, 0.2)"
                }}
              >
                🔊 {t.audio_broadcast}
              </button>
              <button
                onClick={handleCancelToken}
                style={{
                  flex: 1, minHeight: "44px", background: "#fdf3f2", color: "var(--danger)",
                  fontWeight: "bold", border: "1px solid #f5c5c2", borderRadius: "8px", cursor: "pointer",
                  fontSize: "13px"
                }}
              >
                ❌ {t.cancel_token}
              </button>
            </div>
          </div>
        )}

        {/* Hospital List */}
        {locationState !== "idle" && (
          <div style={{
            background: "#fff", border: "1px solid var(--line)",
            borderRadius: "12px", overflow: "hidden", marginBottom: "20px",
            boxShadow: "0 2px 12px rgba(0,0,0,0.07)"
          }}>
            {/* Header bar */}
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "14px 16px", borderBottom: "1px solid var(--line)",
              background: "#f9fbfc"
            }}>
              <strong style={{ fontSize: "14px" }}>{t.nearby}</strong>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                {/* City selector */}
                <select
                  id="emergency-city-select"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  style={{
                    fontSize: "12px", padding: "4px 8px", borderRadius: "6px",
                    border: "1px solid var(--line)", background: "#fff",
                  }}
                >
                  {CITIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
                <span style={{
                  fontSize: "11px", fontWeight: "700", padding: "3px 8px",
                  borderRadius: "999px",
                  background: locationState === "granted" ? "var(--soft-green)" : "var(--soft-yellow)",
                  color: locationState === "granted" ? "var(--success)" : "var(--warning)",
                }}>
                  {locationState === "granted" ? t.loc_active : t.loc_denied}
                </span>
              </div>
            </div>

            {/* Hospital rows */}
            {loadingHospitals ? (
              <div style={{ padding: "24px", textAlign: "center", color: "var(--muted)", fontSize: "14px" }}>
                ⏳ Loading...
              </div>
            ) : hospitals.length === 0 ? (
              <div style={{ padding: "24px", textAlign: "center", color: "var(--muted)", fontSize: "14px" }}>
                No hospitals found. Try a different city.
              </div>
            ) : (
              hospitals.map((hosp, idx) => (
                <div key={idx} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "14px 16px",
                  borderTop: idx > 0 ? "1px solid var(--line)" : "none",
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                      <strong style={{ fontSize: "14px" }}>{hosp.name}</strong>
                      {hosp.emergency && (
                        <span style={{
                          fontSize: "10px", fontWeight: "800", padding: "2px 6px",
                          borderRadius: "999px", background: "var(--soft-red)", color: "var(--danger)"
                        }}>{t.emergency_badge}</span>
                      )}
                    </div>
                    <span style={{ fontSize: "12px", color: "var(--muted)" }}>{hosp.address}</span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px", marginLeft: "12px" }}>
                    <span style={{ fontSize: "12px", color: "var(--muted)", fontWeight: "700" }}>
                      {hosp.distance}
                    </span>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <a
                        href={`tel:${hosp.phone}`}
                        style={{
                          fontSize: "12px", fontWeight: "700", padding: "4px 10px",
                          borderRadius: "6px", background: "#edf3f7", color: "var(--ink)",
                          textDecoration: "none", whiteSpace: "nowrap", border: "1px solid var(--line)"
                        }}
                      >
                        📞 {t.call}
                      </a>
                      <button
                        onClick={() => handleBookToken(hosp.name)}
                        disabled={bookingInProgress || (activeTokenPass && activeTokenPass.hospital_name === hosp.name)}
                        style={{
                          fontSize: "12px", fontWeight: "700", padding: "4px 10px",
                          borderRadius: "6px", background: "var(--primary)", color: "#fff",
                          border: "none", cursor: bookingInProgress ? "not-allowed" : "pointer", whiteSpace: "nowrap",
                        }}
                      >
                        🎫 {bookingInProgress && activeTokenPass?.hospital_name !== hosp.name ? t.booking_progress : t.book_token}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
            <div style={{ padding: "10px 16px", background: "#f9fbfc", borderTop: "1px solid var(--line)" }}>
              <p style={{ margin: 0, fontSize: "11px", color: "var(--muted)" }}>{t.disclaimer}</p>
            </div>
          </div>
        )}

        {/* Red Flags */}
        <div style={{
          background: "var(--soft-red)", border: "1px solid #f5c5c2",
          borderLeft: "4px solid var(--danger)",
          borderRadius: "12px", padding: "16px 20px", marginBottom: "16px"
        }}>
          <h3 style={{ color: "var(--danger)", margin: "0 0 12px", fontSize: "15px" }}>
            {t.red_title}
          </h3>
          <ul style={{ paddingLeft: "18px", margin: 0, lineHeight: "2", color: "var(--ink)", fontSize: "14px" }}>
            {t.red_flags.map((flag: string, i: number) => (
              <li key={i}>{flag}</li>
            ))}
          </ul>
        </div>

        {/* Helplines */}
        <div style={{
          display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "16px"
        }}>
          {[
            { number: "112", label: "National Emergency" },
            { number: "104", label: "Health Helpline (Free)" },
            { number: "108", label: "Ambulance Service" },
            { number: "1800-180-1104", label: "Mental Health Helpline" },
          ].map((line) => (
            <a key={line.number} href={`tel:${line.number}`} style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              padding: "12px", borderRadius: "10px",
              background: "#fff", border: "1px solid var(--line)",
              textDecoration: "none", transition: "border-color 0.15s",
            }}
              onMouseOver={(e) => (e.currentTarget.style.borderColor = "var(--danger)")}
              onMouseOut={(e) => (e.currentTarget.style.borderColor = "var(--line)")}
            >
              <strong style={{ fontSize: "18px", color: "var(--danger)" }}>{line.number}</strong>
              <span style={{ fontSize: "11px", color: "var(--muted)", textAlign: "center", marginTop: "4px" }}>
                {line.label}
              </span>
            </a>
          ))}
        </div>

        {/* Navigation */}
        <div style={{ display: "flex", gap: "10px" }}>
          <Link to="/chat" style={{
            display: "grid", placeItems: "center", textDecoration: "none", flex: 1,
            minHeight: "48px", background: "var(--primary)", color: "#fff",
            fontWeight: "700", borderRadius: "10px", fontSize: "14px"
          }}>
            💬 {t.back_chat}
          </Link>
          <Link to="/" style={{
            display: "grid", placeItems: "center", textDecoration: "none", flex: 1,
            minHeight: "48px", background: "#edf3f7", color: "var(--ink)",
            fontWeight: "700", borderRadius: "10px", fontSize: "14px"
          }}>
            🏠 {t.go_home}
          </Link>
        </div>

      </div>

      <style>{`
        @keyframes emergencyPulse {
          0%, 100% { box-shadow: 0 4px 20px rgba(201,51,43,0.35); }
          50% { box-shadow: 0 4px 32px rgba(201,51,43,0.6); }
        }
      `}</style>
    </section>
  );
}
