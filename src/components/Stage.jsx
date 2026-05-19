import { forwardRef, useEffect, useImperativeHandle, useRef, useState, useCallback } from 'react';
import { Icon } from './Icons.jsx';
import CropOverlay from './CropOverlay.jsx';

const Stage = forwardRef(function Stage(props, ref) {
  const {
    mode, color, strokeWidth, smoothing, transparent,
    typedText, typedFont, typedSize,
    uploadedImage, uploadScale,
    subtitle, subtitleSize,
    cropEnabled, cropRect, onCropChange,
    onUploadFile,
    registerDrawApi, onDrawingChange
  } = props;

  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // Strokes stored in normalized coordinates (0..1) so we can resize without losing drawing.
  const strokesRef = useRef([]);  // [[{x,y}, ...], ...]
  const currentStrokeRef = useRef(null);
  const drawingRef = useRef(false);
  const [hasContent, setHasContent] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);

  // Resize canvas to displayed size * DPR
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    redrawAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const redrawAll = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (mode !== 'draw') return;

    const w = canvas.width;
    const h = canvas.height;
    const sw = Math.max(1, strokeWidth) * (window.devicePixelRatio || 1);
    ctx.strokeStyle = color;
    ctx.lineWidth = sw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const stroke of strokesRef.current) {
      if (stroke.length < 1) continue;
      drawStroke(ctx, stroke, w, h, smoothing);
    }
  }, [mode, color, strokeWidth, smoothing]);

  // Redraw when style changes
  useEffect(() => { redrawAll(); }, [color, strokeWidth, smoothing, mode, redrawAll]);

  // Watch container resize
  useEffect(() => {
    resizeCanvas();
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(() => resizeCanvas());
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [resizeCanvas]);

  // Expose draw API to parent
  useEffect(() => {
    registerDrawApi?.({
      clear() {
        strokesRef.current = [];
        redrawAll();
        setHasContent(false);
        onDrawingChange?.(false);
      },
      undo() {
        strokesRef.current.pop();
        redrawAll();
        const has = strokesRef.current.length > 0;
        setHasContent(has);
        onDrawingChange?.(has);
      },
      hasContent() {
        return strokesRef.current.length > 0;
      },
      getStrokes() {
        return strokesRef.current;
      }
    });
  }, [registerDrawApi, redrawAll, onDrawingChange]);

  // Pointer handlers (only active in draw mode)
  const getNormPos = (e) => {
    const wrap = wrapRef.current;
    const rect = wrap.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    return { x: cx / rect.width, y: cy / rect.height };
  };

  const onPointerDown = (e) => {
    if (mode !== 'draw' || cropEnabled) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drawingRef.current = true;
    setIsDrawing(true);
    const p = getNormPos(e);
    currentStrokeRef.current = [p];
    strokesRef.current.push(currentStrokeRef.current);
    setHasContent(true);
  };

  const onPointerMove = (e) => {
    if (!drawingRef.current || mode !== 'draw') return;
    const p = getNormPos(e);
    const stroke = currentStrokeRef.current;
    const last = stroke[stroke.length - 1];
    // skip super-close points to keep strokes smooth-ish
    if (last) {
      const dx = (p.x - last.x), dy = (p.y - last.y);
      if (dx * dx + dy * dy < 0.000005) return;
    }
    stroke.push(p);
    redrawAll();
  };

  const onPointerUp = (e) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    setIsDrawing(false);
    currentStrokeRef.current = null;
    onDrawingChange?.(strokesRef.current.length > 0);
  };

  // Expose stage DOM to parent
  useImperativeHandle(ref, () => wrapRef.current, []);

  // Upload handler
  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        onUploadFile?.({ src: ev.target.result, w: img.naturalWidth, h: img.naturalHeight });
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (mode !== 'upload') return;
    handleFile(e.dataTransfer.files?.[0]);
  };
  const [dragOver, setDragOver] = useState(false);

  const typedScale = typedSize; // px font-size at preview

  return (
    <div
      ref={wrapRef}
      className={`canvas-wrap ${transparent ? 'transparent' : ''} ${dragOver ? 'dragging' : ''}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDragOver={(e) => { if (mode === 'upload') { e.preventDefault(); setDragOver(true); } }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
    >
      {/* Baseline guide for draw mode */}
      {mode === 'draw' && (
        <>
          <div className="baseline" />
          <div className="x-mark">×</div>
        </>
      )}

      <canvas
        ref={canvasRef}
        className="canvas-el"
        style={{ pointerEvents: mode === 'draw' && !cropEnabled ? 'auto' : 'none' }}
      />

      {/* Type preview */}
      {mode === 'type' && (
        <div className="type-preview">
          <div
            className="type-text"
            style={{
              fontFamily: `'${typedFont}', cursive`,
              fontSize: `${typedScale}px`,
              color
            }}
          >
            {typedText || <span style={{ color: 'rgba(0,0,0,0.25)' }}>Type your name…</span>}
          </div>
        </div>
      )}

      {/* Upload preview */}
      {mode === 'upload' && uploadedImage && (
        <div className="upload-preview">
          <img
            src={uploadedImage.src}
            alt="Uploaded signature"
            style={{ transform: `scale(${uploadScale / 100})`, transformOrigin: 'center' }}
          />
        </div>
      )}

      {/* Upload zone */}
      {mode === 'upload' && !uploadedImage && (
        <div className="upload-zone" onClick={() => fileInputRef.current?.click()} role="button" tabIndex={0}>
          <div className="uz-inner">
            <Icon.Upload />
            <div className="uz-title">Click or drop an image</div>
            <div className="uz-sub">PNG, JPG, SVG — up to ~5MB</div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </div>
      )}

      {/* Subtitle (job title) */}
      {subtitle && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: '6%',
            textAlign: 'center',
            color: 'rgba(0,0,0,0.55)',
            fontSize: `${subtitleSize}px`,
            fontFamily: "'Inter', sans-serif",
            letterSpacing: '0.04em',
            pointerEvents: 'none',
            padding: '0 6%'
          }}
        >
          {subtitle}
        </div>
      )}

      {/* Empty hint for draw */}
      {mode === 'draw' && !isDrawing && !hasContent && (
        <div className="empty-hint">Sign above the line</div>
      )}

      {/* Crop overlay */}
      {cropEnabled && (
        <CropOverlay rect={cropRect} onChange={onCropChange} />
      )}
    </div>
  );
});

function drawStroke(ctx, stroke, w, h, smoothing) {
  if (stroke.length === 1) {
    const p = stroke[0];
    ctx.beginPath();
    ctx.arc(p.x * w, p.y * h, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fillStyle = ctx.strokeStyle;
    ctx.fill();
    return;
  }
  ctx.beginPath();
  if (smoothing && stroke.length > 2) {
    ctx.moveTo(stroke[0].x * w, stroke[0].y * h);
    for (let i = 1; i < stroke.length - 1; i++) {
      const p0 = stroke[i];
      const p1 = stroke[i + 1];
      const midX = ((p0.x + p1.x) / 2) * w;
      const midY = ((p0.y + p1.y) / 2) * h;
      ctx.quadraticCurveTo(p0.x * w, p0.y * h, midX, midY);
    }
    const last = stroke[stroke.length - 1];
    ctx.lineTo(last.x * w, last.y * h);
  } else {
    ctx.moveTo(stroke[0].x * w, stroke[0].y * h);
    for (let i = 1; i < stroke.length; i++) {
      ctx.lineTo(stroke[i].x * w, stroke[i].y * h);
    }
  }
  ctx.stroke();
}

export default Stage;
