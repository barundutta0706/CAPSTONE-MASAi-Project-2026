import React from "react";
import { useAppContext } from "../context/AppContext";

export interface HealthCardProps {
  title: string;
  category: string;
  home_care?: string[];
  see_doctor?: string[];
  urgent?: string[];
}

export default function HealthCard({ title, category, home_care, see_doctor, urgent }: HealthCardProps) {
  const { language } = useAppContext();

  return (
    <article className="health-card-detail" style={{ background: "#fff", borderRadius: "12px", border: "1px solid var(--line)", overflow: "hidden", marginBottom: "16px" }}>
      <header style={{ padding: "16px", background: "var(--primary)", color: "#fff" }}>
        <h3 style={{ margin: 0, fontSize: "18px" }}>{title}</h3>
        <p style={{ margin: "4px 0 0 0", fontSize: "13px", opacity: 0.9 }}>{category}</p>
      </header>
      
      <div style={{ padding: "16px" }}>
        {home_care && home_care.length > 0 && (
          <div style={{ marginBottom: "16px" }}>
            <strong style={{ color: "var(--success)" }}>
              {language === "hi" ? "घर पर देखभाल" : language === "mr" ? "घरगुती उपचार" : language === "ta" ? "வீட்டு பராமரிப்பு" : "বাড়িতে যত্ন"}
            </strong>
            <ul style={{ paddingLeft: "20px", marginTop: "8px", fontSize: "14px" }}>
              {home_care.map((item, idx) => (
                <li key={idx} style={{ marginBottom: "4px" }}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {see_doctor && see_doctor.length > 0 && (
          <div style={{ marginBottom: "16px", borderLeft: "4px solid var(--warning)", paddingLeft: "12px" }}>
            <strong style={{ color: "var(--warning)" }}>
              {language === "hi" ? "डॉक्टर से मिलें" : language === "mr" ? "डॉक्टरांना भेटा" : language === "ta" ? "மருத்துவரை பார்க்கவும்" : "ডাক্তার দেখান"}
            </strong>
            <ul style={{ paddingLeft: "20px", marginTop: "8px", fontSize: "14px" }}>
              {see_doctor.map((item, idx) => (
                <li key={idx} style={{ marginBottom: "4px" }}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {urgent && urgent.length > 0 && (
          <div style={{ background: "var(--soft-red)", borderLeft: "4px solid var(--danger)", padding: "12px", borderRadius: "6px" }}>
            <strong style={{ color: "var(--danger)" }}>
              {language === "hi" ? "⚠️ तत्काल आपातकालीन ध्यान दें" : language === "mr" ? "⚠️ तात्काळ आणीबाणी लक्ष द्या" : language === "ta" ? "⚠️ அவசர உதவி தேவை" : "⚠️ জরুরী চিকিৎসা প্রয়োজন"}
            </strong>
            <ul style={{ paddingLeft: "20px", marginTop: "8px", fontSize: "14px", color: "var(--danger)" }}>
              {urgent.map((item, idx) => (
                <li key={idx} style={{ marginBottom: "4px" }}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}
