
import express from 'express';
import User from '../models/User';

const router = express.Router();

router.post('/login', async (req: any, res: any) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Check if status is active
    if (user.status === 'pending') {
      return res.status(403).json({ message: 'Account pending admin approval' });
    }
    if (user.status === 'rejected') {
      return res.status(403).json({ message: 'Account registration rejected' });
    }

    // In production, use bcrypt.compare
    if (user.password !== password) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({ 
      message: 'Login successful', 
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        avatar: user.avatar
      },
      token: 'fake-jwt-token' 
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/register', async (req: any, res: any) => {
  const { name, email, password, department } = req.body;
  try {
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const newUser = new User({
      name,
      email,
      password, // Hash in production
      department,
      status: 'pending' // Mandatory pending status
    });

    await newUser.save();
    res.status(201).json({ message: 'Registration successful. Waiting for admin approval.' });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed' });
  }
});

// Admin Route: Get pending users
router.get('/pending', async (req: any, res: any) => {
  const users = await User.find({ status: 'pending' });
  res.json(users);
});

// Admin Route: Approve/Reject user
router.post('/approve', async (req: any, res: any) => {
  const { userId, status } = req.body; // status: 'active' or 'rejected'
  await User.findByIdAndUpdate(userId, { status });
  res.json({ message: `User status updated to ${status}` });
});

// Directory: Get all active users for chat
router.get('/directory', async (req: any, res: any) => {
  const users = await User.find({ status: 'active' }).select('-password');
  res.json(users);
});

export default router;
