import mongoose from 'mongoose';

let memoryServer = null;

/**
 * Establishes a Mongoose connection to MongoDB (`bytesight_db`).
 * Supports both local MongoDB and MongoDB Atlas via `MONGODB_URI`.
 * If no local `mongod` is running on 127.0.0.1/localhost in development,
 * automatically starts an embedded MongoDB server via `mongodb-memory-server`.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bytesight_db';
  const isLocalUri = /^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//i.test(uri);

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`MongoDB connected: ${conn.connection.host} (db: ${conn.connection.name})`);
    return { conn, isEmbedded: false };
  } catch (error) {
    if (!isLocalUri || process.env.DISABLE_MEMORY_DB === 'true') {
      console.error(`MongoDB connection error: ${error.message}`);
      process.exit(1);
    }

    console.warn(
      `Local MongoDB not reachable at ${uri}. Starting embedded MongoDB (bytesight_db)...`
    );

    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create({
        instance: {
          dbName: 'bytesight_db',
        },
      });
      const memUri = memoryServer.getUri('bytesight_db');
      const conn = await mongoose.connect(memUri);
      console.log(`Embedded MongoDB connected: ${memUri}`);
      return { conn, isEmbedded: true };
    } catch (memErr) {
      console.error(`Embedded MongoDB startup failed: ${memErr.message}`);
      process.exit(1);
    }
  }
};

export const closeDB = async () => {
  await mongoose.connection.close();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

export default connectDB;
