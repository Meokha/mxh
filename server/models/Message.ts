
import mongoose, { Schema } from 'mongoose';

const MessageSchema = new Schema({
  conversationId: { type: String, required: true }, // e.g. "user1_user2"
  senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  recipientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  attachments: [{ type: String }],
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Message', MessageSchema);
