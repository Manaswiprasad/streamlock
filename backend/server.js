require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');
const autopayRoutes = require('./routes/autopayRoutes');
const budgetRoutes = require('./routes/budgetRoutes');

const { connectProducer } = require('./kafka/producer');
const { startConsumer } = require('./kafka/consumer');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/auth', authRoutes);
app.use('/payment', paymentRoutes);
app.use('/chatbot', chatbotRoutes);
app.use('/autopay', autopayRoutes);
app.use('/budget', budgetRoutes);

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/paymentSystem');
    console.log('MongoDB Connected');

    // Make sure we connect to Kafka, but don't crash if it's unavailable for local simple testing
    await connectProducer();
    await startConsumer();

    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (error) {
    console.error('Failed to start server:', error);
  }
};

startServer();
