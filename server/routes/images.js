const express = require('express');

const router = express.Router();

const STABILITY_SD3_URL = 'https://api.stability.ai/v2beta/stable-image/generate/sd3';
const RETRYABLE_KEY_STATUSES = new Set([401, 402, 429]);
let stabilityKeyCursor = 0;

function getStabilityKeys() {
  const multiKeys = (process.env.STABILITY_API_KEYS || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);

  const singleKey = (process.env.STABILITY_API_KEY || '').trim();
  const keys = multiKeys.length > 0 ? multiKeys : (singleKey ? [singleKey] : []);

  // Keep order stable while removing accidental duplicates.
  return [...new Set(keys)];
}

function mimeFromFormat(format = 'webp') {
  switch ((format || '').toLowerCase()) {
    case 'jpeg':
    case 'jpg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'webp':
    default:
      return 'image/webp';
  }
}

router.post('/generate', async (req, res) => {
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  const outputFormat = (req.body?.output_format || 'webp').toLowerCase();

  if (!prompt) {
    return res.status(400).json({ success: false, message: 'Prompt is required.' });
  }

  const apiKeys = getStabilityKeys();
  if (apiKeys.length === 0) {
    return res.status(500).json({
      success: false,
      message: 'STABILITY_API_KEYS (or STABILITY_API_KEY) is not configured on the server.',
    });
  }

  try {
    const startIndex = stabilityKeyCursor % apiKeys.length;
    const orderedKeys = apiKeys.slice(startIndex).concat(apiKeys.slice(0, startIndex));
    stabilityKeyCursor = (startIndex + 1) % apiKeys.length;

    let lastFailure = null;

    for (let i = 0; i < orderedKeys.length; i += 1) {
      const apiKey = orderedKeys[i];
      const payload = new FormData();
      payload.append('prompt', prompt);
      payload.append('output_format', outputFormat);

      const stabilityRes = await fetch(STABILITY_SD3_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: 'image/*',
        },
        body: payload,
      });

      if (stabilityRes.ok) {
        const imageBuffer = Buffer.from(await stabilityRes.arrayBuffer());
        const contentType = stabilityRes.headers.get('content-type') || mimeFromFormat(outputFormat);
        const imageUrl = `data:${contentType};base64,${imageBuffer.toString('base64')}`;
        return res.json({ success: true, imageUrl });
      }

      const errorBody = await stabilityRes.text();
      let parsed = null;
      try {
        parsed = JSON.parse(errorBody);
      } catch (_err) {
        // Upstream may return plain text for some errors.
      }

      const upstreamMessage =
        parsed?.errors?.[0] || parsed?.message || parsed?.name || errorBody || 'Stability API request failed.';

      const message =
        stabilityRes.status === 402
          ? `Stability 402 Payment Required: ${upstreamMessage}`
          : upstreamMessage;

      lastFailure = {
        status: stabilityRes.status,
        code: parsed?.name || null,
        message,
      };

      const hasMoreKeys = i < orderedKeys.length - 1;
      if (!(hasMoreKeys && RETRYABLE_KEY_STATUSES.has(stabilityRes.status))) {
        return res.status(stabilityRes.status).json({
          success: false,
          code: parsed?.name || null,
          message,
        });
      }
    }

    return res.status(lastFailure?.status || 500).json({
      success: false,
      code: lastFailure?.code || null,
      message: lastFailure?.message || 'Stability API request failed for all configured keys.',
    });
  } catch (error) {
    console.error('[Stability] Image generation failed:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate image from Stability API.',
    });
  }
});

module.exports = router;
