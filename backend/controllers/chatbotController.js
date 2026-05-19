const ChatbotDataset = require('../models/ChatbotDataset');
const natural = require('natural');

let cachedDataset = null;
let tfidf = null;

// Initialize the dataset and TF-IDF model from MongoDB
const initializeChatbot = async () => {
    if (tfidf) return; // Already initialized

    try {
        console.log('Training Chatbot model from MongoDB dataset...');
        const dataset = await ChatbotDataset.find({});
        
        if (dataset.length === 0) {
            console.warn('Chatbot dataset is empty in MongoDB. Make sure to run the seeder first.');
            return;
        }

        cachedDataset = dataset;

        const TfIdf = natural.TfIdf;
        tfidf = new TfIdf();

        cachedDataset.forEach((doc) => {
            tfidf.addDocument(doc.question);
        });

        console.log('Chatbot TF-IDF model successfully initialized with', cachedDataset.length, 'entries from DB.');
    } catch (err) {
        console.error('Failed to initialize chatbot dataset from MongoDB:', err.message);
    }
};

exports.queryChatbot = async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ message: 'Query is required' });

    // Detect intent for AutoPay explicitly
    if (query.toLowerCase().includes('autopay') && (query.toLowerCase().includes('stop') || query.toLowerCase().includes('cancel') || query.toLowerCase().includes('start') || query.toLowerCase().includes('enable'))) {
        return res.json({ 
            answer: "Do you want to continue AutoPay this month?", 
            interactive: 'autopay_toggle' 
        });
    }

    await initializeChatbot();

    if (!tfidf || !cachedDataset) {
        return res.status(500).json({ message: 'Chatbot model is not initialized properly.' });
    }

    let bestMatchIdx = -1;
    let highestScore = 0;

    tfidf.tfidfs(query, function(i, measure) {
      if (measure > highestScore) {
        highestScore = measure;
        bestMatchIdx = i;
      }
    });

    if (bestMatchIdx !== -1 && highestScore > 0.5) { // Threshold for relevance
      return res.json({ 
          answer: cachedDataset[bestMatchIdx].answer,
          category: cachedDataset[bestMatchIdx].category
      });
    }

    res.json({ answer: "I'm sorry, I couldn't find an exact answer to your query in my database. Please try rephrasing or contact support." });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
