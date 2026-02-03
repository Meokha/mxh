
import { User, Post, Group, Story, Reel, Notification } from './types';

export const MOCK_USER: User = {
  id: 'me',
  name: 'Alex Johnson',
  email: 'alex.j@nexuswork.com',
  avatar: 'https://picsum.photos/seed/alex/200',
  role: 'Senior Product Designer',
  department: 'Design Team',
  isOnline: true,
  lastLogin: '12/02/2025 08:00',
  bio: "Đam mê thiết kế sản phẩm và xây dựng trải nghiệm người dùng tối ưu. Đang dẫn dắt đội ngũ thiết kế tại NexusWork.",
};

export const MOCK_USERS: User[] = [
  { id: '1', name: 'Sarah Chen', email: 'sarah@nexus.com', avatar: 'https://picsum.photos/seed/sarah/200', role: 'Fullstack Dev', department: 'Engineering', isOnline: true, lastLogin: '12/02/2025 09:15', bio: "Kỹ sư phần mềm yêu thích TypeScript và kiến trúc hệ thống phân tán. Thích leo núi vào cuối tuần." },
  { id: '2', name: 'Marco Rossi', email: 'marco@nexus.com', avatar: 'https://picsum.photos/seed/marco/200', role: 'HR Manager', department: 'Human Resources', isOnline: false, lastLogin: '10/02/2025 17:30', bio: "Xây dựng văn hóa doanh nghiệp hạnh phúc và kết nối con người. Luôn sẵn sàng lắng nghe các bạn." },
  { id: '3', name: 'Elena Gilbert', email: 'elena@nexus.com', avatar: 'https://picsum.photos/seed/elena/200', role: 'CEO', department: 'Executive', isOnline: true, lastLogin: '12/02/2025 07:00', bio: "Tầm nhìn đưa NexusWork trở thành nền tảng cộng tác hàng đầu thế giới cho doanh nghiệp." },
  { id: '4', name: 'David Smith', email: 'david@nexus.com', avatar: 'https://picsum.photos/seed/david/200', role: 'QA Lead', department: 'Engineering', isOnline: false, lastLogin: '05/02/2025 11:20', bio: "Chuyên gia về kiểm thử tự động. 'Bug không tự nhiên sinh ra, nó chỉ chuyển từ code này sang code khác'." },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', type: 'tag', user: MOCK_USERS[0], content: 'đã gắn thẻ bạn trong một bài viết: "Cập nhật hệ thống mới..."', timestamp: '5 phút trước', isRead: false, link: '/post/p1' },
  { id: 'n2', type: 'like', user: MOCK_USERS[2], content: 'đã thích bài viết của bạn.', timestamp: '1 giờ trước', isRead: false, link: '/post/p1' },
  { id: 'n3', type: 'comment', user: MOCK_USERS[3], content: 'đã bình luận về ảnh của bạn.', timestamp: '2 giờ trước', isRead: true, link: '/post/p1' },
  { id: 'n4', type: 'group_invite', user: MOCK_USERS[1], content: 'đã mời bạn tham gia nhóm "Coffee & Code".', timestamp: '5 giờ trước', isRead: true, link: '/groups' },
];

export const MOCK_STORIES: Story[] = [
  { id: 's1', user: MOCK_USERS[0], image: 'https://picsum.photos/seed/s1/400/700', isViewed: false },
  { id: 's2', user: MOCK_USERS[1], image: 'https://picsum.photos/seed/s2/400/700', isViewed: false },
  { id: 's3', user: MOCK_USERS[2], image: 'https://picsum.photos/seed/s3/400/700', isViewed: true },
  { id: 's4', user: MOCK_USERS[3], image: 'https://picsum.photos/seed/s4/400/700', isViewed: false },
];

export const MOCK_REELS: Reel[] = [
  { id: 'r1', user: MOCK_USERS[0], videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-working-at-a-coffee-shop-with-a-laptop-4835-large.mp4', description: 'Coffee & Code ☕️💻 #WorkLife', likes: 120, comments: 15 },
  { id: 'r2', user: MOCK_USERS[3], videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-man-working-at-his-desk-34487-large.mp4', description: 'New office setup is fire! 🔥', likes: 85, comments: 8 },
];

export const MOCK_GROUPS: Group[] = [
  { id: 'g1', name: 'Product Launch 2024', description: 'Internal discussions for Q4 launch', memberCount: 45, image: 'https://picsum.photos/seed/launch/200', members: ['1', '2', '3'] },
  { id: 'g2', name: 'Engineering All-Hands', description: 'Tech stack updates and syncs', memberCount: 120, image: 'https://picsum.photos/seed/tech/200', members: ['1', '4'] },
  { id: 'g3', name: 'Company Fun', description: 'Off-topic chat and events', memberCount: 300, image: 'https://picsum.photos/seed/fun/200', members: ['1', '2', '3', '4'] },
];

export const MOCK_POSTS: Post[] = [
  {
    id: 'p1',
    author: MOCK_USERS[0],
    content: "Hào hứng thông báo rằng hệ thống thiết kế mới hiện đã sẵn sàng cho đội ngũ kỹ sư! 🚀 Hãy xem tài liệu trong cổng thông tin nội bộ.",
    likes: 24,
    commentsCount: 5,
    timestamp: '10/02/2025 09:30',
    groupName: 'Engineering All-Hands',
    image: 'https://picsum.photos/seed/design/800/400',
    reactions: [{ type: 'love', count: 10 }, { type: 'like', count: 14 }],
    taggedUsers: [MOCK_USERS[1]],
    commentsList: [
      { id: 'c1', author: MOCK_USERS[1], text: "Trông xịn quá Alex ơi!", timestamp: '1 hour ago' },
      { id: 'c2', author: MOCK_USERS[3], text: "Đã xem qua, rất chất lượng nha.", image: 'https://picsum.photos/seed/comment1/400/300', timestamp: '30 mins ago' }
    ]
  },
  {
    id: 'p2',
    author: MOCK_USERS[2],
    content: "Cuộc họp town hall hôm nay thật tuyệt vời. Hãy giữ vững đà này cho phần còn lại của quý nhé mọi người!",
    likes: 56,
    commentsCount: 12,
    timestamp: '09/02/2025 14:15',
    groupName: 'Executive Updates',
    reactions: [{ type: 'like', count: 40 }, { type: 'wow', count: 16 }]
  }
];
