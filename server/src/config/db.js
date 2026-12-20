import mongoose from 'mongoose';
import { config } from './config.js';

let connection = null;

const connectDB = async () => {
  if (connection) {
    return connection;
  }

  try {
    connection = await mongoose.connect(config.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('Connected to MongoDB');
    return connection;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    throw error;
  }
};

const disconnectDB = async () => {
  if (connection) {
    await mongoose.disconnect();
    connection = null;
    console.log('Disconnected from MongoDB');
  }
};

export { connectDB, disconnectDB };
export default { connectDB, disconnectDB };