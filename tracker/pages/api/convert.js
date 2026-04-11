import { connectDB } from '../../lib/db';
import TrackLink from '../../models/TrackLink';

function getIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return fwd.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { linkId } = req.body;
  if (!linkId) return res.status(400).json({ error: 'linkId required' });

  try {
    await connectDB();
    const link = await TrackLink.findOne({ linkId });
    if (!link) return res.status(404).json({ error: 'Not found' });

    const ip = getIp(req);
    const result = await link.recordConversion(ip);
    res.json({ ok: true, ...result, redirectUrl: link.productUrl });
  } catch (err) {
    console.error('[tracker/convert]', err.message);
    res.status(500).json({ error: err.message });
  }
}
