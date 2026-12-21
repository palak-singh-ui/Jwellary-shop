import mongoose from 'mongoose';

export const isDbConnected = () => mongoose.connection.readyState === 1;

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.warn('MONGO_URI not set. Using in-memory fallback store until MongoDB is configured.');
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
    console.log('MongoDB connected');
    return true;
  } catch (err) {
    console.warn(`MongoDB unavailable (${err.message}). Running with in-memory fallback store.`);
    return false;
  }
}
