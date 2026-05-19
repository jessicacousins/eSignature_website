import { Icon } from "./Icons.jsx";

export default function Footer({ onInfoClick }) {
  return (
    <footer className="app-footer">
      <span>© {new Date().getFullYear()} JC - Signature Studio</span>
      <span style={{ opacity: 0.3 }}>·</span>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
        <Icon.Lock style={{ width: 12, height: 12 }} /> Runs entirely in your
        browser
      </span>
      <span style={{ opacity: 0.3 }}>·</span>
      <button onClick={onInfoClick}>What is an eSignature?</button>
    </footer>
  );
}
