
import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Feed from './components/Feed';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminDashboard from './components/AdminDashboard';
import { MOCK_USERS, MOCK_GROUPS, MOCK_USER, MOCK_REELS } from './constants';
import { 
  Plus, MessageCircle, MoreHorizontal, UserPlus, Heart, Share2, 
  Camera, ChevronRight, UserCheck, X as XIcon, ArrowRight, 
  Users, Globe, Play, MessageSquare, ShieldAlert, Bell, Info, Search
} from 'lucide-react';
import { User, Group, Post } from './types';

// Các trang phụ trợ
const ReelsPage: React.FC = () => (
  <div className="max-w-md mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
    <div className="flex items-center justify-between mb-8">
      <h1 className="text-3xl font-black text-slate-900 tracking-tight">Reels</h1>
      <button className="p-3 bg-blue-600 text-white rounded-2xl shadow-xl shadow-blue-500/20">
        <Camera className="w-5 h-5" />
      </button>
    </div>
    <div className="space-y-12">
      {MOCK_REELS.map(reel => (
        <div key={reel.id} className="relative aspect-[9/16] bg-slate-900 rounded-[3rem] overflow-hidden shadow-2xl group border-4 border-white">
          <video src={reel.videoUrl} autoPlay muted loop className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
          <div className="absolute bottom-8 left-8 right-16">
            <div className="flex items-center gap-3 mb-4">
              <img src={reel.user.avatar} className="w-10 h-10 rounded-xl border-2 border-white shadow-lg" />
              <div>
                <h4 className="font-black text-white text-sm">{reel.user.name}</h4>
                <button className="text-[10px] font-black text-blue-400 uppercase tracking-widest hover:text-white transition-colors">Follow</button>
              </div>
            </div>
            <p className="text-sm text-white/90 font-medium leading-relaxed">{reel.description}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const GroupsPage: React.FC = () => {
  const { user } = useAuth();
  const [groups, setGroups] = useState<Group[]>(MOCK_GROUPS);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  const selectedGroup = groups.find(g => g.id === selectedGroupId);
  const isMember = user && selectedGroup?.members.includes(user.id);

  if (selectedGroup) {
    return (
      <div className="space-y-8 animate-in fade-in">
        <button onClick={() => setSelectedGroupId(null)} className="flex items-center gap-2 text-xs font-black text-slate-400 hover:text-blue-600 uppercase tracking-widest">
          <ArrowRight className="w-4 h-4 rotate-180" /> Quay lại
        </button>
        <div className="bg-white rounded-[3rem] overflow-hidden border border-slate-200">
           <div className="h-48 bg-slate-200 relative">
              <img src={selectedGroup.image} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40"></div>
              <div className="absolute bottom-6 left-8 text-white">
                <h1 className="text-3xl font-black">{selectedGroup.name}</h1>
                <p className="text-sm opacity-80">{selectedGroup.memberCount} thành viên</p>
              </div>
           </div>
           <div className="p-8">
             {isMember ? <Feed /> : <div className="p-12 text-center text-slate-400 uppercase font-black text-xs">Tham gia nhóm để xem bài viết</div>}
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Khám phá Nhóm</h1>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {groups.map(g => (
          <div key={g.id} onClick={() => setSelectedGroupId(g.id)} className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden cursor-pointer hover:shadow-xl transition-all">
            <img src={g.image} className="h-40 w-full object-cover" />
            <div className="p-6">
              <h3 className="font-black text-slate-900 mb-1">{g.name}</h3>
              <p className="text-xs text-slate-500 line-clamp-2">{g.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ProfilePage: React.FC = () => {
  const { userId } = useParams<{ userId?: string }>();
  const { user: currentUser } = useAuth();
  const profileUser = userId && userId !== 'me' ? MOCK_USERS.find(u => u.id === userId) : currentUser;

  if (!profileUser) return <div className="p-10 text-center font-black">User Not Found</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white rounded-[3rem] overflow-hidden shadow-sm border border-slate-200">
        <div className="h-48 bg-blue-600"></div>
        <div className="px-12 pb-12 -mt-12">
          <img src={profileUser.avatar} className="w-32 h-32 rounded-[2rem] border-8 border-white shadow-xl mb-6 object-cover" />
          <h1 className="text-4xl font-black text-slate-900 mb-2">{profileUser.name}</h1>
          <p className="text-blue-600 font-black text-xs uppercase tracking-widest mb-8">{profileUser.role} • {profileUser.department}</p>
          <div className="border-t border-slate-100 pt-8">
            <Feed authorId={profileUser.id} />
          </div>
        </div>
      </div>
    </div>
  );
};

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [email, setEmail] = useState('dinhvandong@gmail.com');
  const [password, setPassword] = useState('123456');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const userToLogin = email === 'admin@gmail.com' 
      ? { ...MOCK_USER, email: 'admin@gmail.com', name: 'System Admin', role: 'ADMIN' }
      : MOCK_USER;
    login(userToLogin);
    navigate(from, { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-[3rem] p-12 shadow-2xl">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-blue-600 rounded-[1.5rem] flex items-center justify-center text-white text-3xl font-black mx-auto mb-6">N</div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">NexusWork</h1>
          <p className="text-slate-400 font-bold text-xs uppercase mt-2 tracking-widest">Hệ thống mạng xã hội nội bộ</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-4">Email doanh nghiệp</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-4 focus:ring-blue-500/10" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-4">Mật khẩu</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-6 text-sm font-bold focus:ring-4 focus:ring-blue-500/10" />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-500/20 active:scale-95 transition-all">
            ĐĂNG NHẬP
          </button>
        </form>
      </div>
    </div>
  );
};

const Dashboard: React.FC<{ searchQuery: string; onMessageUser?: (u: User, p?: Post) => void }> = ({ searchQuery, onMessageUser }) => {
  const { user } = useAuth();
  const onlineUsers = MOCK_USERS.filter(u => u.isOnline && u.id !== 'me');

  if (!user) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Banner */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl">
        <div className="relative z-10">
          <h1 className="text-5xl font-black tracking-tighter mb-3">Chào {user.role === 'ADMIN' ? 'System' : user.name.split(' ')[0]}!</h1>
          <p className="text-blue-100 font-medium text-lg">Kết nối và cộng tác cùng đồng nghiệp tại Design Team.</p>
          <div className="mt-8 flex gap-4">
             <span className="px-5 py-2 bg-white/10 backdrop-blur-md rounded-2xl text-[10px] font-black uppercase tracking-widest border border-white/10">
               {user.role === 'ADMIN' ? 'ADMIN' : user.role}
             </span>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Feed */}
        <div className="lg:col-span-8 space-y-8">
          <Feed searchQuery={searchQuery} onShareToChat={onMessageUser} />
        </div>

        {/* Right Sidebar Widgets - Cập nhật chính xác theo ảnh */}
        <div className="lg:col-span-4 space-y-8">
          {/* Đang hoạt động */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
             <div className="flex items-center justify-between mb-6">
                <h3 className="font-black text-slate-400 text-[10px] uppercase tracking-widest">Đang hoạt động ({onlineUsers.length})</h3>
             </div>
             <div className="space-y-6">
                {onlineUsers.slice(0, 3).map(u => (
                  <div key={u.id} className="flex items-center gap-4">
                     <div className="relative">
                       <img src={u.avatar} className="w-11 h-11 rounded-xl object-cover shadow-sm border border-slate-50" />
                       <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                     </div>
                     <div className="flex-1 min-w-0">
                        <p className="text-sm font-black text-slate-900 truncate">{u.name}</p>
                     </div>
                  </div>
                ))}
             </div>
          </div>

          {/* Gợi ý nhóm */}
          <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
             <div className="flex items-center justify-between mb-6">
                <h3 className="font-black text-slate-400 text-[10px] uppercase tracking-widest">Gợi ý nhóm</h3>
                <Link to="/groups" className="text-[9px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-700">Xem tất cả</Link>
             </div>
             <div className="space-y-6">
                {MOCK_GROUPS.slice(0, 3).map(group => (
                  <div key={group.id} className="flex items-center gap-4 group cursor-pointer">
                     <img src={group.image} className="w-12 h-12 rounded-2xl object-cover shadow-sm group-hover:scale-105 transition-transform border border-slate-50" />
                     <div className="flex-1 min-w-0">
                        <p className="text-sm font-black text-slate-900 truncate group-hover:text-blue-600 transition-colors">{group.name}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{group.memberCount} thành viên</p>
                     </div>
                     <button className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                        <UserPlus className="w-4 h-4" />
                     </button>
                  </div>
                ))}
             </div>
          </div>

          {/* Thông báo Announcement - Màu đỏ nhẹ nhàng theo ảnh */}
          <div className="bg-[#fff9f9] p-8 rounded-[2rem] border border-red-50 shadow-sm">
             <h3 className="font-black text-red-400 mb-6 text-[10px] uppercase tracking-widest">Thông báo</h3>
             <p className="text-sm font-bold text-slate-800 leading-relaxed mb-8">
                Hoàn thành bài đánh giá hiệu suất Q2 trước 17:00 hôm nay.
             </p>
             <button className="flex items-center gap-2 text-[10px] font-black text-red-500 uppercase tracking-widest hover:translate-x-1 transition-transform group">
                Chi tiết <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
             </button>
          </div>

          {/* Footer Rights */}
          <div className="px-6 text-center space-y-2">
             <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
             </div>
             <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest leading-loose">
                © 2024 NexusWork | Chính sách bảo mật
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const AppContent = () => {
  const { logout, user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChatUser, setActiveChatUser] = useState<{user: User, sharedPost?: Post} | null>(null);

  const isAdmin = user?.role === 'ADMIN';

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<ProtectedRoute><Layout onLogout={logout} onSearch={setSearchQuery} activeChatUser={activeChatUser} setActiveChatUser={setActiveChatUser}><Dashboard searchQuery={searchQuery} onMessageUser={(u: User, p?: Post) => setActiveChatUser({user: u, sharedPost: p})} /></Layout></ProtectedRoute>} />
      <Route path="/reels" element={<ProtectedRoute><Layout onLogout={logout} activeChatUser={activeChatUser} setActiveChatUser={setActiveChatUser}><ReelsPage /></Layout></ProtectedRoute>} />
      <Route path="/groups" element={<ProtectedRoute><Layout onLogout={logout} activeChatUser={activeChatUser} setActiveChatUser={setActiveChatUser}><GroupsPage /></Layout></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute><Layout onLogout={logout} activeChatUser={activeChatUser} setActiveChatUser={setActiveChatUser}>{isAdmin ? <AdminDashboard /> : <div className="p-20 text-center font-black text-red-500 uppercase">Quyền truy cập bị từ chối</div>}</Layout></ProtectedRoute>} />
      <Route path="/profile/:userId?" element={<ProtectedRoute><Layout onLogout={logout} activeChatUser={activeChatUser} setActiveChatUser={setActiveChatUser}><ProfilePage /></Layout></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App: React.FC = () => (
  <Router><AuthProvider><AppContent /></AuthProvider></Router>
);

export default App;
