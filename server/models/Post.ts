
import mongoose, { Schema } from 'mongoose';

const PostSchema = new Schema({
  authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  image: { type: String }, // URL to image
  likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  comments: [{
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    text: { type: String },
    createdAt: { type: Date, default: Date.now }
  }],
  status: { type: String, enum: ['active', 'archived', 'flagged'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Post', PostSchema);
