import mongoose from 'mongoose';
import { connectDatabase } from '../server/database.js';

const globalForDb = globalThis;

export async function ensureDatabase() {
  if (mongoose.connection.readyState === 1) return;
  if (!globalForDb.hirelensDbPromise) {
    globalForDb.hirelensDbPromise = connectDatabase().catch(error => {
      globalForDb.hirelensDbPromise = null;
      throw error;
    });
  }
  await globalForDb.hirelensDbPromise;
}
