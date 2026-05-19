import { useCallback, useRef } from 'react';

export default function CropOverlay({ rect, onChange }) {
  const dragRef = useRef(null);

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  const onDown = (handle) => (e) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const startRect = { ...rect };
    const parent = e.currentTarget.closest('.canvas-wrap');
    const pBox = parent.getBoundingClientRect();

    const move = (ev) => {
      const dx = ((ev.clientX - startX) / pBox.width) * 100;
      const dy = ((ev.clientY - startY) / pBox.height) * 100;
      let r = { ...startRect };
      if (handle === 'move') {
        r.x = clamp(startRect.x + dx, 0, 100 - startRect.w);
        r.y = clamp(startRect.y + dy, 0, 100 - startRect.h);
      } else {
        if (handle.includes('l')) {
          const nx = clamp(startRect.x + dx, 0, startRect.x + startRect.w - 5);
          r.w = startRect.w + (startRect.x - nx);
          r.x = nx;
        }
        if (handle.includes('r')) {
          r.w = clamp(startRect.w + dx, 5, 100 - startRect.x);
        }
        if (handle.includes('t')) {
          const ny = clamp(startRect.y + dy, 0, startRect.y + startRect.h - 5);
          r.h = startRect.h + (startRect.y - ny);
          r.y = ny;
        }
        if (handle.includes('b')) {
          r.h = clamp(startRect.h + dy, 5, 100 - startRect.y);
        }
      }
      onChange?.(r);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };

  return (
    <div className="crop-overlay">
      <div
        className="crop-box"
        style={{
          left: `${rect.x}%`,
          top: `${rect.y}%`,
          width: `${rect.w}%`,
          height: `${rect.h}%`
        }}
        onPointerDown={onDown('move')}
      >
        <div className="crop-handle tl" onPointerDown={onDown('tl')} />
        <div className="crop-handle tr" onPointerDown={onDown('tr')} />
        <div className="crop-handle bl" onPointerDown={onDown('bl')} />
        <div className="crop-handle br" onPointerDown={onDown('br')} />
      </div>
    </div>
  );
}
