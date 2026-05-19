import { Icon } from "./Icons.jsx";

export default function Header({ onInfoClick, theme, onToggleTheme }) {
  const isDark = theme === "dark";
  return (
    <header className="app-header">
      <div className="header-inner">
        <a href="#" className="brand" aria-label="JC - Signature Studio home">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="22" height="22">
              <path
                d="M4 22 C 10 12, 14 12, 16 18 S 22 26, 28 12"
                stroke="white"
                strokeWidth="2.6"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <div className="brand-title">JC - Signature Studio</div>
            <div className="brand-subtitle">eSignature Maker</div>
          </div>
        </a>
        <div className="header-actions">
          <button
            className="icon-btn"
            onClick={onInfoClick}
            aria-label="Learn about eSignatures"
          >
            <Icon.Info /> <span className="hide-sm">What is this?</span>
          </button>
          <button
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? <Icon.Sun key="sun" /> : <Icon.Moon key="moon" />}
          </button>
        </div>
      </div>
    </header>
  );
}
