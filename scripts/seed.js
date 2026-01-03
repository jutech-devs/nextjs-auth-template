const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const DATABASE_URL = process.env.DATABASE_URL || 'mongodb://localhost:27017/nextjs_auth';

// User schema (simplified for seeding)
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  firstName: String,
  lastName: String,
  username: String,
  role: { type: String, enum: ['USER', 'ADMIN', 'MODERATOR'], default: 'USER' },
  emailVerified: Date,
  isActive: { type: Boolean, default: true },
  twoFactorEnabled: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);

async function seedDatabase() {
  try {
    console.log('🌱 Connecting to database...');
    await mongoose.connect(DATABASE_URL);
    
    console.log('🗑️  Clearing existing users...');
    await User.deleteMany({});
    
    console.log('👤 Creating seed users...');
    
    const users = [
      {
        email: 'admin@example.com',
        password: await bcrypt.hash('Admin123!', 12),
        firstName: 'Admin',
        lastName: 'User',
        username: 'admin',
        role: 'ADMIN',
        emailVerified: new Date(),
        isActive: true,
      },
      {
        email: 'user@example.com',
        password: await bcrypt.hash('User123!', 12),
        firstName: 'Regular',
        lastName: 'User',
        username: 'user',
        role: 'USER',
        emailVerified: new Date(),
        isActive: true,
      },
      {
        email: 'moderator@example.com',
        password: await bcrypt.hash('Mod123!', 12),
        firstName: 'Moderator',
        lastName: 'User',
        username: 'moderator',
        role: 'MODERATOR',
        emailVerified: new Date(),
        isActive: true,
      },
      {
        email: 'unverified@example.com',
        password: await bcrypt.hash('Unverified123!', 12),
        firstName: 'Unverified',
        lastName: 'User',
        username: 'unverified',
        role: 'USER',
        emailVerified: null,
        isActive: true,
      },
    ];
    
    await User.insertMany(users);
    
    console.log('✅ Database seeded successfully!');
    console.log('\n📋 Test Accounts:');
    console.log('Admin: admin@example.com / Admin123!');
    console.log('User: user@example.com / User123!');
    console.log('Moderator: moderator@example.com / Mod123!');
    console.log('Unverified: unverified@example.com / Unverified123!');
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Database connection closed');
  }
}

seedDatabase();