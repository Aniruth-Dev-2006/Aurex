/**
 * Mongoose connection singleton for Next.js serverless functions.
 * Re-uses an existing connection on warm invocations (avoids opening
 * a new connection on every request in development / serverless).
 */
import mongoose from 'mongoose';

let cached = global._mongooseCache;
if (!cached) {
  cached = global._mongooseCache = { conn: null, promise: null };
}

export async function connectDB() {
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) throw new Error('MONGODB_URI env variable is not set');

  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000, // fail fast so Vercel doesn't time-kill the function
      connectTimeoutMS: 5000,
    }).catch(err => {
      // Reset cache so the next request retries instead of reusing a failed promise
      cached.promise = null;
      cached.conn   = null;
      throw err;
    });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
