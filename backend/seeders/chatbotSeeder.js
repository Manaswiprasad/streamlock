const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const ChatbotDataset = require('../models/ChatbotDataset');

const datasetPath = path.join(__dirname, '../bank_phonepay_chatbot_dataset_2000.json');
const fileContent = fs.readFileSync(datasetPath, 'utf8');
const parsed = JSON.parse(fileContent);

// Map the dataset entries to match the mongoose schema
const scaledData = parsed.dataset.map(item => ({
  question: item.question,
  answer: item.answer,
  category: item.category_name || item.category || 'General'
}));

mongoose.connect('mongodb://127.0.0.1:27017/paymentSystem').then(async () => {
  console.log('Connected to DB');
  await ChatbotDataset.deleteMany({});
  await ChatbotDataset.insertMany(scaledData);
  console.log(`Successfully seeded ${scaledData.length} chatbot dataset entries from the JSON file!`);
  process.exit();
}).catch(err => {
  console.error(err);
  process.exit(1);
});
