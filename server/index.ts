
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import mongoose from 'mongoose';
import { createServer } from 'http';
import { Server } from 'socket.io';
import authRoutes from './routes/auth';
import postRoutes from './routes/post';
import chatRoutes from './routes/chat';
import { seedUsers } from './seedAdmin';
import { redisService } from './services/redis';
import Message from './models/Message';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "*" }
});

const PORT = process.env.PORT || 3000;

app.use(cors() as any);
app.use(express.json({ limit: '50mb' }) as any);

// Routes
app.use('/api/auth', authRoutes as any);
app.use('/api/posts', postRoutes as any);
app.use('/api/chat', chatRoutes as any);

app.use(express.static(path.join(__dirname, '../client/dist')) as any);

// Enhanced WebSocket Logic
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_conversation', (data) => {
    const { userId, recipientId } = data;
    const roomId = [userId, recipientId].sort().join('_');
    socket.join(roomId);
    console.log(`User ${userId} joined room ${roomId}`);
  });

  socket.on('send_message', async (data) => {
    const { senderId, recipientId, text, attachments } = data;
    const roomId = [senderId, recipientId].sort().join('_');
    
    try {
      // 1. Persistence
      const newMessage = new Message({
        conversationId: roomId,
        senderId,
        recipientId,
        text,
        attachments
      });
      await newMessage.save();

      // 2. Real-time broadcast
      io.to(roomId).emit('receive_message', newMessage);
      
      // 3. Update Redis presence or unread counters (Optional extension)
      await redisService.set(`unread:${recipientId}:${senderId}`, true);
      
    } catch (err) {
      console.error('Socket error:', err);
    }
  });

  socket.on('typing', (data) => {
    const { senderId, recipientId, isTyping } = data;
    const roomId = [senderId, recipientId].sort().join('_');
    socket.to(roomId).emit('user_typing', { userId: senderId, isTyping });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/nexuswork';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    seedUsers(); 
  })
  .catch(err => console.error('MongoDB error:', err));

app.get('*', (req: any, res: any) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

httpServer.listen(PORT, () => {
  console.log(`Server, WebSocket & Redis-Layer running on http://localhost:${PORT}`);
});
