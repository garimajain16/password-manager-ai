#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('🔐 Password Manager AI - Setup Script');
console.log('=====================================\n');

// Check if .env already exists
const envPath = path.join(__dirname, 'server', '.env');
if (fs.existsSync(envPath)) {
    console.log('⚠️  .env file already exists in server directory.');
    console.log('   If you want to regenerate it, please delete it first.\n');
    process.exit(0);
}

// Generate secure keys
const jwtSecret = crypto.randomBytes(32).toString('base64');
const encryptionKey = crypto.randomBytes(32).toString('base64');

// Create .env file
const envContent = `# MongoDB Connection
# For local MongoDB installation:
MONGO_URI=mongodb://localhost:27017/password_manager_ai
# For MongoDB Atlas (cloud), replace with your connection string:
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/password_manager_ai

# JWT Secret - Auto-generated secure key
JWT_SECRET=${jwtSecret}

# Encryption Key - Auto-generated secure key
ENCRYPTION_KEY=${encryptionKey}

# Server Port (optional, defaults to 5000)
PORT=5000
`;

try {
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Created server/.env file with secure keys');
    console.log('✅ JWT_SECRET and ENCRYPTION_KEY have been auto-generated');
    console.log('\n📝 Next steps:');
    console.log('1. Update MONGO_URI in server/.env with your MongoDB connection string');
    console.log('2. Run: npm run install-all');
    console.log('3. Run: npm run dev');
    console.log('\n🔒 Keep your .env file secure and never commit it to version control!');
} catch (error) {
    console.error('❌ Error creating .env file:', error.message);
    process.exit(1);
}