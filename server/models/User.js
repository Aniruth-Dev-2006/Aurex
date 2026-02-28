const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    // Core identity
    firstName: { type: String, trim: true, default: '' },
    lastName:  { type: String, trim: true, default: '' },
    email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
    workspaceName: { type: String, trim: true, default: '' },

    // Password (optional – OAuth users can set one later)
    password: { type: String, default: null },

    // Profile picture – stored as relative URL path served by /uploads
    avatar: { type: String, default: null },

    // Google OAuth
    googleId: { type: String, default: null },

    // Auth method flags
    authMethod: {
      type: String,
      enum: ['local', 'google', 'both'],
      default: 'local',
    },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password helper
userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return false;
  return bcrypt.compare(enteredPassword, this.password);
};

// Safe public representation (strip sensitive fields)
userSchema.methods.toPublic = function () {
  return {
    id:            this._id,
    firstName:     this.firstName,
    lastName:      this.lastName,
    email:         this.email,
    workspaceName: this.workspaceName,
    avatar:        this.avatar,
    authMethod:    this.authMethod,
    createdAt:     this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);
