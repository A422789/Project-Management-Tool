import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

describe('Database Connection Integration Test', () => {
  beforeAll(async () => {
    // If not already connected, connect using MONGO_URI
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI);
    }
  });

  afterAll(async () => {
    // Clean up connection
    await mongoose.connection.close();
  });

  test('should connect to MongoDB Atlas successfully', () => {
    // readyState 1 means connected
    expect(mongoose.connection.readyState).toBe(1);
    expect(mongoose.connection.host).toBeDefined();
    console.log(`Connected to host: ${mongoose.connection.host}`);
  });
});
