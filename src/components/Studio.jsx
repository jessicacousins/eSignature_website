import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { Icon } from './Icons.jsx';
import Stage from './Stage.jsx';
import ControlsPanel from './ControlsPanel.jsx';
import { exportSignature } from '../lib/export.js';

const COLORS = [
  '#0f172a', // ink black
  '#1e3a8a', // navy
  '#1e40af', // royal blue
  '#0369a1', // teal blue
  '#065f46', // forest
  '#7c2d12', // brown
  '#991b1b', // burgundy
  '#581c87'  // royal purple
];

export const FONTS = [
  { family: 'Allura', label: 'Allura', size: 1.0 },
  { family: 'Great Vibes', label: 'Great Vibes', size: 0.95 },
  { family: 'Dancing Script', label: 'Dancing Script', size: 0.9, weight: 700 },
  { family: 'Alex Brush', label: 'Alex Brush', size: 1.0 },
  { family: 'Sacramento', label: 'Sacramento', size: 0.95 },
  { family: 'Pinyon Script', label: 'Pinyon Script', size: 1.1 },
  { family: 'Parisienne', label: 'Parisienne', size: 1.0 },
  { family: 'Satisfy', label: 'Satisfy', size: 0.85 },
  { family: 'Mrs Saint Delafield', label: 'Mrs Saint Delafield', size: 1.2 },
  { family: 'Kaushan Script', label: 'Kaushan', size: 0.85 },
  { family: 'Yellowtail', label: 'Yellowtail', size: 0.9 },
  { family: 'Tangerine', label: 'Tangerine', size: 1.4, weight: 700 },
  { family: 'Pacifico', label: 'Pacifico', size: 0.8 },
  { family: 'Homemade Apple', label: 'Homemade Apple', size: 0.7 },
  { family: 'Caveat', label: 'Caveat', size: 1.0, weight: 700 },
  { family: 'Cookie', label: 'Cookie', size: 0.95 }
];

