// Groq API Integration — server-side key, not user-facing
const GROK_API_KEY = (import.meta.env.VITE_GROQ_API_KEY || '').trim();
const GROK_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
let grokDisabled = false;
let grokWarned = false;

const AVAILABLE_FONTS = [
  'Bebas Neue',
  'Montserrat',
  'Playfair Display',
  'Poppins',
  'Oswald',
  'Space Grotesk',
  'Raleway',
  'Inter',
];

const AVAILABLE_EFFECTS = ['shadow', 'stroke', 'glow', 'gradient', 'clean'];

const AVAILABLE_PLACEMENTS = ['top-center', 'center', 'bottom-center', 'top-left', 'bottom-left'];

function getFallbackAdCopy() {
  return {
    headline: 'MAKE IT COUNT',
    subtitle: 'Premium quality, every time.',
    cta: 'Shop Now',
    style: {
      preset: 'bold-modern',
      font: 'Bebas Neue',
      effect: 'shadow',
      placement: 'bottom-center',
      color: '#ffffff',
    },
  };
}

/**
 * generateAdCopy
 * Calls Grok free API to produce catchy ad copy + style recommendation.
 *
 * @param {Object} opts
 * @param {string} opts.productDescription - The user's prompt / product description
 * @param {string} opts.marketingAngle     - e.g. "Urgency", "Social Proof", "Emotional", "Feature"
 * @param {string} opts.brandMood          - e.g. "luxury", "playful", "bold", "minimal"
 * @param {string[]} opts.brandColors      - Hex codes from brand settings, e.g. ["#1A1A1A", "#d0e17a"]
 *
 * @returns {Promise<{
 *   headline: string,
 *   subtitle: string,
 *   cta: string,
 *   style: {
 *     preset: string,
 *     font: string,
 *     effect: string,
 *     placement: string,
 *     color: string
 *   }
 * }>}
 */
export async function generateAdCopy({ productDescription, marketingAngle, brandMood, brandColors }) {
  if (grokDisabled || !GROK_API_KEY || !GROK_API_KEY.startsWith('gsk_')) {
    if (!grokWarned) {
      grokWarned = true;
      console.warn('[Grok] Missing/invalid VITE_GROQ_API_KEY. Using fallback copy.');
    }
    return getFallbackAdCopy();
  }

  const systemPrompt = `You are an expert ad copywriter and creative director for a premium AI ad platform.
Your job is to generate punchy, catchy ad text overlays that look designed — not like default Arial text.

Given a product/image description, marketing angle, and brand mood, you return a JSON object with:
- headline: A short, powerful headline (2–6 words max). All caps is great for bold styles.
- subtitle: Supporting line that expands on the headline (up to 10 words). Optional second line.
- cta: Short call-to-action (2–4 words), e.g. "Shop Now", "Discover More", "Get Yours".
- style: An object with:
  - preset: One of ["bold-modern", "elegant-serif", "urban-edge", "gradient-pop", "clean-minimal", "luxury"]
  - font: One of [${AVAILABLE_FONTS.map(f => `"${f}"`).join(', ')}]
  - effect: One of [${AVAILABLE_EFFECTS.join(', ')}]
  - placement: One of [${AVAILABLE_PLACEMENTS.join(', ')}]
  - color: A hex color for the headline text (must be readable on the image — pick white, cream, or a light tint unless mood is minimal)

Preset guidance:
- "bold-modern" → Bebas Neue or Oswald, large, white, heavy shadow, urgency/sports feel
- "elegant-serif" → Playfair Display or Raleway, italic, cream/gold, subtle shadow, luxury feel
- "urban-edge" → Oswald or Montserrat Black, white with thick black stroke, edgy aggressive feel
- "gradient-pop" → Montserrat or Poppins, gradient color fill, eye-catching, youthful feel
- "clean-minimal" → Inter or Space Grotesk, clean, no effects, modern brand feel
- "luxury" → Raleway or Playfair Display, thin weight, wide letter spacing, understated premium

Match the preset to the brand mood and marketing angle. Never pick Arial or generic fonts.
Return ONLY valid JSON, no markdown, no explanation.`;

  const userMessage = `Product / image description: "${productDescription}"
Marketing angle: ${marketingAngle}
Brand mood: ${brandMood || 'bold and modern'}
Brand colors: ${brandColors ? brandColors.join(', ') : '#ffffff, #000000'}

Generate the ad copy and style JSON now.`;

  try {
    const response = await fetch(GROK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${GROK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
        temperature: 0.9,
        max_tokens: 400,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      if (response.status === 401 || response.status === 403) {
        grokDisabled = true;
      }
      throw new Error(`Grok API error ${response.status}: ${err}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content?.trim();

    if (!content) throw new Error('Empty response from Grok');

    // Strip markdown code fences if Grok wraps in them
    const cleaned = content.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '');
    const parsed = JSON.parse(cleaned);

    return {
      headline: parsed.headline || 'MAKE IT COUNT',
      subtitle: parsed.subtitle || '',
      cta: parsed.cta || 'Shop Now',
      style: {
        preset: parsed.style?.preset || 'bold-modern',
        font: AVAILABLE_FONTS.includes(parsed.style?.font) ? parsed.style.font : 'Bebas Neue',
        effect: AVAILABLE_EFFECTS.includes(parsed.style?.effect) ? parsed.style.effect : 'shadow',
        placement: AVAILABLE_PLACEMENTS.includes(parsed.style?.placement) ? parsed.style.placement : 'bottom-center',
        color: parsed.style?.color || '#ffffff',
      },
    };
  } catch (err) {
    const message = String(err?.message || '').toLowerCase();
    if (message.includes('401') || message.includes('403') || message.includes('invalid_api_key')) {
      grokDisabled = true;
      if (!grokWarned) {
        grokWarned = true;
        console.warn('[Grok] Invalid API key. Disabled remote Groq calls for this session; using fallback copy.');
      }
      return getFallbackAdCopy();
    }

    console.error('[Grok] generateAdCopy failed:', err);
    return getFallbackAdCopy();
  }
}
