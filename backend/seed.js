require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    const hubs = [
      {
        name: 'Ahmedabad Central Hub',
        city: 'Ahmedabad',
        pincode: '380001',
        isOperational: true,
      },
      {
        name: 'Surat Diamond Hub',
        city: 'Surat',
        pincode: '395003',
        isOperational: true,
      },
      {
        name: 'Vadodara Express Hub',
        city: 'Vadodara',
        pincode: '390001',
        isOperational: true,
      },
      {
        name: 'Rajkot Maintenance Hub',
        city: 'Rajkot',
        pincode: '360001',
        isOperational: false,
      },
    ];

    for (const hub of hubs) {
      await Hub.findOneAndUpdate(
        { name: hub.name },
        hub,
        { upsert: true, new: true, runValidators: true }
      );
    }
    console.log('Seeded 4 hubs (including 1 non-operational hub).');

    const agentEmail = 'agent@swiftparcel.in';
    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('Agent123!', 10);
      await Customer.create({
        name: 'Ravi Patel (Agent)',
        email: agentEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log('Seeded delivery agent: agent@swiftparcel.in / Agent123!');
    }

    const customerEmail = 'customer@swiftparcel.in';
    const existingCustomer = await Customer.findOne({ email: customerEmail });
    if (!existingCustomer) {
      const hashedPassword = await bcrypt.hash('Customer123!', 10);
      await Customer.create({
        name: 'Deep Tandel',
        email: customerEmail,
        password: hashedPassword,
        phone: '9876501234',
        role: 'customer',
      });
      console.log('Seeded sample customer: customer@swiftparcel.in / Customer123!');
    }

    await mongoose.disconnect();
    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seedData();
