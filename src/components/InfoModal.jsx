import { useEffect } from "react";
import { Icon, AnimatedSignatureSVG } from "./Icons.jsx";

export default function InfoModal({ onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-title"
    >
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="info-title">
            <Icon.Info style={{ color: "var(--accent)" }} /> What is an
            eSignature?
          </h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            <Icon.X />
          </button>
        </div>
        <div className="modal-body">
          <div className="modal-illus">
            <AnimatedSignatureSVG />
          </div>

          <p>
            An <strong>electronic signature</strong> (eSignature) is a digital
            representation of your handwritten signature. It serves the same
            legal purpose — expressing your intent to agree to, approve, or
            authorize a document — without ink, scanners, or printers.
          </p>

          <div className="grad-rule" />

          <h3>
            <Icon.Sparkles
              style={{ width: 16, height: 16, color: "var(--accent)" }}
            />{" "}
            When to use one
          </h3>
          <ul>
            <li>Signing contracts, NDAs, and offer letters remotely</li>
            <li>Approving invoices, quotes, and statements of work</li>
            <li>Adding a personal sign‑off to emails or PDFs</li>
            <li>Filling out tax, HR, real‑estate, or onboarding forms</li>
            <li>Authorizing internal approvals quickly without printing</li>
          </ul>

          <h3>
            <Icon.Lightning
              style={{ width: 16, height: 16, color: "var(--accent-2)" }}
            />{" "}
            How to use JC - Signature Studio
          </h3>
          <ul>
            <li>
              <strong>Draw</strong> — Sign naturally with your mouse, trackpad,
              or finger.
            </li>
            <li>
              <strong>Type</strong> — Pick from elegant script fonts to type a
              signature.
            </li>
            <li>
              <strong>Upload</strong> — Bring in a photo of an existing
              signature to refine.
            </li>
            <li>
              Adjust <strong>color, thickness, size</strong>, and add your{" "}
              <strong>name or title</strong>.
            </li>
            <li>
              Use <strong>Crop & Scale</strong> to trim whitespace and resize
              precisely.
            </li>
            <li>
              Download as <strong>PNG</strong> (transparent) or{" "}
              <strong>SVG</strong> when you're done.
            </li>
          </ul>

          <h3>
            <Icon.Shield style={{ width: 16, height: 16, color: "#10b981" }} />{" "}
            Are they legal?
          </h3>
          <p>
            In most jurisdictions — including under the U.S. ESIGN Act, UETA,
            and the EU's eIDAS regulation — electronic signatures are legally
            binding for most everyday contracts. Some specialized documents
            (wills, certain notarized instruments) may still require a
            traditional signature. When in doubt, check with the document
            issuer.
          </p>

          <h3>
            <Icon.Lock
              style={{ width: 16, height: 16, color: "var(--accent-3)" }}
            />{" "}
            Privacy
          </h3>
          <p>
            Everything in JC - Signature Studio runs locally in your browser.
            Your signature image is never uploaded to a server — it stays on
            your device until <em>you</em> download it.
          </p>
        </div>
      </div>
    </div>
  );
}
