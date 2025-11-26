import mongoose from 'mongoose';
import logger from './logger.js';

const connectDatabase = async () => {
  try {
    const dbUrl = process.env.NODE_ENV === 'test'
      ? process.env.DATABASE_TEST_URL
      : process.env.DATABASE_URL;

    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    await mongoose.connect(dbUrl, options);

    logger.info('Database connected successfully');

    mongoose.connection.on('error', (err) => {
      logger.error('Database connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('Database disconnected');
    });

    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      logger.info('Database connection closed due to app termination');
      process.exit(0);
    });

  } catch (error) {
    logger.error('Database connection failed:', error);
    process.exit(1);
  }
};

export default connectDatabase;
