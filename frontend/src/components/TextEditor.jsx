import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Stage, Layer, Image as KonvaImage, Text, Rect, Line, Transformer } from 'react-konva';
import {
  ArrowLeft, Download, RefreshCw, Loader2, Move,
  ChevronDown, ChevronRight, ChevronLeft, Type, Palette, Layout,
  AlignLeft, AlignCenter, AlignRight,
  Lock, Unlock, Wand2, ShieldCheck, Plus, ImageIcon,
} from 'lucide-react';
import { generateAdCopy } from '../lib/grok';
import { TEXT_PRESETS, PRESET_NAMES } from '../lib/textStyles';
import { toast } from '../components/ui/Toast';

const CANVAS_SIZE = 512;
const SAFE_MARGIN = 38; // ~7.5% of 512 — standard social safe zone

// ─── Image loader ──────────────────────────────────────────────────────────────
function useImage(src) {
  const [image, setImage] = useState(null);
  useEffect(() => {
    if (!src) return;
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setImage(img);
    img.onerror = () => {
      const img2 = new window.Image();
      img2.onload = () => setImage(img2);
      img2.src = src;
    };
    img.src = src;
  }, [src]);
  return image;
}

// ─── Inline editor ─────────────────────────────────────────────────────────────
// Positioned in the pre-scale coordinate space (0-512). The parent div already
// applies CSS transform: scale(), so coordinates here must NOT be multiplied by scale.
function InlineEditor({ value, position, fontSize, fontFamily, color, onDone }) {
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus(); ref.current?.select(); }, []);
  return (
    <textarea
      ref={ref}
      defaultValue={value}
      onBlur={(e) => onDone(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onDone(e.target.value); }
        if (e.key === 'Escape') onDone(value);
      }}
      style={{
        position: 'absolute',
        top: position.y,
        left: position.x,
        fontSize: fontSize,
        fontFamily,
        color,
        background: 'rgba(0,0,0,0.88)',
        border: '2px solid #d0e17a',
        borderRadius: 6,
        padding: '4px 8px',
        minWidth: 180,
        maxWidth: CANVAS_SIZE - position.x - 8,
        resize: 'horizontal',
        outline: 'none',
        zIndex: 999,
        lineHeight: 1.2,
        overflow: 'hidden',
      }}
      rows={2}
    />
  );
}

