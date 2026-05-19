const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const migrate = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/paymentSystem');
    console.log('Connected to DB');

    const users = await User.find({ upiId: { $exists: false } });
    console.log(`Found ${users.length} users without UPI IDs`);

    for (const user of users) {
      const handle = user.email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
      const upiId = `${handle}@slock`;
      user.upiId = upiId;
      await user.save();
      console.log(`Generated UPI ID for ${user.email}: ${upiId}`);
    }

    console.log('Migration complete!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

migrate();
