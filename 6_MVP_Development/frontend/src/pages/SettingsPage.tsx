import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import type { AgeGroup, LanguageCode, Region } from "../types";

export default function SettingsPage() {
  const { language, setLanguage, profile, setProfile, text } = useAppContext();
  const navigate = useNavigate();

  // Local form state
  const [localLanguage, setLocalLanguage] = useState<LanguageCode>(language);
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(profile.ageGroup);
  const [region, setRegion] = useState<Region>(profile.region);
  const [voiceSpeed, setVoiceSpeed] = useState(profile.voiceSpeed);
  const [voiceVolume, setVoiceVolume] = useState(profile.voiceVolume);
  const [voiceGender, setVoiceGender] = useState<"female" | "male">(profile.voiceGender);

  const handleSave = () => {
    setLanguage(localLanguage);
    setProfile({
      ageGroup,
      region,
      voiceSpeed,
      voiceVolume,
      voiceGender,
    });
    navigate(-1); // Go back to the previous screen
  };

  const handleCancel = () => {
    navigate(-1);
  };

  return (
    <section className="screen is-active" id="settings">
      <div className="settings-board" style={{ width: "100%" }}>
        
        {/* Language Section */}
        <section>
          <h2>Language selection</h2>
          <label className="choice-row">
            <input 
              type="radio" 
              name="language" 
              checked={localLanguage === "hi"} 
              onChange={() => setLocalLanguage("hi")} 
            /> 
            हिंदी Hindi
          </label>
          <label className="choice-row">
            <input 
              type="radio" 
              name="language" 
              checked={localLanguage === "ta"} 
              onChange={() => setLocalLanguage("ta")} 
            /> 
            தமிழ் Tamil
          </label>
          <label className="choice-row">
            <input 
              type="radio" 
              name="language" 
              checked={localLanguage === "bn"} 
              onChange={() => setLocalLanguage("bn")} 
            /> 
            বাংলা Bengali
          </label>
          
          <div style={{ marginTop: "16px", borderTop: "1px solid var(--line)", paddingTop: "12px" }}>
            <h3 style={{ fontSize: "14px", color: "var(--muted)", margin: "0 0 8px 0" }}>Future Languages</h3>
            <label className="choice-row" style={{ opacity: 0.5 }}>
              <input type="radio" name="language_disabled" disabled /> 
              मराठी Marathi (Coming soon)
            </label>
            <label className="choice-row" style={{ opacity: 0.5 }}>
              <input type="radio" name="language_disabled" disabled /> 
              ಕನ್ನಡ Kannada (Coming soon)
            </label>
            <label className="choice-row" style={{ opacity: 0.5 }}>
              <input type="radio" name="language_disabled" disabled /> 
              తెలుగు Telugu (Coming soon)
            </label>
          </div>
        </section>

        {/* Voice Preferences Section */}
        <section>
          <h2>Voice preferences</h2>
          <label className="range-row">
            <span>Speed ({voiceSpeed.toFixed(1)}x)</span>
            <input 
              type="range" 
              min="0.8" 
              max="2.0" 
              step="0.1" 
              value={voiceSpeed} 
              onChange={(e) => setVoiceSpeed(parseFloat(e.target.value))} 
            />
          </label>
          <label className="range-row">
            <span>Volume ({voiceVolume}%)</span>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={voiceVolume} 
              onChange={(e) => setVoiceVolume(parseInt(e.target.value))} 
            />
          </label>
          <div style={{ marginTop: "12px" }}>
            <span className="field-label">Voice gender</span>
            <div className="segmented-control" role="group" aria-label="Voice gender">
              <button 
                type="button" 
                className={voiceGender === "male" ? "is-selected" : ""} 
                onClick={() => setVoiceGender("male")}
              >
                Male
              </button>
              <button 
                type="button" 
                className={voiceGender === "female" ? "is-selected" : ""} 
                onClick={() => setVoiceGender("female")}
              >
                Female
              </button>
            </div>
          </div>
          <div style={{ fontSize: "12px", color: "var(--muted)", marginTop: "12px" }}>
            * Setting volume to 0% will mock a microphone permission error in Voice Mode for demonstration purposes.
          </div>
        </section>

        {/* User Profile / Demographics Section */}
        <section>
          <h2>User profile</h2>
          <div style={{ marginBottom: "16px" }}>
            <span className="field-label">Age group</span>
            <label className="choice-row">
              <input 
                type="radio" 
                name="ageGroup" 
                checked={ageGroup === "child"} 
                onChange={() => setAgeGroup("child")} 
              /> 
              Child (0-12)
            </label>
            <label className="choice-row">
              <input 
                type="radio" 
                name="ageGroup" 
                checked={ageGroup === "adult"} 
                onChange={() => setAgeGroup("adult")} 
              /> 
              Adult (13-60)
            </label>
            <label className="choice-row">
              <input 
                type="radio" 
                name="ageGroup" 
                checked={ageGroup === "senior"} 
                onChange={() => setAgeGroup("senior")} 
              /> 
              Senior (60+)
            </label>
          </div>

          <div>
            <span className="field-label">Region</span>
            <div className="segmented-control wide" role="group" aria-label="Region">
              <button 
                type="button" 
                className={region === "urban" ? "is-selected" : ""} 
                onClick={() => setRegion("urban")}
              >
                Urban
              </button>
              <button 
                type="button" 
                className={region === "semiUrban" ? "is-selected" : ""} 
                onClick={() => setRegion("semiUrban")}
              >
                Semi-urban
              </button>
              <button 
                type="button" 
                className={region === "rural" ? "is-selected" : ""} 
                onClick={() => setRegion("rural")}
              >
                Rural
              </button>
            </div>
          </div>
        </section>

        {/* Save/Cancel Buttons */}
        <footer className="settings-footer" style={{ borderTop: "1px solid var(--line)", paddingTop: "16px", marginTop: "12px" }}>
          <button className="primary-action" onClick={handleSave}>
            Save Changes
          </button>
          <button className="secondary-action" onClick={handleCancel}>
            Cancel
          </button>
        </footer>

      </div>
    </section>
  );
}
