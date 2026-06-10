import { Link } from "react-router-dom";
import { useAppContext } from "../../context/AppContext";
import { languages } from "../../data/i18n";
import type { LanguageCode } from "../../types";

interface HeaderProps {
  title: string;
}

export default function Header({ title }: HeaderProps) {
  const { language, setLanguage, sessionSummary } = useAppContext();

  return (
    <header className="top-bar">
      <div>
        <p className="eyebrow">Interactive scaffold</p>
        <h1>{title}</h1>
        <p>{sessionSummary}</p>
      </div>
      <div className="top-actions">
        <label>
          <span className="field-label">Language</span>
          <select value={language} onChange={(event) => setLanguage(event.target.value as LanguageCode)}>
            {Object.entries(languages).map(([code, value]) => (
              <option key={code} value={code}>
                {value.nativeName} ({value.label})
              </option>
            ))}
          </select>
        </label>
        <Link to="/emergency" className="danger-button">
          112
        </Link>
      </div>
    </header>
  );
}
