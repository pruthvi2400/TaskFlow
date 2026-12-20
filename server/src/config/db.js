import mongoose from 'mongoose';
import { config } from './config.js';
import { setServers } from 'dns';

// Use public DNS resolvers to ensure SRV record resolution works on all networks.
// On some Windows environments the system DNS resolver cannot resolve MongoDB Atlas
// SRV records (ECONNREFUSED); explicitly setting 8.8.8.8 and 1.1.1.1 resolves this.
setServers(['8.8.8.8', '1.1.1.1']);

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