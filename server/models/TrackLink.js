const mongoose = require('mongoose');
const crypto   = require('crypto');

const dailyStatSchema = new mongoose.Schema({
  date:        { type: String, required: true }, // "YYYY-MM-DD"
  clicks:      { type: Number, default: 0 },
  conversions: { type: Number, default: 0 },
}, { _id: false });

const trackLinkSchema = new mongoose.Schema(
  {
    linkId:      { type: String, required: true, unique: true, index: true },
    userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    productUrl:  { type: String, required: true },
    productName: { type: String, default: 'Product' },
    productDesc: { type: String, default: '' },

    // Rolling daily aggregates — used for the chart
    dailyStats: { type: [dailyStatSchema], default: [] },

    // Fingerprint sets are kept to track unique visitors/converters per day.
    // Fingerprint = sha256(ip + linkId + YYYY-MM-DD)
    clickFingerprints:      { type: [String], default: [] },
    conversionFingerprints: { type: [String], default: [] },
  },
  { timestamps: true }
);

// ── Helper: today as "YYYY-MM-DD" in UTC ────────────────────────────────────
function today() {
  return new Date().toISOString().slice(0, 10);
}

// ── Helper: fingerprint for dedup ───────────────────────────────────────────
trackLinkSchema.statics.fingerprint = function (ip, linkId) {
  return crypto.createHash('sha256').update(`${ip}:${linkId}:${today()}`).digest('hex');
};

// ── recordClick(ip) → returns { counted: Boolean, unique: Boolean } ─────────
trackLinkSchema.methods.recordClick = async function (ip) {
  const fp = this.constructor.fingerprint(ip, this.linkId);
  const isUnique = !this.clickFingerprints.includes(fp);

  const d = today();
  const existing = this.dailyStats.find(s => s.date === d);
  if (existing) {
    existing.clicks += 1;
  } else {
    this.dailyStats.push({ date: d, clicks: 1, conversions: 0 });
  }

  if (isUnique) {
    this.clickFingerprints.push(fp);
  }

  // Trim fingerprints older than 24 h (keep at most last ~10 000 entries)
  if (this.clickFingerprints.length > 10000) {
    this.clickFingerprints = this.clickFingerprints.slice(-5000);
  }
  await this.save();
  return { counted: true, unique: isUnique };
};

// ── recordConversion(ip) → returns { counted: Boolean, unique: Boolean } ────
trackLinkSchema.methods.recordConversion = async function (ip) {
  const fp = this.constructor.fingerprint(ip, this.linkId);
  const isUnique = !this.conversionFingerprints.includes(fp);

  const d = today();
  const existing = this.dailyStats.find(s => s.date === d);
  if (existing) {
    existing.conversions += 1;
  } else {
    this.dailyStats.push({ date: d, clicks: 0, conversions: 1 });
  }

  if (isUnique) {
    this.conversionFingerprints.push(fp);
  }

  if (this.conversionFingerprints.length > 10000) {
    this.conversionFingerprints = this.conversionFingerprints.slice(-5000);
  }
  await this.save();
  return { counted: true, unique: isUnique };
};

// ── Aggregate totals ─────────────────────────────────────────────────────────
trackLinkSchema.virtual('totalClicks').get(function () {
  return this.dailyStats.reduce((s, d) => s + d.clicks, 0);
});
trackLinkSchema.virtual('totalConversions').get(function () {
  return this.dailyStats.reduce((s, d) => s + d.conversions, 0);
});

module.exports = mongoose.models?.TrackLink || mongoose.model('TrackLink', trackLinkSchema);
