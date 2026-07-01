require('dotenv').config();
const mongoose = require('mongoose');
const Member = require('../models/Member');

const seedAdmin = async () => {
  try {
    if (!mongoose.connection.readyState) {
      await mongoose.connect(process.env.MONGO_URI);
    }

    const existingAdmin = await Member.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log('Admin account already exists:', existingAdmin.email);
      return;
    }

    const admin = await Member.create({
      memberId: 'ADMIN-001',
      name: process.env.ADMIN_NAME || 'Gym Owner',
      email: (process.env.ADMIN_EMAIL || 'admin@forgefitness.in').toLowerCase(),
      phone: '0000000000',
      password: process.env.ADMIN_PASSWORD || 'admin123',
      role: 'admin',
      plan: 'None',
      membershipStatus: 'none'
    });

    console.log('Admin account created successfully!');
    console.log('Email:', admin.email);
    console.log('Password:', process.env.ADMIN_PASSWORD || 'admin123');
    console.log('IMPORTANT: Change this password after first login.');
  } catch (error) {
    console.error('Seeding error:', error.message);
  }
};

// Allow running directly via `npm run seed`
if (require.main === module) {
  seedAdmin().then(() => process.exit(0));
}

module.exports = seedAdmin;
