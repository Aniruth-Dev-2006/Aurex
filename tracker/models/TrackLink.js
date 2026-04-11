import mongoose from 'mongoose';
import crypto from 'crypto';

const dailyStatSchema = new mongoose.Schema({
  date:        { type: String, required: true },
  clicks:      { type: Number, default: 0 },
  conversions: { type: Number, default: 0 },
}, { _id: false });

const trackLinkSchema = new mongoose.Schema(
  {
    linkId:      { type: String, required: true, unique: true, index: true },
    userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    productUrl:  { type: String, required: true },
    productName: { type: String, default: 'Product' },
    productDesc: { type: String, default: '' },
    dailyStats:  { type: [dailyStatSchema], default: [] },
    clickFingerprints:      { type: [String], default: [] },
    conversionFingerprints: { type: [String], default: [] },
  },
  { timestamps: true }
);

function today() {
  return new Date().toISOString().slice(0, 10);
}

trackLinkSchema.statics.fingerprint = function (ip, linkId) {
  return crypto.createHash('sha256').update(`${ip}:${linkId}:${today()}`).digest('hex');
};

trackLinkSchema.methods.recordClick = async function (ip) {
  const fp = this.constructor.fingerprint(ip, this.linkId);
  if (this.clickFingerprints.includes(fp)) return { counted: false };

  const d = today();
  const existing = this.dailyStats.find(s => s.date === d);
  if (existing) { existing.clicks += 1; }
  else { this.dailyStats.push({ date: d, clicks: 1, conversions: 0 }); }
  this.clickFingerprints.push(fp);
  if (this.clickFingerprints.length > 10000) this.clickFingerprints = this.clickFingerprints.slice(-5000);
  await this.save();
  return { counted: true };
};

trackLinkSchema.methods.recordConversion = async function (ip) {
  const fp = this.constructor.fingerprint(ip, this.linkId);
  if (this.conversionFingerprints.includes(fp)) return { counted: false };

  const d = today();
  const existing = this.dailyStats.find(s => s.date === d);
  if (existing) { existing.conversions += 1; }
  else { this.dailyStats.push({ date: d, clicks: 0, conversions: 1 }); }
  this.conversionFingerprints.push(fp);
  if (this.conversionFingerprints.length > 10000) this.conversionFingerprints = this.conversionFingerprints.slice(-5000);
  await this.save();
  return { counted: true };
};

// Avoid re-registering model on Next.js hot reload
const TrackLink = mongoose.models.TrackLink || mongoose.model('TrackLink', trackLinkSchema);
export default TrackLink;
