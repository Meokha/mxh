
import express from 'express';
import Message from '../models/Message';

const router = express.Router();

// Get message history between two users
router.get('/:userId1/:userId2', async (req, res) => {
  try {
    const { userId1, userId2 } = req.params;
    const conversationId = [userId1, userId2].sort().join('_');
    
    const messages = await Message.find({ conversationId })
      .sort({ createdAt: 1 })
      .limit(50);
      
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching chat history' });
  }
});

export default router;
