import { Icon } from './Icons.jsx';

export default function ControlsPanel(props) {
  const {
    mode,
    color, setColor, colors,
    strokeWidth, setStrokeWidth,
    smoothing, setSmoothing,
    transparent, setTransparent,
    typedText, setTypedText,
    typedFont, setTypedFont,
    typedSize, setTypedSize,
    uploadedImage,
    uploadScale, setUploadScale,
    subtitle, setSubtitle,
    subtitleSize, setSubtitleSize,
    fonts
  } = props;

  return (
    <aside className="panel controls" aria-label="Customization">
      {/* COLOR */}
      <div className="control-group">
        <div className="control-label">
          <span>Ink Color</span>
          <span className="value" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: color, border: '1px solid rgba(255,255,255,0.2)' }} />
            {color.toUpperCase()}
          </span>
        </div>
        <div className="color-row">
          {colors.map((c) => (
            <button
              key={c}
              className={`swatch ${color === c ? 'selected' : ''}`}
              style={{ background: c }}
              onClick={() => setColor(c)}
              aria-label={`Use color ${c}`}
            />
          ))}
          <label className="swatch custom" title="Custom color">
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
          </label>
        </div>
      </div>

      {/* STROKE WIDTH (draw mode) */}
      {mode === 'draw' && (
        <>
          <div className="control-group">
            <div className="control-label">
              <span>Pen Thickness</span>
              <span className="value">{strokeWidth.toFixed(1)} px</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              step={0.5}
              value={strokeWidth}
              onChange={(e) => setStrokeWidth(parseFloat(e.target.value))}
              className="range"
              aria-label="Pen thickness"
            />
          </div>
          <div className="switch-row">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Icon.Sparkles style={{ width: 14, height: 14, color: 'var(--accent-2)' }} />
              Smooth strokes
            </span>
            <button
              className={`switch ${smoothing ? 'on' : ''}`}
              onClick={() => setSmoothing(!smoothing)}
              aria-pressed={smoothing}
              aria-label="Toggle stroke smoothing"
            />
          </div>
        </>
      )}

      {/* TYPE MODE: text + font + size */}
      {mode === 'type' && (
        <>
          <div className="control-group field">
            <div className="control-label"><span>Your Signature Text</span></div>
            <input
              className="input"
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              placeholder="Type your name"
              maxLength={48}
            />
          </div>
          <div className="control-group">
            <div className="control-label">
              <span>Font Style</span>
              <span className="value">{typedFont}</span>
            </div>
            <div className="font-grid">
              {fonts.map((f) => (
                <button
                  key={f.family}
                  className={`font-card ${typedFont === f.family ? 'selected' : ''}`}
                  onClick={() => setTypedFont(f.family)}
                >
                  <span
                    className="preview-name"
                    style={{
                      fontFamily: `'${f.family}', cursive`,
                      fontWeight: f.weight || 400
                    }}
                  >
                    {typedText.trim().slice(0, 10) || 'Signature'}
                  </span>
                  <span className="preview-label">{f.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="control-group">
            <div className="control-label">
              <span>Size</span>
              <span className="value">{typedSize} px</span>
            </div>
            <input
              type="range"
              min={36}
              max={140}
              step={1}
              value={typedSize}
              onChange={(e) => setTypedSize(parseInt(e.target.value, 10))}
              className="range"
              aria-label="Font size"
            />
          </div>
        </>
      )}

      {/* UPLOAD MODE */}
      {mode === 'upload' && uploadedImage && (
        <div className="control-group">
          <div className="control-label">
            <span>Image Scale</span>
            <span className="value">{uploadScale}%</span>
          </div>
          <input
            type="range"
            min={20}
            max={150}
            step={1}
            value={uploadScale}
            onChange={(e) => setUploadScale(parseInt(e.target.value, 10))}
            className="range"
            aria-label="Image scale"
          />
        </div>
      )}

      {/* SUBTITLE (Job Title / Tagline) */}
      <div className="control-group field">
        <div className="control-label">
          <span>Add Title / Tagline</span>
          <span className="value">optional</span>
        </div>
        <input
          className="input"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          placeholder="e.g. CEO · Acme Co."
          maxLength={64}
        />
        {subtitle && (
          <>
            <div className="control-label" style={{ marginTop: 4 }}>
              <span>Title Size</span>
              <span className="value">{subtitleSize} px</span>
            </div>
            <input
              type="range"
              min={10}
              max={24}
              value={subtitleSize}
              onChange={(e) => setSubtitleSize(parseInt(e.target.value, 10))}
              className="range"
            />
          </>
        )}
      </div>

      {/* BACKGROUND */}
      <div className="switch-row">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <Icon.Image style={{ width: 14, height: 14, color: 'var(--accent-3)' }} />
          Transparent background
        </span>
        <button
          className={`switch ${transparent ? 'on' : ''}`}
          onClick={() => setTransparent(!transparent)}
          aria-pressed={transparent}
          aria-label="Toggle transparent background"
        />
      </div>
    </aside>
  );
}
