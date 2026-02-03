
import mongoose from 'mongoose';
import User from './models/User';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/nexuswork';

export const seedUsers = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    
    const users = [
      {
        name: 'Dinh Van Dong',
        email: 'dinhvandong@gmail.com',
        password: '123456', // In production, hash this
        role: 'USER',
        department: 'Engineering',
        avatar: 'https://picsum.photos/seed/dong/200'
      },
      {
        name: 'System Admin',
        email: 'admin@gmail.com',
        password: '123456',
        role: 'ADMIN',
        department: 'IT Security',
        avatar: 'https://picsum.photos/seed/admin/200'
      }
    ];

    for (const u of users) {
      const exists = await User.findOne({ email: u.email });
      if (!exists) {
        await User.create(u);
        console.log(`Created user: ${u.email}`);
      }
    }
    
    console.log('Seeding complete.');
  } catch (err) {
    console.error('Seeding error:', err);
  }
};
