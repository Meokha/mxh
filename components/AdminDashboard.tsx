
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, FileText, MessageSquare, ShieldCheck, AlertCircle, 
  Trash2, CheckCircle, XCircle, BarChart3, Search, Filter, 
  MoreVertical, ExternalLink, Calendar, User as UserIcon, Globe,
  Clock, Activity, Zap, ZapOff, Eye, EyeOff, MessageCircle, X,
  ThumbsUp
} from 'lucide-react';
import { MOCK_USERS, MOCK_POSTS } from '../constants';
import { User, Post, Comment } from '../types';

interface ContactRequest {
  id: string;
  userId: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'pending' | 'resolved';
  timestamp: string;
}

const MOCK_CONTACTS: ContactRequest[] = [
  { id: 'ct1', userId: '1', name: 'Sarah Chen', email: 'sarah@nexus.com', subject: 'Lỗi đăng nhập', message: 'Tôi không thể đăng nhập bằng email công ty từ sáng nay.', status: 'pending', timestamp: '10 phút trước' },
  { id: 'ct2', userId: '2', name: 'Marco Rossi', email: 'marco@nexus.com', subject: 'Quên mật khẩu', message: 'Hệ thống không gửi mail reset mật khẩu cho tôi.', status: 'resolved', timestamp: '2 giờ trước' },
];

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'users' | 'posts' | 'contacts'>('users');
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  // Fix: Cast status to the specific union type 'active' | 'hidden' to avoid string inference errors.
  const [posts, setPosts] = useState<Post[]>(MOCK_POSTS.map(p => ({ ...p, status: (p.status || 'active') as 'active' | 'hidden' })));
  const [contacts, setContacts] = useState<ContactRequest[]>(MOCK_CONTACTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [userFilter, setUserFilter] = useState<'all' | 'online' | 'offline'>('all');
  
  // State cho quản lý bình luận
  const [selectedPostForComments, setSelectedPostForComments] = useState<Post | null>(null);

  const handleDeletePost = (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa bài viết này không? Toàn bộ dữ liệu liên quan sẽ mất vĩnh viễn.')) {
      setPosts(posts.filter(p => p.id !== id));
    }
  };

  const handleTogglePostStatus = (id: string) => {
    setPosts(posts.map(p => {
      if (p.id === id) {
        // Fix: Explicitly cast status to 'active' | 'hidden' to match Post type definition.
        return { ...p, status: (p.status === 'active' ? 'hidden' : 'active') as 'active' | 'hidden' };
      }
      return p;
    }));
  };

  const handleDeleteComment = (postId: string, commentId: string) => {
    if (window.confirm('Xóa bình luận này?')) {
      setPosts(posts.map(p => {
        if (p.id === postId) {
          const newList = p.commentsList?.filter(c => c.id !== commentId) || [];
          // Fix: Ensure updatedPost strictly follows the Post interface.
          const updatedPost: Post = { ...p, commentsList: newList, commentsCount: newList.length };
          if (selectedPostForComments?.id === postId) setSelectedPostForComments(updatedPost);
          return updatedPost;
        }
        return p;
      }));
    }
  };

  const handleToggleCommentStatus = (postId: string, commentId: string) => {
    setPosts(posts.map(p => {
      if (p.id === postId) {
        // Fix: Explicitly cast status to 'active' | 'hidden' to match Comment type definition.
        const newList: Comment[] = p.commentsList?.map(c => 
          c.id === commentId ? { ...c, status: (c.status === 'hidden' ? 'active' : 'hidden') as 'active' | 'hidden' } : c
        ) || [];
        const updatedPost: Post = { ...p, commentsList: newList };
        if (selectedPostForComments?.id === postId) setSelectedPostForComments(updatedPost);
        return updatedPost;
      }
      return p;
    }));
  };

  const handleGoToUserProfile = (userId: string) => {
    navigate(`/profile/${userId}`);
  };

  const onlineCount = users.filter(u => u.isOnline).length;
  const offlineCount = users.length - onlineCount;

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = userFilter === 'all' ? true : 
                          userFilter === 'online' ? user.isOnline : !user.isOnline;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20 relative">
      {/* Comments Management Modal/Overlay */}
      {selectedPostForComments && (
        <div className="fixed inset-0 z-[100] flex items-center justify-end bg-black/40 backdrop-blur-sm">
          <div className="w-full max-w-2xl h-full bg-white shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-black text-slate-900 text-lg">Quản lý bình luận</h3>
                <p className="text-xs text-slate-500 font-medium">Bài viết của {selectedPostForComments.author.name}</p>
              </div>
              <button 
                onClick={() => setSelectedPostForComments(null)}
                className="p-2 hover:bg-white rounded-full transition-all border border-transparent hover:border-slate-200"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 space-y-6">
              {selectedPostForComments.commentsList && selectedPostForComments.commentsList.length > 0 ? (
                selectedPostForComments.commentsList.map(comment => (
                  <div key={comment.id} className={`flex gap-4 p-4 rounded-3xl border transition-all ${comment.status === 'hidden' ? 'bg-slate-50 border-slate-200 opacity-60' : 'bg-white border-slate-100'}`}>
                    <img src={comment.author.avatar} className="w-10 h-10 rounded-xl object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-black text-sm text-slate-900">{comment.author.name}</p>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">{comment.timestamp}</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed mb-3">{comment.text}</p>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleToggleCommentStatus(selectedPostForComments.id, comment.id)}
                          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${comment.status === 'hidden' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-blue-50 hover:text-blue-600'}`}
                        >
                          {comment.status === 'hidden' ? <><Eye className="w-3 h-3" /> Hiện</> : <><EyeOff className="w-3 h-3" /> Ẩn</>}
                        </button>
                        <button 
                          onClick={() => handleDeleteComment(selectedPostForComments.id, comment.id)}
                          className="flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-lg text-[9px] font-black uppercase tracking-widest transition-all"
                        >
                          <Trash2 className="w-3 h-3" /> Xóa
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-20">
                  <MessageCircle className="w-12 h-12 text-slate-100 mx-auto mb-4" />
                  <p className="text-slate-400 font-black text-xs uppercase tracking-widest">Chưa có bình luận nào</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Quản trị hệ thống</h1>
          <p className="text-slate-500 font-medium text-sm">Giám sát hoạt động doanh nghiệp thời gian thực.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
             <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center text-green-600 animate-pulse"><Zap className="w-4 h-4" /></div>
             <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đang Online</p>
                <p className="text-xs font-black text-slate-900">{onlineCount} nhân viên</p>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard icon={<Users className="w-6 h-6" />} label="Tổng nhân sự" value={users.length.toString()} color="text-blue-600" bgColor="bg-blue-50" />
        <StatCard icon={<Zap className="w-6 h-6" />} label="Trực tuyến" value={onlineCount.toString()} color="text-green-600" bgColor="bg-green-50" />
        <StatCard icon={<ZapOff className="w-6 h-6" />} label="Ngoại tuyến" value={offlineCount.toString()} color="text-slate-400" bgColor="bg-slate-50" />
        <StatCard icon={<AlertCircle className="w-6 h-6" />} label="Hỗ trợ treo" value={contacts.filter(c => c.status === 'pending').length.toString()} color="text-orange-600" bgColor="bg-orange-50" />
      </div>

      {/* Main Content Tabs */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
        <div className="flex border-b border-slate-100">
          <TabButton active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon={<Users className="w-4 h-4" />} label="Quản lý nhân sự" />
          <TabButton active={activeTab === 'posts'} onClick={() => setActiveTab('posts')} icon={<FileText className="w-4 h-4" />} label="Kiểm duyệt nội dung" />
          <TabButton active={activeTab === 'contacts'} onClick={() => setActiveTab('contacts')} icon={<MessageSquare className="w-4 h-4" />} label="Yêu cầu hỗ trợ" />
        </div>

        <div className="p-8">
          {/* Filters Area */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Tìm nhân viên hoặc nội dung..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border-none rounded-2xl py-3 pl-11 pr-4 text-sm font-bold focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
          </div>

          {/* Users Table */}
          {activeTab === 'users' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-50">
                    <th className="pb-4 font-black text-[10px] uppercase text-slate-400 tracking-widest">Thành viên</th>
                    <th className="pb-4 font-black text-[10px] uppercase text-slate-400 tracking-widest">Trạng thái</th>
                    <th className="pb-4 font-black text-[10px] uppercase text-slate-400 tracking-widest">Đăng nhập gần nhất</th>
                    <th className="pb-4 font-black text-[10px] uppercase text-slate-400 tracking-widest text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredUsers.map(user => (
                    <tr key={user.id} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="py-4">
                        <button onClick={() => handleGoToUserProfile(user.id)} className="flex items-center gap-3 text-left hover:text-blue-600 transition-colors">
                          <img src={user.avatar} className="w-10 h-10 rounded-xl shadow-sm" />
                          <div>
                            <p className="text-sm font-black text-slate-900">{user.name}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{user.department}</p>
                          </div>
                        </button>
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                           <div className={`w-2.5 h-2.5 rounded-full ${user.isOnline ? 'bg-green-500' : 'bg-slate-300'}`}></div>
                           <span className={`text-[11px] font-black uppercase tracking-widest ${user.isOnline ? 'text-green-600' : 'text-slate-400'}`}>
                             {user.isOnline ? 'Hệ thống' : 'Ngoại tuyến'}
                           </span>
                        </div>
                      </td>
                      <td className="py-4 font-bold text-xs text-slate-600">{user.lastLogin || 'N/A'}</td>
                      <td className="py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"><ExternalLink className="w-4 h-4" /></button>
                          <button className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"><XCircle className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Posts List - Enhanced Moderation */}
          {activeTab === 'posts' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-50">
                    <th className="pb-4 font-black text-[10px] uppercase text-slate-400 tracking-widest w-1/4">Nội dung</th>
                    <th className="pb-4 font-black text-[10px] uppercase text-slate-400 tracking-widest">Người đăng</th>
                    <th className="pb-4 font-black text-[10px] uppercase text-slate-400 tracking-widest">Trạng thái</th>
                    <th className="pb-4 font-black text-[10px] uppercase text-slate-400 tracking-widest">Tương tác</th>
                    <th className="pb-4 font-black text-[10px] uppercase text-slate-400 tracking-widest text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {posts.map(post => (
                    <tr key={post.id} className={`group transition-colors ${post.status === 'hidden' ? 'bg-slate-50/50 grayscale-[0.5]' : 'hover:bg-slate-50/30'}`}>
                      <td className="py-6 pr-4">
                        <p className="text-xs font-bold text-slate-700 line-clamp-2">{post.content}</p>
                        {post.image && <span className="inline-block mt-2 px-2 py-0.5 bg-green-50 text-green-600 text-[8px] font-black uppercase tracking-widest rounded-md border border-green-100">Kèm hình ảnh</span>}
                      </td>
                      <td className="py-6">
                        <div className="flex items-center gap-2">
                          <img src={post.author.avatar} className="w-8 h-8 rounded-lg object-cover" />
                          <span className="text-xs font-black text-slate-900">{post.author.name}</span>
                        </div>
                      </td>
                      <td className="py-6">
                        <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full border ${post.status === 'active' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-slate-200 text-slate-600 border-slate-300'}`}>
                          {post.status === 'active' ? 'Công khai' : 'Bị ẩn'}
                        </span>
                      </td>
                      <td className="py-6">
                         <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1"><ThumbsUp className="w-3 h-3" /> {post.likes}</span>
                            <button 
                              onClick={() => setSelectedPostForComments(post)}
                              className="text-[10px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-1 hover:underline"
                            >
                              <MessageCircle className="w-3 h-3" /> {post.commentsCount} bình luận
                            </button>
                         </div>
                      </td>
                      <td className="py-6 text-right">
                        <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => handleTogglePostStatus(post.id)}
                            className={`p-2 rounded-xl transition-all ${post.status === 'active' ? 'text-slate-400 hover:bg-blue-50 hover:text-blue-600' : 'text-blue-600 bg-blue-50 hover:bg-blue-100'}`}
                            title={post.status === 'active' ? 'Ẩn bài viết' : 'Hiện bài viết'}
                          >
                            {post.status === 'active' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                          <button 
                            onClick={() => handleDeletePost(post.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                            title="Xóa vĩnh viễn"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Contacts Tab */}
          {activeTab === 'contacts' && (
            <div className="space-y-4">
              {contacts.map(contact => (
                <div key={contact.id} className="p-6 rounded-[2.5rem] border bg-white border-slate-100">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center font-black text-lg text-slate-400">
                        {contact.name[0]}
                      </div>
                      <div>
                        <h4 className="font-black text-sm text-slate-900">{contact.name}</h4>
                        <p className="text-xs text-slate-400 font-bold">{contact.email} • {contact.timestamp}</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed italic">"{contact.message}"</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const calculateInactiveDays = (lastLogin: string) => {
  try {
    const [datePart] = lastLogin.split(' ');
    const [day, month, year] = datePart.split('/').map(Number);
    const lastDate = new Date(year, month - 1, day);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - lastDate.getTime());
    return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)) - 1);
  } catch (e) { return 0; }
};

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string; color: string; bgColor: string }> = ({ icon, label, value, color, bgColor }) => (
  <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-200 flex flex-col items-center text-center gap-3">
    <div className={`w-12 h-12 ${bgColor} ${color} rounded-2xl flex items-center justify-center shadow-sm`}>
      {icon}
    </div>
    <div>
      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-xl font-black text-slate-900">{value}</p>
    </div>
  </div>
);

const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex-1 flex items-center justify-center gap-2 py-5 text-[10px] font-black uppercase tracking-[0.2em] transition-all border-b-4 ${active ? 'border-blue-600 text-blue-600 bg-blue-50/30' : 'border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50/50'}`}
  >
    {icon}
    {label}
  </button>
);

export default AdminDashboard;
