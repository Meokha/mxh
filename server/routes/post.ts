
import express from 'express';
import Post from '../models/Post';
import { redisService } from '../services/redis';

const router = express.Router();

// Get all active posts (with Redis caching)
router.get('/', async (req, res) => {
  try {
    const cachedPosts = await redisService.get('global_feed');
    if (cachedPosts) {
      return res.json(cachedPosts);
    }

    const posts = await Post.find({ status: 'active' })
      .populate('authorId', 'name avatar')
      .sort({ createdAt: -1 });
    
    await redisService.set('global_feed', posts, 300); // Cache for 5 mins
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching posts' });
  }
});

// Create a new post
router.post('/', async (req, res) => {
  try {
    const { authorId, content, image } = req.body;
    
    const newPost = new Post({
      authorId,
      content,
      image,
      status: 'active'
    });

    await newPost.save();
    
    // Invalidate Redis cache
    await redisService.delete('global_feed');
    
    res.status(201).json(newPost);
  } catch (error) {
    res.status(500).json({ message: 'Error creating post' });
  }
});

// Admin: Delete/Moderate post
router.delete('/:id', async (req, res) => {
  try {
    await Post.findByIdAndDelete(req.params.id);
    await redisService.delete('global_feed');
    res.json({ message: 'Post deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting post' });
  }
});

export default router;