// ─── Collapsible Section ────────────────────────────────────────────────────────
function Section({ title, icon: Icon, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-white/5">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between py-3 px-4 text-xs text-zinc-400 hover:text-white uppercase tracking-widest font-semibold transition-colors"
      >
        <span className="flex items-center gap-2">
          {Icon && <Icon className="w-3.5 h-3.5" />}
          {title}
        </span>
        {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
      </button>
      {open && <div className="px-4 pb-4 space-y-3">{children}</div>}
    </div>
  );
}

// ─── Control helpers ────────────────────────────────────────────────────────────
function Slider({ label, value, min, max, step = 1, onChange, unit = '' }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-zinc-500 w-20 shrink-0">{label}</span>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 h-1 accent-[#d0e17a] bg-zinc-700 rounded-full cursor-pointer"
      />
      <span className="text-xs text-zinc-400 w-10 text-right font-mono">{value}{unit}</span>
    </div>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-zinc-300">{label}</span>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-9 h-5 rounded-full transition-colors ${checked ? 'bg-[#d0e17a]' : 'bg-white/10'}`}
      >
        <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${checked ? 'left-4' : 'left-0.5'}`} />
      </button>
    </div>
  );
}

// ─── Position builders ──────────────────────────────────────────────────────────
function buildPositions(placement, headlineFontSize, subtitleFontSize, ctaFontSize) {
  const hl = headlineFontSize;
  const sl = subtitleFontSize;
  const cl = ctaFontSize;
  const gap = 8;

  switch (placement) {
    case 'top-center':
      return {
        headline: { x: 0, y: 28,                       width: CANVAS_SIZE, align: 'center' },
        subtitle: { x: 0, y: 28 + hl + gap,            width: CANVAS_SIZE, align: 'center' },
        cta:      { x: 0, y: 28 + hl + sl + gap * 2,   width: CANVAS_SIZE, align: 'center' },
      };
    case 'center':
      return {
        headline: { x: 0, y: CANVAS_SIZE / 2 - hl - gap,     width: CANVAS_SIZE, align: 'center' },
        subtitle: { x: 0, y: CANVAS_SIZE / 2 + gap,           width: CANVAS_SIZE, align: 'center' },
        cta:      { x: 0, y: CANVAS_SIZE / 2 + sl + gap * 2,  width: CANVAS_SIZE, align: 'center' },
      };
    case 'top-left':
      return {
        headline: { x: 28, y: 28,                      width: CANVAS_SIZE - 56, align: 'left' },
        subtitle: { x: 28, y: 28 + hl + gap,           width: CANVAS_SIZE - 56, align: 'left' },
        cta:      { x: 28, y: 28 + hl + sl + gap * 2,  width: CANVAS_SIZE - 56, align: 'left' },
      };
    case 'bottom-left': {
      const base = CANVAS_SIZE - hl - sl - cl - gap * 2 - 28;
      return {
        headline: { x: 28, y: base,                     width: CANVAS_SIZE - 56, align: 'left' },
        subtitle: { x: 28, y: base + hl + gap,          width: CANVAS_SIZE - 56, align: 'left' },
        cta:      { x: 28, y: base + hl + sl + gap * 2, width: CANVAS_SIZE - 56, align: 'left' },
      };
    }
    case 'bottom-center':
    default: {
      const base = CANVAS_SIZE - hl - sl - cl - gap * 2 - 28;
      return {
        headline: { x: 0, y: base,                     width: CANVAS_SIZE, align: 'center' },
        subtitle: { x: 0, y: base + hl + gap,          width: CANVAS_SIZE, align: 'center' },
        cta:      { x: 0, y: base + hl + sl + gap * 2, width: CANVAS_SIZE, align: 'center' },
      };
    }
  }
}

const FONT_OPTIONS = ['Bebas Neue', 'Oswald', 'Montserrat', 'Poppins', 'Playfair Display', 'Raleway', 'Space Grotesk', 'Inter'];
const WEIGHT_OPTIONS = [{ value: 'normal', label: 'Regular' }, { value: 'bold', label: 'Bold' }, { value: '900', label: 'Black' }];

const LAYOUT_PRESETS = [
  { id: 'bottom-center', label: 'Bottom CTA',      desc: 'Classic ad layout' },
  { id: 'top-center',    label: 'Top Hero',        desc: 'Headline-first' },
  { id: 'center',        label: 'Center Promo',    desc: 'Centered overlay' },
  { id: 'bottom-left',   label: 'Story Layout',    desc: 'Left-aligned bottom' },
  { id: 'top-left',      label: 'Instagram Ad',    desc: 'Left-aligned top' },
];

// ─── Main Component ─────────────────────────────────────────────────────────────
export default function TextEditor({ imageUrl, marketingAngle, productDescription, brandSettings, initialAdCopy, initialPlacement, onClose, onSave }) {
  const bgImage = useImage(imageUrl);
  const stageRef = useRef(null);
  const canvasAreaRef = useRef(null);
  const logoFileRef = useRef(null);

  // Panel slide state
  const [panelOpen, setPanelOpen] = useState(true);

  // Logo overlay state
  const [logoOverlayUrl, setLogoOverlayUrl] = useState(null);
  const logoOverlayImage = useImage(logoOverlayUrl);
  const [logoOverlayPos, setLogoOverlayPos] = useState({ x: 20, y: 20, width: 120, height: 60 });
  const [logoOverlayOpacity, setLogoOverlayOpacity] = useState(90);

  const [canvasScale, setCanvasScale] = useState(1);
  useEffect(() => {
    const update = () => {
      if (!canvasAreaRef.current) return;
      const { width, height } = canvasAreaRef.current.getBoundingClientRect();
      const maxFit = Math.min(width - 48, height - 48);
      setCanvasScale(Math.max(0.4, maxFit / CANVAS_SIZE));
    };
    update();
    const ro = new ResizeObserver(update);
    if (canvasAreaRef.current) ro.observe(canvasAreaRef.current);
    window.addEventListener('resize', update);
    return () => { ro.disconnect(); window.removeEventListener('resize', update); };
  }, []);

  // ── Ad copy ──
  const [adCopy, setAdCopy] = useState({
    headline: initialAdCopy?.headline || '',
    subtitle: initialAdCopy?.subtitle || '',
    cta: initialAdCopy?.cta || '',
  });
  const [isGenerating, setIsGenerating] = useState(false);

  // ── Typography ──
  const [headlineFont, setHeadlineFont] = useState('Bebas Neue');
  const [fontWeight, setFontWeight] = useState('bold');
  const [fontSize, setFontSize] = useState(64);
  const [letterSpacingVal, setLetterSpacingVal] = useState(3);
  const [uppercaseEnabled, setUppercaseEnabled] = useState(true);

  // ── Color & Style ──
  const [headlineColor, setHeadlineColor] = useState('#ffffff');
  const [shadowEnabled, setShadowEnabled] = useState(false);
  const [shadowStrength, setShadowStrength] = useState(18);

  // ── Scrim / background ──
  const [scrimOpacity, setScrimOpacity] = useState(70);
  const [scrimColor, setScrimColor] = useState('#000000');

  // ── Text background box ──
  const [textBgEnabled, setTextBgEnabled] = useState(false);
  const [textBgColor, setTextBgColor] = useState('#000000');
  const [textBgOpacity, setTextBgOpacity] = useState(60);
  const [textBgShape, setTextBgShape] = useState('rounded'); // rect | rounded | pill

  // ── Features ──
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [layerLocked, setLayerLocked] = useState({ headline: false, subtitle: false, cta: false });

  // ── Positions ──
  const [positions, setPositions] = useState(() =>
    buildPositions('bottom-center', 64, 22, 18)
  );

  // ── Advanced ──
  const [shadowBlurVal, setShadowBlurVal] = useState(18);
  const [shadowOffsetX, setShadowOffsetX] = useState(2);
  const [shadowOffsetY, setShadowOffsetY] = useState(4);
  const [outlineEnabled, setOutlineEnabled] = useState(false);
  const [outlineWidth, setOutlineWidth] = useState(3);

  // ── Per-layer typography ──
  const [subtitleFontSize, setSubtitleFontSize] = useState(22);
  const [subtitleColor, setSubtitleColor] = useState('#cccccc');
  const [subtitleWeight, setSubtitleWeight] = useState('normal');
  const [subtitleLetterSpacing, setSubtitleLetterSpacing] = useState(1);
  const [ctaFontSize, setCtaFontSize] = useState(18);
  const [ctaColor, setCtaColor] = useState('#d0e17a');
  const [ctaWeight, setCtaWeight] = useState('bold');
  const [ctaLetterSpacing, setCtaLetterSpacing] = useState(2);
  const [activeTypoTab, setActiveTypoTab] = useState('headline');

  // ── Inline editing ──
  const [editing, setEditing] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const transformerRef = useRef(null);

  // ── Brand logo layer ──
  const [logoText, setLogoText] = useState(brandSettings?.logoText || 'BRAND');
  const [logoPos, setLogoPos] = useState({ x: 20, y: CANVAS_SIZE - 52 });
  const [logoFontSize, setLogoFontSize] = useState(28);
  const [logoColor, setLogoColor] = useState('#ffffff');
  const [logoLetterSpacing, setLogoLetterSpacing] = useState(4);
  const [logoOpacity, setLogoOpacity] = useState(80);
  const [logoVisible, setLogoVisible] = useState(true);
  const [logoLocked, setLogoLocked] = useState(false);
  const [logoBold, setLogoBold] = useState(true);

  // Attach Konva Transformer to the selected node
  useEffect(() => {
    if (!transformerRef.current || !stageRef.current) return;
    if (selectedId) {
      const node = stageRef.current.findOne('#' + selectedId);
      if (node) {
        transformerRef.current.nodes([node]);
        transformerRef.current.getLayer()?.batchDraw();
      }
    } else {
      transformerRef.current.nodes([]);
      transformerRef.current.getLayer()?.batchDraw();
    }
  }, [selectedId]);

  // ── Groq API call ──
  const requestAdCopy = useCallback(async () => {
    setIsGenerating(true);
    try {
      const result = await generateAdCopy({
        productDescription: productDescription || 'a premium consumer product',
        marketingAngle,
        brandMood: brandSettings?.mood || 'bold and modern',
        brandColors: brandSettings?.colors?.map(c => c.hex) || ['#ffffff'],
      });

      setAdCopy({ headline: result.headline, subtitle: result.subtitle, cta: result.cta });

      const p = PRESET_NAMES.includes(result.style.preset) ? result.style.preset : 'bold-modern';
      const presetCfg = TEXT_PRESETS[p];
      setHeadlineFont(result.style.font || presetCfg.headlineFontFamily);
      setHeadlineColor(result.style.color || '#ffffff');
      setFontSize(presetCfg.headlineFontSize);
      setLetterSpacingVal(presetCfg.headlineLetterSpacing ?? 3);

      const placement = result.style.placement || 'bottom-center';
      setPositions(buildPositions(placement, presetCfg.headlineFontSize, presetCfg.subtitleFontSize, presetCfg.ctaFontSize));

      const eff = result.style.effect || 'shadow';
      setShadowEnabled(eff !== 'clean');
      if (eff === 'stroke') { setOutlineEnabled(true); setShadowEnabled(false); }
    } catch {
      toast.error('API Error', 'Failed to generate copy.');
    } finally {
      setIsGenerating(false);
    }
  }, [productDescription, marketingAngle, brandSettings]);

  // If we have initial ad copy from the card, apply its style preset.
  // Only call the API if no initial copy was passed.
  useEffect(() => {
    if (initialAdCopy) {
      // Use the card's actual placement (from VariantsView PLACEMENTS cycling)
      // so the editor matches exactly what the user saw on the card
      const placement = initialPlacement || initialAdCopy?.style?.placement || 'bottom-center';

      if (initialAdCopy.style) {
        const p = PRESET_NAMES.includes(initialAdCopy.style.preset) ? initialAdCopy.style.preset : 'bold-modern';
        const presetCfg = TEXT_PRESETS[p];
        setHeadlineFont(initialAdCopy.style.font || presetCfg.headlineFontFamily);
        setHeadlineColor(initialAdCopy.style.color || '#ffffff');
        setFontSize(presetCfg.headlineFontSize);
        setLetterSpacingVal(presetCfg.headlineLetterSpacing ?? 3);

        const eff = initialAdCopy.style.effect || 'shadow';
        setShadowEnabled(eff !== 'clean');
        if (eff === 'stroke') { setOutlineEnabled(true); setShadowEnabled(false); }
      } else {
        // No style from Groq — use card defaults (Bebas Neue, bold-modern)
        setHeadlineFont('Bebas Neue');
        setHeadlineColor('#ffffff');
        setFontSize(64);
        setLetterSpacingVal(3);
        setShadowEnabled(true);
      }

      setPositions(buildPositions(placement, fontSize, subtitleFontSize, ctaFontSize));
    } else {
      // No initial copy at all — generate fresh from API
      requestAdCopy();
    }
  }, []);

  // ── Auto contrast ──
  const handleAutoContrast = () => {
    // Simply pick white or a dark color based on scrim opacity
    setHeadlineColor(scrimOpacity > 40 ? '#ffffff' : '#111111');
    toast.success('Auto Contrast', 'Text color adjusted for readability.');
  };

  // ── Export ──
  const handleExport = () => {
    const stage = stageRef.current;
    if (!stage) return;
    const dataUrl = stage.toDataURL({ pixelRatio: 2, mimeType: 'image/png' });
    // Download file
    const link = document.createElement('a');
    link.download = `aurex-ad-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
    // Send result back to variant card so preview updates
    if (onSave) onSave(dataUrl);
    toast.success('Exported', 'Ad downloaded and preview updated.');
  };

  // ── Inline text edit ──
  const startEditing = (field, text, pos, fs, ff, color) => {
    setSelectedId(null); // hide transformer while editing inline
    setEditing({ field, text, pos: { x: pos.x, y: pos.y }, fontSize: fs, fontFamily: ff, color });
  };
  const finishEditing = (value) => {
    if (editing) {
      if (editing.field === 'logo') setLogoText(value);
      else setAdCopy(prev => ({ ...prev, [editing.field]: value }));
    }
    setEditing(null);
  };

  // Handle Transformer resize — updates text node width, resets scale
  const handleTransformEnd = (field) => (e) => {
    const node = e.target;
    const newWidth = Math.max(60, node.width() * node.scaleX());
    node.scaleX(1);
    node.scaleY(1);
    setPositions(p => ({ ...p, [field]: { ...p[field], x: node.x(), y: node.y(), width: newWidth } }));
  };

  // ── Layout preset switcher ──
  const applyLayout = (placementId) => {
    setPositions(buildPositions(placementId, fontSize, subtitleFontSize, ctaFontSize));
  };

  // ── Effect props for Konva Text ──
  const effectProps = {
    shadowEnabled: shadowEnabled,
    shadowColor: 'rgba(0,0,0,0.9)',
    shadowBlur: shadowBlurVal,
    shadowOffsetX: shadowOffsetX,
    shadowOffsetY: shadowOffsetY,
    stroke: outlineEnabled ? '#000000' : null,
    strokeWidth: outlineEnabled ? outlineWidth : 0,
  };

  // Scrim color parse → rgba
  const parseHexOpacity = (hex, opacityPct) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${opacityPct / 100})`;
  };

  // Text bg opacity
  const textBgFill = parseHexOpacity(textBgColor, textBgOpacity);
  const textBgCornerRadius = textBgShape === 'pill' ? 50 : textBgShape === 'rounded' ? 10 : 0;

  // Height of stacked text block
  const textBlockHeight = fontSize * 1.2 + 22 * 1.2 + 18 * 1.2 + 20;

  const displayText = (text) => uppercaseEnabled ? text.toUpperCase() : text;

  return (
    <div className="fixed inset-0 z-50 bg-[#0a0a0a] flex flex-col overflow-hidden">

      {/* ── Top bar ── */}
      <div className="flex items-center px-5 py-2.5 border-b border-white/10 bg-[#111] shrink-0 relative min-h-[52px]">
        <button
          onClick={onClose}
          className="flex items-center gap-2 px-4 py-1.5 bg-[#d0e17a] hover:bg-[#bfd45e] active:scale-95 text-black font-bold text-sm rounded-xl transition-all shadow-lg shadow-[#d0e17a]/20 z-10"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="flex items-center gap-3">
            <h2 className="text-white font-semibold text-sm tracking-wide">Text Overlay Editor</h2>
            <span className="text-xs bg-white/5 border border-white/10 text-zinc-400 px-2 py-0.5 rounded-full pointer-events-auto">
              {marketingAngle}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto z-10">
          <button
            onClick={requestAdCopy}
            disabled={isGenerating}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs text-zinc-300 transition-colors disabled:opacity-40"
          >
            {isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
            Regenerate
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-[#d0e17a] hover:bg-[#bfd45e] active:scale-95 text-black rounded-xl text-xs font-bold transition-all shadow-lg shadow-[#d0e17a]/20"
          >
            <Download className="w-3 h-3" /> Save PNG
          </button>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* Canvas */}
        <div ref={canvasAreaRef} className="flex-1 flex items-center justify-center bg-[#0d0d0d] relative">
          {isGenerating && (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-black/70 backdrop-blur-sm">
              <Loader2 className="w-9 h-9 text-[#d0e17a] animate-spin mb-3" />
              <p className="text-white font-semibold">AI crafting your copy…</p>
              <p className="text-zinc-500 text-sm mt-1">Choosing font, style &amp; layout</p>
            </div>
          )}

          <div
            className="relative"
            style={{ width: CANVAS_SIZE, height: CANVAS_SIZE, transform: `scale(${canvasScale})`, transformOrigin: 'center center' }}
          >
            <Stage ref={stageRef} width={CANVAS_SIZE} height={CANVAS_SIZE}>
              <Layer>
                {/* Background — click to deselect */}
                {bgImage
                  ? <KonvaImage image={bgImage} width={CANVAS_SIZE} height={CANVAS_SIZE} onClick={() => setSelectedId(null)} />
                  : <Rect width={CANVAS_SIZE} height={CANVAS_SIZE} fill="#1a1a1a" onClick={() => setSelectedId(null)} />
                }

                {/* Dynamic scrim */}
                <Rect
                  width={CANVAS_SIZE}
                  height={textBlockHeight + 60}
                  y={CANVAS_SIZE - textBlockHeight - 60}
                  fillLinearGradientStartPoint={{ x: 0, y: 0 }}
                  fillLinearGradientEndPoint={{ x: 0, y: textBlockHeight + 60 }}
                  fillLinearGradientColorStops={[
                    0, 'rgba(0,0,0,0)',
                    1, parseHexOpacity(scrimColor, scrimOpacity),
                  ]}
                />

                {/* Text background box (behind headline group) */}
                {textBgEnabled && (
                  <Rect
                    x={positions.headline.x + 8}
                    y={positions.headline.y - 8}
                    width={(positions.headline.width || CANVAS_SIZE) - 16}
                    height={textBlockHeight + 16}
                    fill={textBgFill}
                    cornerRadius={textBgCornerRadius}
                  />
                )}

                {/* HEADLINE */}
                {adCopy.headline && !editing && (
                  <Text
                    id="headline"
                    text={displayText(adCopy.headline)}
                    x={positions.headline.x}
                    y={positions.headline.y}
                    width={positions.headline.width}
                    align={positions.headline.align}
                    fontFamily={headlineFont}
                    fontSize={fontSize}
                    fontStyle={fontWeight}
                    letterSpacing={letterSpacingVal}
                    fill={headlineColor}
                    {...effectProps}
                    draggable={!layerLocked.headline}
                    onClick={() => !layerLocked.headline && setSelectedId('headline')}
                    onDragEnd={(e) => setPositions(p => ({ ...p, headline: { ...p.headline, x: e.target.x(), y: e.target.y() } }))}
                    onTransformEnd={handleTransformEnd('headline')}
                    onDblClick={() => !layerLocked.headline && startEditing('headline', adCopy.headline, positions.headline, fontSize, headlineFont, headlineColor)}
                    onMouseEnter={(e) => { if (!layerLocked.headline) e.target.getStage().container().style.cursor = 'move'; }}
                    onMouseLeave={(e) => { e.target.getStage().container().style.cursor = 'default'; }}
                  />
                )}

                {/* SUBTITLE */}
                {adCopy.subtitle && !editing && (
                  <Text
                    id="subtitle"
                    text={displayText(adCopy.subtitle)}
                    x={positions.subtitle.x}
                    y={positions.subtitle.y}
                    width={positions.subtitle.width}
                    align={positions.subtitle.align}
                    fontFamily={headlineFont}
                    fontSize={subtitleFontSize}
                    fontStyle={subtitleWeight}
                    letterSpacing={subtitleLetterSpacing}
                    fill={subtitleColor}
                    {...effectProps}
                    draggable={!layerLocked.subtitle}
                    onClick={() => !layerLocked.subtitle && setSelectedId('subtitle')}
                    onDragEnd={(e) => setPositions(p => ({ ...p, subtitle: { ...p.subtitle, x: e.target.x(), y: e.target.y() } }))}
                    onTransformEnd={handleTransformEnd('subtitle')}
                    onDblClick={() => !layerLocked.subtitle && startEditing('subtitle', adCopy.subtitle, positions.subtitle, subtitleFontSize, headlineFont, subtitleColor)}
                    onMouseEnter={(e) => { if (!layerLocked.subtitle) e.target.getStage().container().style.cursor = 'move'; }}
                    onMouseLeave={(e) => { e.target.getStage().container().style.cursor = 'default'; }}
                  />
                )}

                {/* CTA */}
                {adCopy.cta && !editing && (
                  <Text
                    id="cta"
                    text={displayText(adCopy.cta)}
                    x={positions.cta.x}
                    y={positions.cta.y}
                    width={positions.cta.width}
                    align={positions.cta.align}
                    fontFamily={headlineFont}
                    fontSize={ctaFontSize}
                    fontStyle={ctaWeight}
                    fill={ctaColor}
                    letterSpacing={ctaLetterSpacing}
                    {...effectProps}
                    draggable={!layerLocked.cta}
                    onClick={() => !layerLocked.cta && setSelectedId('cta')}
                    onDragEnd={(e) => setPositions(p => ({ ...p, cta: { ...p.cta, x: e.target.x(), y: e.target.y() } }))}
                    onTransformEnd={handleTransformEnd('cta')}
                    onDblClick={() => !layerLocked.cta && startEditing('cta', adCopy.cta, positions.cta, ctaFontSize, headlineFont, ctaColor)}
                    onMouseEnter={(e) => { if (!layerLocked.cta) e.target.getStage().container().style.cursor = 'move'; }}
                    onMouseLeave={(e) => { e.target.getStage().container().style.cursor = 'default'; }}
                  />
                )}

                {/* Brand logo / wordmark layer — fully interactive */}
                {logoVisible && !editing && (
                  <Text
                    id="logo"
                    text={logoText.toUpperCase()}
                    x={logoPos.x}
                    y={logoPos.y}
                    fontFamily={headlineFont}
                    fontSize={logoFontSize}
                    fontStyle={logoBold ? 'bold' : 'normal'}
                    letterSpacing={logoLetterSpacing}
                    fill={logoColor}
                    opacity={logoOpacity / 100}
                    shadowEnabled
                    shadowColor="rgba(0,0,0,0.8)"
                    shadowBlur={8}
                    shadowOffsetY={2}
                    draggable={!logoLocked}
                    onClick={() => !logoLocked && setSelectedId('logo')}
                    onDragEnd={(e) => setLogoPos({ x: e.target.x(), y: e.target.y() })}
                    onTransformEnd={(e) => {
                      const node = e.target;
                      setLogoFontSize(v => Math.max(10, Math.round(v * node.scaleX())));
                      node.scaleX(1); node.scaleY(1);
                      setLogoPos({ x: node.x(), y: node.y() });
                    }}
                    onDblClick={() => !logoLocked && startEditing('logo', logoText, logoPos, logoFontSize, headlineFont, logoColor)}
                    onMouseEnter={(e) => { if (!logoLocked) e.target.getStage().container().style.cursor = 'move'; }}
                    onMouseLeave={(e) => { e.target.getStage().container().style.cursor = 'default'; }}
                  />
                )}

                {/* Logo image overlay (uploaded via + button) */}
                {logoOverlayImage && (
                  <KonvaImage
                    image={logoOverlayImage}
                    x={logoOverlayPos.x}
                    y={logoOverlayPos.y}
                    width={logoOverlayPos.width}
                    height={logoOverlayPos.height}
                    opacity={logoOverlayOpacity / 100}
                    draggable
                    onDragEnd={(e) => setLogoOverlayPos(p => ({ ...p, x: e.target.x(), y: e.target.y() }))}
                    onMouseEnter={(e) => { e.target.getStage().container().style.cursor = 'move'; }}
                    onMouseLeave={(e) => { e.target.getStage().container().style.cursor = 'default'; }}
                  />
                )}

                {/* Safe zone guides */}
                {showSafeZone && [
                  [SAFE_MARGIN, SAFE_MARGIN, CANVAS_SIZE - SAFE_MARGIN, SAFE_MARGIN],
                  [CANVAS_SIZE - SAFE_MARGIN, SAFE_MARGIN, CANVAS_SIZE - SAFE_MARGIN, CANVAS_SIZE - SAFE_MARGIN],
                  [CANVAS_SIZE - SAFE_MARGIN, CANVAS_SIZE - SAFE_MARGIN, SAFE_MARGIN, CANVAS_SIZE - SAFE_MARGIN],
                  [SAFE_MARGIN, CANVAS_SIZE - SAFE_MARGIN, SAFE_MARGIN, SAFE_MARGIN],
                ].map((pts, i) => (
                  <Line
                    key={i}
                    points={pts}
                    stroke="#d0e17a"
                    strokeWidth={1}
                    dash={[6, 4]}
                    opacity={0.6}
                  />
                ))}

                {/* Resize transformer */}
                <Transformer
                  ref={transformerRef}
                  enabledAnchors={['middle-left', 'middle-right']}
                  rotateEnabled={false}
                  borderStroke="#d0e17a"
                  borderStrokeWidth={1.5}
                  anchorFill="#d0e17a"
                  anchorStroke="#fff"
                  anchorSize={9}
                  anchorCornerRadius={2}
                />
              </Layer>
            </Stage>

            {editing && (
              <InlineEditor
                value={editing.text}
                position={editing.pos}
                fontSize={editing.fontSize}
                fontFamily={editing.fontFamily}
                color={editing.color}
                onDone={finishEditing}
              />
            )}
          </div>

          <p className="absolute bottom-3 left-0 right-0 text-center text-[11px] text-zinc-700 pointer-events-none select-none">
            <Move className="inline w-3 h-3 mr-1" />Drag · Double-click to edit
          </p>
        </div>

        {/* ── Figma-style right panel (slideable) ── */}
        {/* Toggle tab */}
        <button
          onClick={() => setPanelOpen(o => !o)}
          className="shrink-0 self-stretch flex items-center justify-center w-5 bg-[#111] border-l border-white/10 hover:bg-white/5 transition-colors z-10"
          title={panelOpen ? 'Collapse panel' : 'Expand panel'}
        >
          {panelOpen
            ? <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
            : <ChevronLeft className="w-3.5 h-3.5 text-zinc-500" />
          }
        </button>

        <div
          className={`shrink-0 border-l border-white/10 bg-[#111] flex flex-col overflow-y-auto transition-all duration-300 ease-in-out ${
            panelOpen ? 'w-72 opacity-100' : 'w-0 opacity-0 pointer-events-none overflow-hidden'
          }`}
          style={{ scrollbarWidth: 'none' }}
        >

          {/* ── BRAND LOGO ── */}
          <Section title="Brand Logo" icon={Type}>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] text-zinc-500">Wordmark Text</label>
                <div className="flex items-center gap-1.5">
                  <Toggle label="" checked={logoVisible} onChange={setLogoVisible} />
                  <button
                    onClick={() => setLogoLocked(l => !l)}
                    className="text-zinc-600 hover:text-zinc-300 transition-colors"
                    title={logoLocked ? 'Unlock' : 'Lock position'}
                  >
                    {logoLocked ? <Lock className="w-3 h-3 text-[#d0e17a]" /> : <Unlock className="w-3 h-3" />}
                  </button>
                </div>
              </div>
              <input
                className="w-full bg-zinc-900 border border-white/8 rounded-lg px-3 py-1.5 text-white text-xs focus:border-[#d0e17a] focus:outline-none transition-colors"
                value={logoText}
                onChange={(e) => setLogoText(e.target.value)}
                placeholder="Your brand name…"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={logoColor}
                onChange={(e) => setLogoColor(e.target.value)}
                className="w-8 h-7 rounded border border-white/10 bg-transparent cursor-pointer shrink-0"
              />
              <span className="text-xs text-zinc-400 font-mono">{logoColor}</span>
              <button
                onClick={() => setLogoBold(b => !b)}
                className={`ml-auto px-2 py-0.5 rounded text-xs font-bold border transition-all ${
                  logoBold ? 'bg-[#d0e17a] text-black border-[#d0e17a]' : 'bg-white/5 text-zinc-400 border-white/8'
                }`}
              >
                B
              </button>
            </div>
            <Slider label="Font size" value={logoFontSize} min={10} max={100} onChange={setLogoFontSize} unit="px" />
            <Slider label="Spacing" value={logoLetterSpacing} min={0} max={20} onChange={setLogoLetterSpacing} unit="px" />
            <Slider label="Opacity" value={logoOpacity} min={10} max={100} onChange={setLogoOpacity} unit="%" />
            <p className="text-[10px] text-zinc-600">Drag on canvas to reposition · Double-click to rename</p>
          </Section>

          {/* ── IMAGE / LOGO OVERLAY ── */}
          <Section title="Image Overlay" icon={ImageIcon} defaultOpen={false}>
            <p className="text-[11px] text-zinc-500 mb-2">Upload a PNG logo or sticker to place on the canvas.</p>

            {/* Hidden file input */}
            <input
              ref={logoFileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (ev) => setLogoOverlayUrl(ev.target.result);
                reader.readAsDataURL(file);
              }}
            />

            {logoOverlayUrl ? (
              <>
                <div className="relative w-full h-20 bg-zinc-900 rounded-lg overflow-hidden border border-white/8 mb-2">
                  <img src={logoOverlayUrl} alt="overlay" className="w-full h-full object-contain" />
                  <button
                    onClick={() => setLogoOverlayUrl(null)}
                    className="absolute top-1 right-1 w-5 h-5 bg-black/70 text-white rounded-full text-[10px] flex items-center justify-center hover:bg-red-500/80 transition-colors"
                  >
                    ×
                  </button>
                </div>
                <Slider label="Opacity" value={logoOverlayOpacity} min={10} max={100} onChange={setLogoOverlayOpacity} unit="%" />
                <Slider label="Width" value={logoOverlayPos.width} min={40} max={400} onChange={(v) => setLogoOverlayPos(p => ({ ...p, width: v }))} unit="px" />
                <Slider label="Height" value={logoOverlayPos.height} min={20} max={300} onChange={(v) => setLogoOverlayPos(p => ({ ...p, height: v }))} unit="px" />
                <button
                  onClick={() => logoFileRef.current?.click()}
                  className="w-full mt-1 py-1.5 rounded-lg bg-white/5 border border-white/8 text-xs text-zinc-400 hover:text-white hover:border-white/20 transition-colors"
                >
                  Replace Image
                </button>
              </>
            ) : (
              <button
                onClick={() => logoFileRef.current?.click()}
                className="w-full h-20 flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-white/15 hover:border-[#d0e17a]/60 hover:bg-[#d0e17a]/5 transition-all group"
              >
                <Plus className="w-5 h-5 text-zinc-600 group-hover:text-[#d0e17a] transition-colors" />
                <span className="text-xs text-zinc-600 group-hover:text-zinc-300 transition-colors">Add logo / image</span>
              </button>
            )}
          </Section>

          {/* ── TEXT CONTENT ── */}
          <Section title="Text Content" icon={Type}>
            {[
              { key: 'headline', label: 'Headline',    locked: layerLocked.headline, lockKey: 'headline' },
              { key: 'subtitle', label: 'Subheadline', locked: layerLocked.subtitle, lockKey: 'subtitle' },
              { key: 'cta',      label: 'CTA',         locked: layerLocked.cta,      lockKey: 'cta'      },
            ].map(({ key, label, locked, lockKey }) => (
              <div key={key}>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] text-zinc-500">{label}</label>
                  <button
                    onClick={() => setLayerLocked(p => ({ ...p, [lockKey]: !p[lockKey] }))}
                    className="text-zinc-600 hover:text-zinc-300 transition-colors"
                    title={locked ? 'Unlock layer' : 'Lock layer'}
                  >
                    {locked ? <Lock className="w-3 h-3 text-[#d0e17a]" /> : <Unlock className="w-3 h-3" />}
                  </button>
                </div>
                <input
                  className="w-full bg-zinc-900 border border-white/8 rounded-lg px-3 py-1.5 text-white text-xs focus:border-[#d0e17a] focus:outline-none transition-colors"
                  value={adCopy[key]}
                  onChange={(e) => setAdCopy(p => ({ ...p, [key]: e.target.value }))}
                  placeholder={`Enter ${label}…`}
                  disabled={locked}
                />
              </div>
            ))}
          </Section>

          {/* ── TYPOGRAPHY ── */}
          <Section title="Typography" icon={Type}>
            {/* Font Family — shared across all layers */}
            <div>
              <label className="text-[11px] text-zinc-500 mb-1 block">Font Family</label>
              <div className="relative">
                <select
                  className="w-full bg-zinc-900 border border-white/8 rounded-lg px-3 py-1.5 text-white text-xs appearance-none focus:border-[#d0e17a] focus:outline-none"
                  value={headlineFont}
                  onChange={(e) => setHeadlineFont(e.target.value)}
                >
                  {FONT_OPTIONS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500 pointer-events-none" />
              </div>
            </div>

            {/* Per-layer tabs */}
            <div className="flex gap-0.5 bg-white/5 rounded-lg p-0.5 mt-1">
              {['headline', 'subtitle', 'cta'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTypoTab(tab)}
                  className={`flex-1 py-1 rounded-md text-[11px] capitalize font-semibold transition-all ${
                    activeTypoTab === tab ? 'bg-[#d0e17a] text-black' : 'text-zinc-500 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* ── Headline tab ── */}
            {activeTypoTab === 'headline' && (
              <>
                <div>
                  <label className="text-[11px] text-zinc-500 mb-1 block">Weight</label>
                  <div className="flex gap-1">
                    {WEIGHT_OPTIONS.map(o => (
                      <button key={o.value} onClick={() => setFontWeight(o.value)}
                        className={`flex-1 py-1 rounded-lg text-[11px] border transition-all ${fontWeight === o.value ? 'bg-[#d0e17a] text-black border-[#d0e17a] font-bold' : 'bg-white/5 text-zinc-400 border-white/8 hover:border-white/20'}`}>
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>
                <Slider label="Size" value={fontSize} min={18} max={140} onChange={(v) => { setFontSize(v); setPositions(buildPositions('bottom-center', v, subtitleFontSize, ctaFontSize)); }} unit="px" />
                <Slider label="Spacing" value={letterSpacingVal} min={-2} max={20} onChange={setLetterSpacingVal} unit="px" />
                <div>
                  <label className="text-[11px] text-zinc-500 mb-1 block">Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={headlineColor} onChange={(e) => setHeadlineColor(e.target.value)}
                      className="w-8 h-7 rounded border border-white/10 bg-transparent cursor-pointer shrink-0" />
                    <span className="text-xs text-zinc-400 font-mono">{headlineColor}</span>
                  </div>
                </div>
                <Toggle label="UPPERCASE" checked={uppercaseEnabled} onChange={setUppercaseEnabled} />
              </>
            )}

            {/* ── Subtitle tab ── */}
            {activeTypoTab === 'subtitle' && (
              <>
                <div>
                  <label className="text-[11px] text-zinc-500 mb-1 block">Weight</label>
                  <div className="flex gap-1">
                    {WEIGHT_OPTIONS.map(o => (
                      <button key={o.value} onClick={() => setSubtitleWeight(o.value)}
                        className={`flex-1 py-1 rounded-lg text-[11px] border transition-all ${subtitleWeight === o.value ? 'bg-[#d0e17a] text-black border-[#d0e17a] font-bold' : 'bg-white/5 text-zinc-400 border-white/8 hover:border-white/20'}`}>
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>
                <Slider label="Size" value={subtitleFontSize} min={10} max={80} onChange={(v) => { setSubtitleFontSize(v); setPositions(buildPositions('bottom-center', fontSize, v, ctaFontSize)); }} unit="px" />
                <Slider label="Spacing" value={subtitleLetterSpacing} min={-2} max={20} onChange={setSubtitleLetterSpacing} unit="px" />
                <div>
                  <label className="text-[11px] text-zinc-500 mb-1 block">Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={subtitleColor} onChange={(e) => setSubtitleColor(e.target.value)}
                      className="w-8 h-7 rounded border border-white/10 bg-transparent cursor-pointer shrink-0" />
                    <span className="text-xs text-zinc-400 font-mono">{subtitleColor}</span>
                  </div>
                </div>
              </>
            )}

            {/* ── CTA tab ── */}
            {activeTypoTab === 'cta' && (
              <>
                <div>
                  <label className="text-[11px] text-zinc-500 mb-1 block">Weight</label>
                  <div className="flex gap-1">
                    {WEIGHT_OPTIONS.map(o => (
                      <button key={o.value} onClick={() => setCtaWeight(o.value)}
                        className={`flex-1 py-1 rounded-lg text-[11px] border transition-all ${ctaWeight === o.value ? 'bg-[#d0e17a] text-black border-[#d0e17a] font-bold' : 'bg-white/5 text-zinc-400 border-white/8 hover:border-white/20'}`}>
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>
                <Slider label="Size" value={ctaFontSize} min={10} max={80} onChange={(v) => { setCtaFontSize(v); setPositions(buildPositions('bottom-center', fontSize, subtitleFontSize, v)); }} unit="px" />
                <Slider label="Spacing" value={ctaLetterSpacing} min={-2} max={20} onChange={setCtaLetterSpacing} unit="px" />
                <div>
                  <label className="text-[11px] text-zinc-500 mb-1 block">Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={ctaColor} onChange={(e) => setCtaColor(e.target.value)}
                      className="w-8 h-7 rounded border border-white/10 bg-transparent cursor-pointer shrink-0" />
                    <span className="text-xs text-zinc-400 font-mono">{ctaColor}</span>
                  </div>
                </div>
              </>
            )}
          </Section>

          {/* ── SHADOW & EFFECTS ── */}
          <Section title="Shadow & Effects" icon={Palette}>
            <Toggle label="Drop Shadow" checked={shadowEnabled} onChange={setShadowEnabled} />
            {shadowEnabled && (
              <Slider label="Strength" value={shadowBlurVal} min={0} max={50} onChange={setShadowBlurVal} />
            )}
            <Toggle label="Outline" checked={outlineEnabled} onChange={setOutlineEnabled} />
            {outlineEnabled && (
              <Slider label="Thickness" value={outlineWidth} min={1} max={12} onChange={setOutlineWidth} />
            )}
          </Section>

          {/* ── BACKGROUND ── */}
          <Section title="Background" icon={Layout} defaultOpen={false}>
            <div>
              <label className="text-[11px] text-zinc-500 mb-1 block">Scrim Color</label>
              <div className="flex items-center gap-2">
                <input type="color" value={scrimColor} onChange={(e) => setScrimColor(e.target.value)}
                  className="w-8 h-7 rounded border border-white/10 bg-transparent cursor-pointer shrink-0" />
                <span className="text-xs text-zinc-400 font-mono">{scrimColor}</span>
              </div>
            </div>
            <Slider label="Opacity" value={scrimOpacity} min={0} max={100} onChange={setScrimOpacity} unit="%" />

            <div className="border-t border-white/5 pt-3 mt-1">
              <Toggle label="Text Background Box" checked={textBgEnabled} onChange={setTextBgEnabled} />
              {textBgEnabled && (
                <>
                  <div className="flex gap-1 mt-2">
                    {['rect', 'rounded', 'pill'].map(s => (
                      <button
                        key={s}
                        onClick={() => setTextBgShape(s)}
                        className={`flex-1 py-1 rounded-lg text-[11px] border transition-all capitalize ${textBgShape === s ? 'bg-[#d0e17a] text-black border-[#d0e17a]' : 'bg-white/5 text-zinc-400 border-white/8 hover:border-white/20'}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <input type="color" value={textBgColor} onChange={(e) => setTextBgColor(e.target.value)}
                      className="w-8 h-7 rounded border border-white/10 bg-transparent cursor-pointer shrink-0" />
                    <Slider label="Opacity" value={textBgOpacity} min={0} max={100} onChange={setTextBgOpacity} unit="%" />
                  </div>
                </>
              )}
            </div>
          </Section>

          {/* ── LAYOUT PRESETS ── */}
          <Section title="Layout" icon={Layout}>
            {/* Alignment grid */}
            <div>
              <label className="text-[11px] text-zinc-500 mb-2 block">Alignment</label>
              <div className="grid grid-cols-3 gap-1">
                {[
                  { id: 'top-left',      icon: <AlignLeft className="w-3 h-3" />, label: '↖' },
                  { id: 'top-center',    icon: <AlignCenter className="w-3 h-3" />, label: '↑' },
                  { id: 'top-right',     icon: <AlignRight className="w-3 h-3" />, label: '↗' },
                  { id: 'middle-left',   icon: <AlignLeft className="w-3 h-3" />, label: '←' },
                  { id: 'center',        icon: <AlignCenter className="w-3 h-3" />, label: '⊕' },
                  { id: 'middle-right',  icon: <AlignRight className="w-3 h-3" />, label: '→' },
                  { id: 'bottom-left',   icon: <AlignLeft className="w-3 h-3" />, label: '↙' },
                  { id: 'bottom-center', icon: <AlignCenter className="w-3 h-3" />, label: '↓' },
                  { id: 'bottom-right',  icon: <AlignRight className="w-3 h-3" />, label: '↘' },
                ].map(({ id, label }) => {
                  // Map right variants to their left counterpart in buildPositions
                  const placementId = id.replace('-right', '-left').replace('middle-', '');
                  return (
                    <button
                      key={id}
                      onClick={() => applyLayout(placementId)}
                      className="aspect-square flex items-center justify-center rounded-md bg-white/5 hover:bg-[#d0e17a]/20 hover:border-[#d0e17a] border border-white/8 text-zinc-400 hover:text-white text-xs transition-all"
                      title={id}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

          </Section>

          {/* ── FEATURES ── */}
          <Section title="Features" icon={ShieldCheck} defaultOpen={false}>
            <Toggle label="Safe Zone Guide" checked={showSafeZone} onChange={setShowSafeZone} />
            <p className="text-[10px] text-zinc-600 -mt-1">Shows social media crop margins</p>

            <div className="border-t border-white/5 pt-3">
              <p className="text-[11px] text-zinc-500 mb-1">Layer Lock</p>
              {['headline', 'subtitle', 'cta'].map((key) => (
                <div key={key} className="flex items-center justify-between py-1">
                  <span className="text-xs text-zinc-400 capitalize">{key}</span>
                  <button
                    onClick={() => setLayerLocked(p => ({ ...p, [key]: !p[key] }))}
                    className={`w-6 h-6 rounded flex items-center justify-center transition-colors ${layerLocked[key] ? 'bg-[#d0e17a] text-black' : 'bg-white/5 text-zinc-500 hover:text-zinc-300'}`}
                  >
                    {layerLocked[key] ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  </button>
                </div>
              ))}
            </div>
          </Section>

        </div>
      </div>
    </div>
  );
}
