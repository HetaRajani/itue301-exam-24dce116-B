require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');

const seed = async () => {
  await connectDB();
  await Hub.deleteMany({});
  await Hub.insertMany([
    { name: 'Anand Hub', city: 'Anand', pincode: '388001' },
    { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001' },
    { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: false },
  ]);
  console.log('Hubs seeded');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
