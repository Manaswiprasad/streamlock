const { Kafka } = require('kafkajs');

// Configure Kafka client
const kafka = new Kafka({
  clientId: 'payment-system',
  brokers: ['localhost:9092'], // Assuming local Kafka setup
  // In production, configure SSL/SASL here
});

const producer = kafka.producer();

const connectProducer = async () => {
  try {
    await producer.connect();
    console.log('Kafka Producer connected');
  } catch (error) {
    console.error('Kafka Producer connection error:', error);
  }
};

const sendEvent = async (topic, message) => {
  try {
    await producer.send({
      topic,
      messages: [{ value: JSON.stringify(message) }],
    });
  } catch (error) {
    console.error(`Failed to send event to topic ${topic}:`, error);
  }
};

module.exports = { connectProducer, sendEvent };
