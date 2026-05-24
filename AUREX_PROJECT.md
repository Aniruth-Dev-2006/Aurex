# Aurex — AI Ad Creative Platform · Project Brain Dump

> Keep this file updated after every major session. It exists so any Copilot instance (or new developer) can pick up exactly where we left off without re-reading 900 lines of code.

---

## 1. What Aurex Is

A **React SPA** that lets a brand generate AI-powered ad creatives, edit them in a canvas editor, adapt them to all social platforms, and publish directly from the app.

**Core loop:**  
Brand Lock → Generate Ad (Groq AI copy + ComfyUI image) → Variant Engine (edit in canvas) → Platform Adaptation (publish everywhere)

---

## 2. Tech Stack

| Layer | Library / Tool | Notes |
|---|---|---|
| UI | React 19.2 + Vite 7.3 | JSX, no TypeScript |
| Styling | Tailwind CSS 4.2 | No config file needed |
| Canvas editor | react-konva + konva | CANVAS_SIZE = 512, exported at 2× = 1024px PNG |
| AI copy | Groq API | endpoint: `https://api.groq.com/openai/v1/chat/completions`, model: `llama-3.3-70b-versatile` |
| Fonts | @fontsource | bebas-neue, oswald, montserrat (700, 900), poppins (700), raleway (700), space-grotesk (700), inter (700), playfair-display (700-italic) |
| Icons | lucide-react | |
| Routing | react-router-dom | Only `/`, `/login`, `/app` routes; inner navigation is tab-based state |

---

## 3. File Map

```
frontend/src/
  App.jsx                  ← root layout, tab state, brandSettings state
  components/
    Header.jsx             ← search + notifications + New Campaign (shown ONLY on 'generate' tab)
    Sidebar.jsx            ← nav tabs
    TextEditor.jsx         ← full-screen canvas overlay editor (react-konva)
    ui/
      Button.jsx
      Card.jsx
      Toast.jsx
  views/
    LandingPage.jsx        ← marketing landing
    AuthPage.jsx           ← login / signup
    DashboardView.jsx
    GenerateView.jsx       ← fires 4× generateImage() calls via Promise.allSettled
    VariantsView.jsx       ← CSS card previews, opens TextEditor
    AdaptView.jsx          ← 3D carousel, platform publish
    BrandLockView.jsx      ← sets brandSettings (colors, font, mood, logoText)
    AnalyticsView.jsx
    SettingsView.jsx       ← tabs: Profile, Integrations, Appearance, Billing
  lib/
    grok.js                ← generateAdCopy() — Groq REST call
    constants.js           ← MOCK_IMAGES
    textStyles.js          ← TEXT_PRESETS, PRESET_NAMES (6 ad style presets)
```

---

## 4. Key State (App.jsx)

```js
const [currentTab, setCurrentTab] = useState('generate');
const [generatedImages, setGeneratedImages] = useState([]);   // array of dataUrls / img URLs
const [lastPrompt, setLastPrompt] = useState('');
const [brandSettings, setBrandSettings] = useState({
  colors: [{ hex: '#1A1A1A' }, { hex: '#FFFFFF' }, { hex: '#D0E17A' }],
  font: 'Barlow',
  mood: 'bold and modern',
  logoText: 'AUREX',
});
```

`brandSettings` is passed as props to: `GenerateView`, `VariantsView`, `AdaptView`, `BrandLockView`.

---

## 5. TextEditor.jsx — Canvas Editor

**Layers (bottom → top):**
1. Background image (bgImage)
2. Scrim Rect (black gradient overlay, opacity controlled by slider)
3. Optional text-bg Rect (behind text block)
4. **Headline** Text (id="headline") — draggable, transformer-resizable, dbl-click to edit
5. **Subtitle** Text (id="subtitle") — own fontSize/color/weight/spacing state
6. **CTA** Text (id="cta") — own state
7. **Brand logo** Text (id="logo") — fully interactive, NOT a watermark
8. **Logo image overlay** KonvaImage — uploaded PNG, draggable
9. Safe-zone Lines (dashed, toggle)
10. Transformer (attaches to selectedId)

**Per-layer typography state (independent):**
- Headline: `fontSize`, `fontWeight`, `letterSpacingVal`, `headlineColor`
- Subtitle: `subtitleFontSize`, `subtitleWeight`, `subtitleLetterSpacing`, `subtitleColor`
- CTA: `ctaFontSize`, `ctaWeight`, `ctaLetterSpacing`, `ctaColor`
- Logo: `logoFontSize`, `logoColor`, `logoLetterSpacing`, `logoOpacity`, `logoVisible`, `logoLocked`, `logoBold`

**Shadow** defaults to `false` (was causing blurry text). Toggled via "Shadow & Effects" section.

