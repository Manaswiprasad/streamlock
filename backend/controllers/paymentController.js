const Transaction = require('../models/Transaction');
const User = require('../models/User');
const { sendEvent } = require('../kafka/producer');
const bcrypt = require('bcryptjs');

exports.initiatePayment = async (req, res) => {
  try {
    const { amount, description, receiverPhoneNumber, upiPin } = req.body;
    const senderId = req.user.userId;

    if (!receiverPhoneNumber || !upiPin || amount <= 0) {
      return res.status(400).json({ message: 'Invalid payment details' });
    }

    const sender = await User.findById(senderId);
    const receiver = await User.findOne({ phoneNumber: receiverPhoneNumber });

    if (!receiver) {
      return res.status(404).json({ message: 'Receiver Phone Number not found in node registry' });
    }

    if (sender.phoneNumber === receiverPhoneNumber) {
      return res.status(400).json({ message: 'Dynamic payment to self is not allowed' });
    }

    // Verify UPI PIN
    const isPinCorrect = await bcrypt.compare(upiPin, sender.upiPin);
    if (!isPinCorrect) {
      return res.status(401).json({ message: 'Invalid UPI PIN' });
    }

    if (sender.balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // Atomic-like update (in a real app use mongoose sessions)
    sender.balance -= Number(amount);
    receiver.balance += Number(amount);
    
    await sender.save();
    await receiver.save();

    // Create Debit Transaction for Sender
    const debitTx = new Transaction({
      userId: sender._id,
      upiId: receiverPhoneNumber, 
      amount,
      type: 'debit',
      description: description || 'Transfer',
      status: 'completed'
    });
    await debitTx.save();

    // Create Credit Transaction for Receiver
    const creditTx = new Transaction({
      userId: receiver._id,
      upiId: sender.phoneNumber, 
      amount,
      type: 'credit',
      description: description || 'Received',
      status: 'completed'
    });
    await creditTx.save();

    // Push event to Kafka for auditing/processing (non-blocking)
    sendEvent('payment-events', {
      action: 'P2P_TRANSFER',
      senderId: sender._id,
      receiverId: receiver._id,
      amount,
      transactionId: debitTx._id
    });

    res.json({ message: 'Payment Successful!', transaction: debitTx });
  } catch (error) {
    console.error('Payment Error:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.checkPaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const transaction = await Transaction.findById(id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });

    res.json(transaction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getTransactionHistory = async (req, res) => {
  try {
    const userId = req.user.userId;
    const transactions = await Transaction.find({ userId }).sort({ createdAt: -1 });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
