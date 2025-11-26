import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import logger from '../config/logger.js';

dotenv.config();

/**
 * Database migration script
 */

const createIndexes = async () => {
  try {
    logger.info('Creating database indexes...');

    // User indexes
    await User.collection.createIndex({ email: 1 }, { unique: true });
    await User.collection.createIndex({ username: 1 }, { unique: true });
    await User.collection.createIndex({ createdAt: -1 });
    await User.collection.createIndex({ role: 1 });
    await User.collection.createIndex({ isActive: 1 });
    await User.collection.createIndex({ passwordResetToken: 1 }, { sparse: true });
    await User.collection.createIndex({ emailVerificationToken: 1 }, { sparse: true });

    logger.info('Indexes created successfully');
  } catch (error) {
    logger.error('Error creating indexes:', error);
    throw error;
  }
};

const seedAdminUser = async () => {
  try {
    logger.info('Checking for admin user...');

    const adminExists = await User.findOne({ role: 'admin' });

    if (!adminExists) {
      logger.info('Creating default admin user...');

      const admin = new User({
        email: 'admin@example.com',
        password: 'Admin123!@#',
        username: 'admin',
        firstName: 'System',
        lastName: 'Administrator',
        role: 'admin',
        isActive: true,
        isEmailVerified: true
      });

      await admin.save();

      logger.info('Admin user created successfully');
      logger.info('Email: admin@example.com');
      logger.info('Password: Admin123!@#');
      logger.info('IMPORTANT: Change this password immediately!');
    } else {
      logger.info('Admin user already exists');
    }
  } catch (error) {
    logger.error('Error seeding admin user:', error);
    throw error;
  }
};

const migrate = async () => {
  try {
    logger.info('Starting database migration...');

    // Connect to database
    const dbUrl = process.env.DATABASE_URL;
    await mongoose.connect(dbUrl, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    logger.info('Connected to database');

    // Run migrations
    await createIndexes();
    await seedAdminUser();

    logger.info('Migration completed successfully');

    // Close connection
    await mongoose.connection.close();
    logger.info('Database connection closed');

    process.exit(0);
  } catch (error) {
    logger.error('Migration failed:', error);
    process.exit(1);
  }
};

// Run migration
migrate();
