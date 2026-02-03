
export type UserRole = string;

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  department: string;
  isOnline: boolean;
  lastLogin?: string; // Thời gian đăng nhập gần nhất
  bio?: string;
  createdAt?: string;
}

export interface Reaction {
  type: 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'angry';
  count: number;
}

export interface Comment {
  id: string;
  author: User;
  text: string;
  image?: string;
  video?: string;
  voiceUrl?: string; // Link ghi âm
  timestamp: string;
  status?: 'active' | 'hidden'; // Trạng thái bình luận
  reactions?: Reaction[];
}

export interface Post {
  id: string;
  author: User;
  content: string;
  image?: string;
  video?: string;
  likes: number;
  reactions?: Reaction[];
  commentsCount: number;
  commentsList?: Comment[];
  timestamp: string;
  repostOf?: Post; 
  taggedUsers?: User[];
  groupName?: string; // Tên nhóm nếu bài viết thuộc về một nhóm
  status?: 'active' | 'hidden'; // Trạng thái bài viết
}

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'tag' | 'mention' | 'group_invite';
  user: User;
  content: string;
  timestamp: string;
  isRead: boolean;
  link?: string;
}

export interface Message {
  id: string;
  senderId: string;
  text?: string;
  image?: string;
  video?: string;
  voiceUrl?: string;
  file?: {
    url: string;
    name: string;
    size: string;
  };
  timestamp: string;
  isVoice?: boolean;
  reactions?: Record<string, string>; 
}

export interface Group {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  image: string;
  createdBy?: string;
  members: string[]; // Danh sách ID người dùng tham gia
}

export interface Story {
  id: string;
  user: User;
  image: string;
  isViewed: boolean;
}

export interface Reel {
  id: string;
  user: User;
  videoUrl: string;
  description: string;
  likes: number;
  comments: number;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
}