export default function Studio() {
  const [mode, setMode] = useState('draw');
  const [color, setColor] = useState('#0f172a');
  const [strokeWidth, setStrokeWidth] = useState(3.5);
  const [smoothing, setSmoothing] = useState(true);
  const [transparent, setTransparent] = useState(true);

  // Draw state lives in Stage via ref to keep React tree light, but we need clear/undo from controls.
  const drawApiRef = useRef(null);
  const [hasDrawing, setHasDrawing] = useState(false);

  // Type state
  const [typedText, setTypedText] = useState('Your Name');
  const [typedFont, setTypedFont] = useState(FONTS[0].family);
  const [typedSize, setTypedSize] = useState(72);

  // Upload state
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadScale, setUploadScale] = useState(100);

  // Subtitle (job title, etc.)
  const [subtitle, setSubtitle] = useState('');
  const [subtitleSize, setSubtitleSize] = useState(14);

  // Crop
  const [cropEnabled, setCropEnabled] = useState(false);
  const [cropRect, setCropRect] = useState({ x: 5, y: 15, w: 90, h: 70 });

  const stageRef = useRef(null);

  const canDownload = useMemo(() => {
    if (mode === 'draw') return hasDrawing;
    if (mode === 'type') return typedText.trim().length > 0;
    if (mode === 'upload') return !!uploadedImage;
    return false;
  }, [mode, hasDrawing, typedText, uploadedImage]);

  const handleClear = useCallback(() => {
    if (mode === 'draw') {
      drawApiRef.current?.clear();
      setHasDrawing(false);
    } else if (mode === 'type') {
      setTypedText('');
    } else if (mode === 'upload') {
      setUploadedImage(null);
    }
    setSubtitle('');
  }, [mode]);

  const handleUndo = useCallback(() => {
    if (mode === 'draw') {
      drawApiRef.current?.undo();
      setHasDrawing(!!drawApiRef.current?.hasContent());
    }
  }, [mode]);

  const handleDownload = useCallback(async (format) => {
    if (!stageRef.current) return;
    await exportSignature({
      format,
      mode,
      stageEl: stageRef.current,
      drawApi: drawApiRef.current,
      color,
      strokeWidth,
      transparent,
      typedText,
      typedFont,
      typedSize,
      uploadedImage,
      uploadScale,
      subtitle,
      subtitleSize,
      cropEnabled,
      cropRect
    });
  }, [mode, color, strokeWidth, transparent, typedText, typedFont, typedSize, uploadedImage, uploadScale, subtitle, subtitleSize, cropEnabled, cropRect]);

  return (
    <>
      <section className="hero">
        <div className="eyebrow">
          <span className="dot" />
          <span>Create your signature in seconds</span>
        </div>
        <h1>
          Sign with <span className="grad">elegance</span>,<br />
          download with confidence.
        </h1>
        <p>
          Draw it. Type it. Upload it. Then customize the color, size, and style to match your brand — everything happens in your browser.
        </p>
      </section>

      <div className="studio">
        <div className="panel">
          <div className="tabs" role="tablist" aria-label="Signature mode">
            <button
              role="tab"
              aria-selected={mode === 'draw'}
              className={`tab ${mode === 'draw' ? 'active' : ''}`}
              onClick={() => setMode('draw')}
            >
              <Icon.Pen /> <span>Draw</span>
            </button>
            <button
              role="tab"
              aria-selected={mode === 'type'}
              className={`tab ${mode === 'type' ? 'active' : ''}`}
              onClick={() => setMode('type')}
            >
              <Icon.Type /> <span>Type</span>
            </button>
            <button
              role="tab"
              aria-selected={mode === 'upload'}
              className={`tab ${mode === 'upload' ? 'active' : ''}`}
              onClick={() => setMode('upload')}
            >
              <Icon.Upload /> <span>Upload</span>
            </button>
          </div>

          <div className="stage">
            <Stage
              ref={stageRef}
              mode={mode}
              color={color}
              strokeWidth={strokeWidth}
              smoothing={smoothing}
              transparent={transparent}
              typedText={typedText}
              typedFont={typedFont}
              typedSize={typedSize}
              uploadedImage={uploadedImage}
              uploadScale={uploadScale}
              subtitle={subtitle}
              subtitleSize={subtitleSize}
              cropEnabled={cropEnabled}
              cropRect={cropRect}
              onCropChange={setCropRect}
              onUploadFile={setUploadedImage}
              registerDrawApi={(api) => { drawApiRef.current = api; }}
              onDrawingChange={setHasDrawing}
            />

            <div className="stage-toolbar">
              <div className="left">
                {mode === 'draw' && (
                  <button className="chip" onClick={handleUndo} aria-label="Undo last stroke">
                    <Icon.Undo /> Undo
                  </button>
                )}
                <button className="chip danger" onClick={handleClear}>
                  <Icon.Trash /> Clear
                </button>
              </div>
              <div className="right">
                <button
                  className={`chip ${cropEnabled ? 'active' : ''}`}
                  onClick={() => setCropEnabled((v) => !v)}
                  style={cropEnabled ? { color: 'var(--text)', borderColor: 'var(--accent)' } : undefined}
                >
                  <Icon.Crop /> {cropEnabled ? 'Crop: On' : 'Crop & Scale'}
                </button>
              </div>
            </div>

            <div className="download-bar">
              <button className="btn-cta" disabled={!canDownload} onClick={() => handleDownload('png')}>
                <Icon.Download /> Download PNG
              </button>
              <button className="btn-ghost" disabled={!canDownload} onClick={() => handleDownload('svg')}>
                <Icon.Code /> SVG
              </button>
              <button className="btn-ghost" disabled={!canDownload} onClick={() => handleDownload('jpg')}>
                <Icon.Image /> JPG
              </button>
            </div>
          </div>
        </div>

        <ControlsPanel
          mode={mode}
          color={color} setColor={setColor}
          colors={COLORS}
          strokeWidth={strokeWidth} setStrokeWidth={setStrokeWidth}
          smoothing={smoothing} setSmoothing={setSmoothing}
          transparent={transparent} setTransparent={setTransparent}
          typedText={typedText} setTypedText={setTypedText}
          typedFont={typedFont} setTypedFont={setTypedFont}
          typedSize={typedSize} setTypedSize={setTypedSize}
          uploadedImage={uploadedImage}
          uploadScale={uploadScale} setUploadScale={setUploadScale}
          subtitle={subtitle} setSubtitle={setSubtitle}
          subtitleSize={subtitleSize} setSubtitleSize={setSubtitleSize}
          fonts={FONTS}
        />
      </div>
    </>
  );
}
