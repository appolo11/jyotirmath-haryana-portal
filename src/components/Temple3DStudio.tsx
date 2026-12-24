import { useCallback, useEffect, useRef, useState } from 'react';
import { STUDIO_PRESETS } from '../data/templeData';

export function Temple3DStudio() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activePreset, setActivePreset] = useState<string>('all');
  const [yaw, setYaw] = useState(0.42);
  const [pitch, setPitch] = useState(0.28);
  const [zoom, setZoom] = useState(1.0);
  const [isAartiMode, setIsAartiMode] = useState(false);

  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const activeTitle =
    STUDIO_PRESETS.find((p) => p.key === activePreset)?.title ??
    'पंचदेव श्रीराम मंदिर — मुख्य शिखर दर्शन';

  const drawTemple3D = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (!w || !h) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const project3D = (x: number, y: number, z: number) => {
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const rx = x * cosY - z * sinY;
      const rz = x * sinY + z * cosY;
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);
      const ry = y * cosP - rz * sinP;
      const fz = y * sinP + rz * cosP;
      const scale = (360 / (420 + fz)) * zoom;
      return { sx: w / 2 + rx * scale, sy: h * 0.62 - ry * scale };
    };

    const drawBox3D = (
      cx: number,
      cy: number,
      cz: number,
      bw: number,
      bh: number,
      bd: number,
      topCol: string,
      sideCol: string,
      frontCol: string
    ) => {
      const hw = bw / 2;
      const hd = bd / 2;
      const pts = [
        project3D(cx - hw, cy, cz - hd),
        project3D(cx + hw, cy, cz - hd),
        project3D(cx + hw, cy, cz + hd),
        project3D(cx - hw, cy, cz + hd),
        project3D(cx - hw, cy + bh, cz - hd),
        project3D(cx + hw, cy + bh, cz - hd),
        project3D(cx + hw, cy + bh, cz + hd),
        project3D(cx - hw, cy + bh, cz + hd),
      ];
      const poly = (idxs: number[], fill: string) => {
        ctx.beginPath();
        idxs.forEach((idx, k) => {
          if (k === 0) ctx.moveTo(pts[idx].sx, pts[idx].sy);
          else ctx.lineTo(pts[idx].sx, pts[idx].sy);
        });
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = 'rgba(59,20,12,0.22)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      };
      poly([0, 1, 5, 4], frontCol);
      poly([1, 2, 6, 5], sideCol);
      poly([2, 3, 7, 6], frontCol);
      poly([3, 0, 4, 7], sideCol);
      poly([4, 5, 6, 7], topCol);
    };

    // Sky gradient (Day vs Sandhya Aarti)
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (isAartiMode) {
      sky.addColorStop(0, '#0F172A');
      sky.addColorStop(0.55, '#4A190D');
      sky.addColorStop(1, '#B84718');
    } else {
      sky.addColorStop(0, '#1D3557');
      sky.addColorStop(0.6, '#457B9D');
      sky.addColorStop(1, '#F1FAEE');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Sun / Moon Glow
    const orbX = w * 0.78;
    const orbY = isAartiMode ? h * 0.28 : h * 0.22;
    const glow = ctx.createRadialGradient(orbX, orbY, 6, orbX, orbY, 90);
    glow.addColorStop(0, isAartiMode ? 'rgba(253,224,71,0.9)' : 'rgba(255,250,220,0.95)');
    glow.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(orbX, orbY, 90, 0, Math.PI * 2);
    ctx.fill();

    // 51-Acre Green Plinth & Courtyard
    drawBox3D(0, -16, 0, 320, 16, 260, isAartiMode ? '#2D4A22' : '#4D7C0F', '#365314', '#3F6212');
    // Pink Sandstone Jagati Platform
    drawBox3D(0, 0, 0, 170, 18, 130, '#E8A88A', '#C97B5A', '#D98E6E');
    // Mandapa Halls
    drawBox3D(-45, 18, 0, 56, 36, 70, '#F0B699', '#C87856', '#DF9574');
    drawBox3D(45, 18, 0, 56, 36, 70, '#F0B699', '#C87856', '#DF9574');
    // Main Garbhagriha & Tiered 161 FT Nagara Shikhara
    drawBox3D(0, 18, 0, 68, 46, 68, '#F2BCA1', '#C4704D', '#DE8F6D');
    drawBox3D(0, 64, 0, 52, 34, 52, '#F4C4AA', '#C4704D', '#DE8F6D');
    drawBox3D(0, 98, 0, 36, 30, 36, '#F4C4AA', '#BD6845', '#D98764');
    drawBox3D(0, 128, 0, 22, 24, 22, '#F7CFB8', '#BD6845', '#D98764');
    // Golden Amalaka & Kalash + Saffron Flag
    drawBox3D(0, 152, 0, 12, 12, 12, '#FDE047', '#CA8A04', '#EAB308');

    const flagBase = project3D(0, 164, 0);
    const flagTop = project3D(0, 192, 0);
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(flagBase.sx, flagBase.sy);
    ctx.lineTo(flagTop.sx, flagTop.sy);
    ctx.stroke();

    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.moveTo(flagTop.sx, flagTop.sy);
    ctx.lineTo(flagTop.sx + 24, flagTop.sy + 7);
    ctx.lineTo(flagTop.sx, flagTop.sy + 14);
    ctx.closePath();
    ctx.fill();

    // Side Sub-Shrines & Gurukul Wings
    drawBox3D(-115, 0, -65, 48, 30, 48, '#E6A384', '#B96A49', '#D28260');
    drawBox3D(115, 0, -65, 48, 30, 48, '#E6A384', '#B96A49', '#D28260');

    // Aarti Warm Diyas Glow
    if (isAartiMode) {
      [
        [-55, 22, 40],
        [0, 22, 48],
        [55, 22, 40],
      ].forEach(([x, y, z]) => {
        const p = project3D(x, y, z);
        const g = ctx.createRadialGradient(p.sx, p.sy, 2, p.sx, p.sy, 26);
        g.addColorStop(0, 'rgba(253,224,71,0.95)');
        g.addColorStop(1, 'rgba(249,115,22,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 26, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }, [yaw, pitch, zoom, isAartiMode]);

  useEffect(() => {
    drawTemple3D();
    const onResize = () => drawTemple3D();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [drawTemple3D]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      setYaw((prev) => prev + dx * 0.008);
      setPitch((prev) => Math.max(0.08, Math.min(0.68, prev + dy * 0.006)));
    };
    const onPointerUp = () => {
      dragRef.current.active = false;
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const applyPreset = (key: string) => {
    const p = STUDIO_PRESETS.find((x) => x.key === key);
    if (!p) return;
    setActivePreset(key);
    setYaw(p.yaw);
    setPitch(p.pitch);
    setZoom(p.zoom);
    setIsAartiMode(p.aarti);
  };

  const adjustZoom = (delta: number) => {
    setZoom((prev) => Math.max(0.7, Math.min(1.5, Number((prev + delta).toFixed(2)))));
  };

  return (
    <section id="temple-3d" className="jsh-section jsh-section-sand">
      <div className="jsh-container">
        <div className="jsh-section-header">
          <span className="jsh-pill-badge">🏛️ INTERACTIVE 3D ARCHITECTURAL STUDIO</span>
          <h2 className="jsh-section-title">
            पंचदेव श्रीराम मंदिर <span>3D मॉडल दर्शन स्टूडियो</span>
          </h2>
          <p className="jsh-section-sub">
            <strong>लोलार्क एसोसिएट्स, काशी</strong> द्वारा परिकल्पित उत्तर भारतीय नागर वास्तुशैली (गुलाबी बलुआ पत्थर, 161 फीट मुख्य शिखर, 51 एकड़)। माउस/टच से घुमाएँ या कैमरा कोण चुनें।
          </p>
        </div>

        <div className="jsh-pill-group justify-center mb-5">
          {STUDIO_PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              className={`jsh-filter-pill ${activePreset === p.key ? 'active' : ''}`}
              onClick={() => applyPreset(p.key)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="jsh-studio-canvas-wrap">
          <canvas
            ref={canvasRef}
            className="jsh-temple-canvas"
            onPointerDown={(e) => {
              dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
            }}
          />
          <div className="jsh-studio-overlay-top">
            <div className="jsh-studio-badge">
              🖱️ ड्रैग कर 360° घुमाएँ • ज़ूम: {Math.round(zoom * 100)}%
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="jsh-studio-badge cursor-pointer"
                onClick={() => adjustZoom(0.12)}
              >
                ➕ ज़ूम
              </button>
              <button
                type="button"
                className="jsh-studio-badge cursor-pointer"
                onClick={() => adjustZoom(-0.12)}
              >
                ➖ आउट
              </button>
              <button
                type="button"
                className="jsh-studio-badge cursor-pointer"
                onClick={() => setIsAartiMode((prev) => !prev)}
              >
                {isAartiMode ? '☀️ दिवस दर्शन मोड' : '🌅 संध्या आरती मोड'}
              </button>
            </div>
          </div>
          <div className="jsh-studio-overlay-bottom">
            <div className="jsh-studio-caption">
              <div className="font-extrabold text-[15px]">{activeTitle}</div>
              <div className="text-[12px] text-[var(--gold-light)]">
                नागर वास्तुशैली • गुलाबी बलुआ पत्थर • 51 एकड़ संकुल
              </div>
            </div>
            <div className="jsh-studio-caption text-center">
              <div className="text-[18px] font-extrabold text-[var(--gold-light)]">161 FT</div>
              <div className="text-[11px]">शिखर ऊँचाई</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
