const { Kafka } = require('kafkajs');
const Transaction = require('../models/Transaction');

const kafka = new Kafka({
  clientId: 'payment-system',
  brokers: ['localhost:9092'],
});

const consumer = kafka.consumer({ groupId: 'payment-group' });

const startConsumer = async () => {
  try {
    await consumer.connect();
    console.log('Kafka Consumer connected');
    
    // Subscribing to relevant topics
    await consumer.subscribe({ topic: 'payment-events', fromBeginning: true });
    
    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        const event = JSON.parse(message.value.toString());
        console.log(`Received event on topic ${topic}:`, event);
        
        if (topic === 'payment-events') {
          await processPaymentEvent(event);
        }
      },
    });
  } catch (error) {
    console.error('Kafka Consumer connection error:', error);
  }
};

const processPaymentEvent = async (event) => {
  // Simulate processing time
  setTimeout(async () => {
    try {
      if (event.action === 'INITIATE_PAYMENT') {
        // Randomly succeed or fail payment to simulate real world
        const isSuccess = Math.random() > 0.2; 
        const status = isSuccess ? 'completed' : 'failed';
        
        await Transaction.findByIdAndUpdate(event.transactionId, { status });
        console.log(`Transaction ${event.transactionId} marked as ${status}`);
      }
    } catch (err) {
      console.error('Error processing payment event via Kafka:', err);
    }
  }, 3000);
};

module.exports = { startConsumer };