**Right panel** is slideable (`panelOpen` state). Sections: Brand Logo, Image Overlay, Text Content, Typography (3-tab: Headline/Subtitle/CTA), Shadow & Effects, Background, Layout, Features.

**Export:** `stage.toDataURL({ pixelRatio: 2 })` → download + `onSave(dataUrl)` callback → VariantsView swaps card preview to actual canvas PNG.

---

## 6. AdaptView.jsx — Platform Adaptation

**Layout:** Full-screen 3D carousel (`fixed inset-0`, `perspective: 2200px`).

**Shows 3 cards only:** center (offset 0), left (offset -1), right (offset +1). Others hidden.

**Platforms:** Instagram Reels, Instagram Post, YouTube Pre-roll, X/Twitter, Facebook Ad.

**Center card behaviour:** hover → publish overlay with Send icon. Click → `handlePublish(title)` with 1.2 s spinner then toast.

**Navigation:** prev/next arrows, animated dots scrubber, platform info pill at bottom.

**Auto-rotate:** every 3.8 s, pauses on hover, resumes on mouse leave.

**Header (Export Package + Publish All)** is inside AdaptView itself (not the global Header).

---

## 7. SettingsView.jsx — Tabs

- **Profile:** avatar, name, email, password reset
- **Integrations:** horizontal list of 8 platforms (Instagram, Meta Ads, Facebook, X/Twitter, YouTube, LinkedIn, TikTok, Pinterest). Each row: icon + name + features + status dot + Connect/Disconnect button. Clean monochrome design.
- **Appearance / Billing:** placeholder "under construction"

---

## 8. Header Visibility Rule

`Header.jsx` is rendered **only when `currentTab === 'generate'`**.  
All other tabs (dashboard, variants, adapt, brand, analytics, settings) show no global header.

`AdaptView` and `VariantsView` manage their own internal top bars.

---

## 9. Groq API

- **File:** `frontend/src/lib/grok.js`
- **Key:** set via `VITE_GROQ_API_KEY` (do not hardcode keys in repo)
- **Returns:** `{ headline, subtitle, cta, style: { preset, font, effect, placement, color } }`
- `generateAdCopy({ productDescription, marketingAngle, brandMood, brandColors })`

---

## 10. Design System

| Token | Value |
|---|---|
| Background | `#121212` / `#0a0a0a` / `#050505` |
| Accent (primary CTA) | `#d0e17a` (lime-yellow) |
| Text primary | `#ffffff` |
| Text muted | `zinc-400` / `zinc-500` |
| Border default | `white/8` → `white/10` |
| Border hover | `white/20` |
| Font serif (headings) | Playfair Display (via Google Fonts in some views) |
| Font sans | system-ui / Plus Jakarta Sans |
| Canvas size | 512 × 512, export at 1024 × 1024 (pixelRatio: 2) |

---

## 11. Known Issues / TODO

- [ ] Groq API key is hardcoded — move to `.env.local` before production
- [ ] ComfyUI backend not wired — `generateImage()` currently returns placeholder/mock URLs
- [ ] Publish flows are simulated (setTimeout mock) — need real platform OAuth tokens from Settings → Integrations
- [ ] Appearance and Billing settings are placeholder screens
- [ ] Chunk size warning from Vite (>500 kB) — consider lazy imports for heavy views
- [ ] No auth persistence — AuthPage exists but session state is not stored

---

## 12. Session History (reverse chronological)

### Session 4 (Feb 28 2026)
- Header now only shown on Generate Ad tab
- AdaptView: 3D carousel now shows 3 cards only (center + left + right), larger sizes, less transparency
- SettingsView Integrations: redesigned to clean horizontal bar list
- Created this documentation file

### Session 3 (Feb 28 2026)
- Replaced AdaptView entirely with 3D carousel (SmartResize layout from user reference)
- SettingsView: added Integrations tab (8 platforms, connect/disconnect with simulated OAuth)
- TextEditor: per-layer typography (Headline / Subtitle / CTA each have independent font size, color, weight, spacing)
- Drop shadow defaulted OFF (was causing blurry text render on canvas)
- Brand logo layer: fully interactive canvas element (not watermark) — draggable, transformer-resizable, dbl-click to rename

### Session 2 (Feb 28 2026)
- Figma-style collapsible right panel with slideable toggle
- Image Overlay "+" section (file upload, draggable KonvaImage on canvas)
- 4 different images per variant (Promise.allSettled parallel calls)
- AdaptView rebuilt with 8 platforms, creative picker, filter tabs
- Preview sync: onSave callback updates variant card to show exported canvas PNG

### Session 1 (Feb 28 2026)
- Initial Groq API + text style presets + font imports
- Full-screen TextEditor with Back button
- buildPositions() pixel-perfect text placement
- Konva Transformer for text box resizing
- Double-click inline editing (fixed scale multiplication bug)
