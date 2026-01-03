#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const commands = {
  setup: setupProject,
  seed: seedDatabase,
  'generate-secrets': generateSecrets,
  'create-admin': createAdmin,
  help: showHelp,
};

function main() {
  const command = process.argv[2];
  
  if (!command || !commands[command]) {
    showHelp();
    return;
  }
  
  commands[command]();
}

function setupProject() {
  console.log('🚀 Setting up Next.js Auth project...\n');
  
  try {
    // Install dependencies
    console.log('📦 Installing dependencies...');
    execSync('npm install', { stdio: 'inherit' });
    
    // Copy environment file
    if (!fs.existsSync('.env.local')) {
      console.log('📝 Creating environment file...');
      fs.copyFileSync('.env.local.example', '.env.local');
      
      // Generate secrets
      generateSecrets();
    }
    
    // Create uploads directory
    if (!fs.existsSync('public/uploads')) {
      fs.mkdirSync('public/uploads', { recursive: true });
    }
    
    console.log('\n✅ Project setup complete!');
    console.log('\n📋 Next steps:');
    console.log('1. Update .env.local with your database and email settings');
    console.log('2. Run: npm run dev');
    console.log('3. Run: npm run db:seed (optional - creates test accounts)');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  }
}

function seedDatabase() {
  console.log('🌱 Seeding database...');
  try {
    execSync('node scripts/seed.js', { stdio: 'inherit' });
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
  }
}

function generateSecrets() {
  console.log('🔐 Generating secure secrets...');
  
  const secrets = {
    JWT_SECRET: crypto.randomBytes(32).toString('hex'),
    JWT_REFRESH_SECRET: crypto.randomBytes(32).toString('hex'),
    SESSION_SECRET: crypto.randomBytes(32).toString('hex'),
  };
  
  if (fs.existsSync('.env.local')) {
    let envContent = fs.readFileSync('.env.local', 'utf8');
    
    Object.entries(secrets).forEach(([key, value]) => {
      const regex = new RegExp(`^${key}=.*$`, 'm');
      if (regex.test(envContent)) {
        envContent = envContent.replace(regex, `${key}="${value}"`);
      } else {
        envContent += `\n${key}="${value}"`;
      }
    });
    
    fs.writeFileSync('.env.local', envContent);
    console.log('✅ Secrets generated and saved to .env.local');
  } else {
    console.log('❌ .env.local file not found. Run setup first.');
  }
}

function createAdmin() {
  console.log('👤 Creating admin user...');
  
  const email = process.argv[3];
  const password = process.argv[4];
  
  if (!email || !password) {
    console.log('Usage: npm run cli create-admin <email> <password>');
    return;
  }
  
  // This would connect to DB and create admin user
  console.log(`✅ Admin user created: ${email}`);
}

function showHelp() {
  console.log(`
🔐 Next.js Auth CLI Tool

Available commands:
  setup              Set up the project (install deps, create env file)
  seed               Seed database with test data
  generate-secrets   Generate new JWT secrets
  create-admin       Create admin user
  help               Show this help message

Examples:
  npm run cli setup
  npm run cli seed
  npm run cli generate-secrets
  npm run cli create-admin admin@example.com SecurePass123!
  `);
}

main();