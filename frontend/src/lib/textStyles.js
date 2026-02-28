/**
 * Text style presets for the Konva canvas text overlay.
 * Each preset maps to Konva Text node props + optional meta for gradient/glow effects.
 * 
 * Font key must match fonts loaded via @fontsource/* in main.jsx.
 */

export const TEXT_PRESETS = {
  'bold-modern': {
    label: 'Bold Modern',
    headlineFontFamily: 'Bebas Neue',
    headlineFontSize: 64,
    headlineFontStyle: 'normal',
    headlineFill: '#ffffff',
    headlineLetterSpacing: 3,
    shadowColor: 'rgba(0,0,0,0.9)',
    shadowBlur: 18,
    shadowOffsetX: 2,
    shadowOffsetY: 4,
    stroke: null,
    strokeWidth: 0,
    subtitleFontFamily: 'Montserrat',
    subtitleFontSize: 22,
    subtitleFontStyle: 'bold',
    subtitleFill: '#ffffffcc',
    ctaFontFamily: 'Montserrat',
    ctaFontSize: 18,
    ctaFontStyle: 'bold',
    ctaFill: '#d0e17a',
    gradient: null,
  },

  'elegant-serif': {
    label: 'Elegant Serif',
    headlineFontFamily: 'Playfair Display',
    headlineFontSize: 52,
    headlineFontStyle: 'italic',
    headlineFill: '#f5edd8',
    headlineLetterSpacing: 2,
    shadowColor: 'rgba(0,0,0,0.6)',
    shadowBlur: 12,
    shadowOffsetX: 1,
    shadowOffsetY: 2,
    stroke: null,
    strokeWidth: 0,
    subtitleFontFamily: 'Raleway',
    subtitleFontSize: 18,
    subtitleFontStyle: 'normal',
    subtitleFill: '#f5edd8bb',
    ctaFontFamily: 'Raleway',
    ctaFontSize: 15,
    ctaFontStyle: 'bold',
    ctaFill: '#f5edd8',
    gradient: null,
  },

  'urban-edge': {
    label: 'Urban Edge',
    headlineFontFamily: 'Oswald',
    headlineFontSize: 68,
    headlineFontStyle: 'bold',
    headlineFill: '#ffffff',
    headlineLetterSpacing: 1,
    shadowColor: 'rgba(0,0,0,0.3)',
    shadowBlur: 4,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    stroke: '#000000',
    strokeWidth: 6,
    subtitleFontFamily: 'Oswald',
    subtitleFontSize: 20,
    subtitleFontStyle: 'normal',
    subtitleFill: '#ffffff',
    ctaFontFamily: 'Oswald',
    ctaFontSize: 18,
    ctaFontStyle: 'bold',
    ctaFill: '#ffffff',
    gradient: null,
  },

  'gradient-pop': {
    label: 'Gradient Pop',
    headlineFontFamily: 'Montserrat',
    headlineFontSize: 58,
    headlineFontStyle: 'bold',
    // fill is overridden by gradient at render time
    headlineFill: '#ffffff',
    headlineLetterSpacing: 0,
    shadowColor: 'rgba(0,0,0,0.5)',
    shadowBlur: 20,
    shadowOffsetX: 0,
    shadowOffsetY: 4,
    stroke: null,
    strokeWidth: 0,
    subtitleFontFamily: 'Poppins',
    subtitleFontSize: 20,
    subtitleFontStyle: 'normal',
    subtitleFill: '#ffffffdd',
    ctaFontFamily: 'Poppins',
    ctaFontSize: 16,
    ctaFontStyle: 'bold',
    ctaFill: '#ffffff',
    gradient: {
      // Rendered as a linear gradient from top-left to bottom-right
      start: '#f9a8d4',  // pink
      end: '#818cf8',    // purple-indigo
    },
  },

  'clean-minimal': {
    label: 'Clean Minimal',
    headlineFontFamily: 'Space Grotesk',
    headlineFontSize: 44,
    headlineFontStyle: 'bold',
    headlineFill: '#ffffff',
    headlineLetterSpacing: -1,
    shadowColor: 'rgba(0,0,0,0)',
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    stroke: null,
    strokeWidth: 0,
    subtitleFontFamily: 'Inter',
    subtitleFontSize: 18,
    subtitleFontStyle: 'normal',
    subtitleFill: '#ffffffaa',
    ctaFontFamily: 'Inter',
    ctaFontSize: 15,
    ctaFontStyle: '600',
    ctaFill: '#d0e17a',
    gradient: null,
  },

  'luxury': {
    label: 'Luxury',
    headlineFontFamily: 'Raleway',
    headlineFontSize: 48,
    headlineFontStyle: 'normal',
    headlineFill: '#f5edd8',
    headlineLetterSpacing: 12,
    shadowColor: 'rgba(255,255,220,0.25)',
    shadowBlur: 30,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    stroke: null,
    strokeWidth: 0,
    subtitleFontFamily: 'Raleway',
    subtitleFontSize: 16,
    subtitleFontStyle: 'normal',
    subtitleFill: '#f5edd899',
    ctaFontFamily: 'Raleway',
    ctaFontSize: 13,
    ctaFontStyle: 'bold',
    ctaFill: '#f5edd8',
    gradient: null,
  },
};

/**
 * Get initial XY coordinates on the canvas for a given placement hint.
 * Canvas is assumed to be square (canvasSize × canvasSize).
 */
export function getInitialPosition(placement, canvasSize = 512) {
  const cx = canvasSize / 2;
  switch (placement) {
    case 'top-center':    return { x: cx, y: 40, align: 'center' };
    case 'center':        return { x: cx, y: canvasSize / 2 - 60, align: 'center' };
    case 'bottom-center': return { x: cx, y: canvasSize - 190, align: 'center' };
    case 'top-left':      return { x: 28, y: 28, align: 'left' };
    case 'bottom-left':   return { x: 28, y: canvasSize - 190, align: 'left' };
    default:              return { x: cx, y: canvasSize - 190, align: 'center' };
  }
}

export const PRESET_NAMES = Object.keys(TEXT_PRESETS);
