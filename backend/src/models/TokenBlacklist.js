import mongoose from 'mongoose';

/**
 * TokenBlacklist Schema
 * 
 * NOTE: For large-scale production, this should be stored in REDIS
 * due to fast memory checks (O(1)) and automatic key expiration.
 * For MVP/current scale, MongoDB TTL indexes work fine.
 */
const tokenBlacklistSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: true,
      unique: true
    },
    expiresAt: {
      type: Date,
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Auto-delete blacklisted tokens after they expire (TTL index)
tokenBlacklistSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('TokenBlacklist', tokenBlacklistSchema);
