
import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Home, Users, MessageSquare, Bell, Search, LogOut, 
  UserCircle, X, Play, ShieldAlert, Plus
} from 'lucide-react';
import { MOCK_USER, MOCK_USERS, MOCK_NOTIFICATIONS } from '../constants';
import ChatRoom from './ChatRoom';
import { User, Notification } from '../types';
import { useAuth } from '../context/AuthContext';

interface ChatSession {
  id: string;
  participants: User[];
  isGroup: boolean;
  groupName?: string;
  groupAvatar?: string;
  nicknames?: Record<string, string>;
  themeColor?: string;
  wallpaper?: string;
  quickEmoji?: string;
}

interface LayoutProps {
  children: React.ReactNode;
  userRole?: string;
  onLogout?: () => void;
  onSearch?: (query: string) => void;
  activeChatUser?: User | null;
  setActiveChatUser?: (user: User | null) => void;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  onLogout, 
  onSearch,
  activeChatUser,
  setActiveChatUser
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user: currentUser } = useAuth();
  
  const [activeSessions, setActiveSessions] = useState<ChatSession[]>([]);
  const [isMessagePopupOpen, setIsMessagePopupOpen] = useState(false);
  const [isNotificationPopupOpen, setIsNotificationPopupOpen] = useState(false);
  const [isOnlineListOpen, setIsOnlineListOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);

  const messagePopupRef = useRef<HTMLDivElement>(null);
  const notificationPopupRef = useRef<HTMLDivElement>(null);
  const onlineListRef = useRef<HTMLDivElement>(null);

  const isActive = (path: string) => location.pathname === path;
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const isAdmin = currentUser?.role === 'ADMIN';

  const openPrivateChat = (user: User) => {
    const sessionId = `private-${user.id}`;
    setActiveSessions(prev => {
      const existing = prev.find(s => s.id === sessionId);
      if (existing) {
        return [existing, ...prev.filter(s => s.id !== sessionId)];
      }
      const newSession: ChatSession = {
        id: sessionId,
        participants: [user],
        isGroup: false,
        nicknames: {},
        themeColor: '#2563eb',
        quickEmoji: '👍'
      };
      return [newSession, ...prev].slice(0, 4);
    });
    setIsOnlineListOpen(false);
    setIsMessagePopupOpen(false);
    setIsNotificationPopupOpen(false);
  };

  const handleCreateGroupChat = (participants: User[], groupName?: string) => {
    const sessionId = `group-${participants.map(p => p.id).sort().join('-')}`;
    
    setActiveSessions(prev => {
      const existing = prev.find(s => s.id === sessionId);
      if (existing) {
        return [existing, ...prev.filter(s => s.id !== sessionId)];
      }
      
      const newSession: ChatSession = {
        id: sessionId,
        participants: participants,
        isGroup: true,
        groupName: groupName || (participants.length > 2 ? `Nhóm ${participants.length} người` : `Nhóm mới`),
        nicknames: {},
        themeColor: '#7c3aed', 
        quickEmoji: '🙌'
      };
      
      return [...prev, newSession].slice(-4);
    });
  };

  useEffect(() => {
    if (activeChatUser) {
      openPrivateChat(activeChatUser);
      setActiveChatUser?.(null);
    }
  }, [activeChatUser]);

  const updateSession = (sessionId: string, updates: Partial<ChatSession>) => {
    setActiveSessions(prev => prev.map(s => 
      s.id === sessionId ? { ...s, ...updates } : s
    ));
  };

  const closeSession = (sessionId: string) => {
    setActiveSessions(prev => prev.filter(s => s.id !== sessionId));
  };

  const handleNotificationClick = (n: Notification) => {
    setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, isRead: true } : item));
    setIsNotificationPopupOpen(false);
    if (n.link) {
      navigate(n.link);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (messagePopupRef.current && !messagePopupRef.current.contains(event.target as Node)) setIsMessagePopupOpen(false);
      if (notificationPopupRef.current && !notificationPopupRef.current.contains(event.target as Node)) setIsNotificationPopupOpen(false);
      if (onlineListRef.current && !onlineListRef.current.contains(event.target as Node)) setIsOnlineListOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const onlineUsers = MOCK_USERS.filter(u => u.isOnline && u.id !== MOCK_USER.id);

  return (
    <div className="h-screen bg-slate-50 flex flex-col font-sans overflow-hidden">
      <header className="z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200 h-16 flex items-center justify-between px-4 lg:px-8 shrink-0 shadow-sm">
        <div className="flex items-center w-1/4">
          <Link to="/" className="text-blue-600 font-black text-2xl tracking-tighter flex items-center gap-2">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30">N</div>
            <span className="hidden sm:inline">NexusWork</span>
          </Link>
        </div>

        <div className="flex-1 flex justify-center px-4 max-w-2xl">
          <div className="relative w-full group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none" />
            <input 
              type="text" 
              placeholder="Tìm kiếm đồng nghiệp, bài viết, nhóm..." 
              onChange={(e) => onSearch?.(e.target.value)}
              className="w-full bg-slate-100/80 hover:bg-slate-200/50 pl-11 pr-4 py-2.5 rounded-full text-sm font-semibold focus:outline-none focus:ring-4 focus:ring-blue-500/10 border border-transparent focus:border-blue-200 focus:bg-white transition-all duration-300"
            />
          </div>
        </div>

        <div className="flex items-center justify-end w-1/4 gap-1 lg:gap-3">
          <div className="relative" ref={messagePopupRef}>
            <button 
              onClick={() => { setIsMessagePopupOpen(!isMessagePopupOpen); setIsNotificationPopupOpen(false); }}
              className={`p-2.5 rounded-full relative transition-all ${isMessagePopupOpen ? 'bg-blue-50 text-blue-600' : 'hover:bg-slate-100 text-slate-600'}`}
            >
              <MessageSquare className="w-5 h-5" />
            </button>
            {isMessagePopupOpen && (
              <div className="absolute right-0 mt-3 w-80 bg-white rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden z-[60]">
                <div className="p-4 border-b border-slate-50 flex items-center justify-between">
                  <span className="font-black text-xs uppercase tracking-widest text-slate-900">Tin nhắn</span>
                  <button 
                    onClick={() => {
                      const firstUser = MOCK_USERS[0];
                      handleCreateGroupChat([firstUser]);
                      setIsMessagePopupOpen(false);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-100 transition-all"
                  >
                    <Plus className="w-3 h-3" /> Nhóm mới
                  </button>
                </div>
                <div className="max-h-64 overflow-y-auto">
                   {MOCK_USERS.slice(0,6).map(u => (
                     <button key={u.id} onClick={() => openPrivateChat(u)} className="w-full flex items-center gap-3 p-4 hover:bg-slate-50 text-left transition-colors group">
                        <div className="relative">
                          <img src={u.avatar} className="w-10 h-10 rounded-xl object-cover" />
                          {u.isOnline && <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-black text-slate-900 group-hover:text-blue-600 transition-colors truncate">{u.name}</p>
                          <p className="text-[10px] text-slate-400 font-bold truncate">{u.role}</p>
                        </div>
                     </button>
                   ))}
                </div>
              </div>
            )}
          </div>

          <div className="relative" ref={notificationPopupRef}>
            <button 
              onClick={() => { setIsNotificationPopupOpen(!isNotificationPopupOpen); setIsMessagePopupOpen(false); }}
              className={`p-2.5 rounded-full relative transition-all ${isNotificationPopupOpen ? 'bg-blue-50 text-blue-600' : 'hover:bg-slate-100 text-slate-600'}`}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-4 h-4 bg-red-500 text-white text-[8px] font-black flex items-center justify-center rounded-full border-2 border-white">
                  {unreadCount}
                </span>
              )}
            </button>
            {isNotificationPopupOpen && (
              <div className="absolute right-0 mt-3 w-80 bg-white rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden z-[60]">
                <div className="p-4 border-b border-slate-50 flex items-center justify-between">
                  <span className="font-black text-xs uppercase tracking-widest text-slate-900">Thông báo</span>
                  <button onClick={() => setNotifications(prev => prev.map(n => ({...n, isRead: true})))} className="text-[9px] font-bold text-blue-600 hover:underline uppercase">Đánh dấu tất cả</button>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.map(n => (
                    <button 
                      key={n.id} 
                      onClick={() => handleNotificationClick(n)}
                      className={`w-full flex items-start gap-3 p-4 text-left transition-all ${n.isRead ? 'opacity-60' : 'bg-blue-50/30'}`}
                    >
                      <img src={n.user.avatar} className="w-10 h-10 rounded-xl object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] leading-tight text-slate-700">
                          <span className="font-black text-slate-900">{n.user.name}</span> {n.content}
                        </p>
                        <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-tighter">{n.timestamp}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link to="/profile" className="flex items-center gap-2 p-1 hover:bg-slate-100 rounded-full transition-all">
            <img src={currentUser?.avatar || MOCK_USER.avatar} alt="Profile" className="w-8 h-8 rounded-full border border-slate-200 object-cover shadow-sm" />
          </Link>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-200 p-4 gap-2 shrink-0 h-full">
          <nav className="space-y-1">
            <SidebarItem to="/" icon={<Home className="w-5 h-5" />} label="Bảng tin" active={isActive('/')} />
            <SidebarItem to="/reels" icon={<Play className="w-5 h-5" />} label="Reels" active={isActive('/reels')} />
            <SidebarItem to="/groups" icon={<Users className="w-5 h-5" />} label="Nhóm" active={isActive('/groups')} />
            <SidebarItem to="/profile" icon={<UserCircle className="w-5 h-5" />} label="Cá nhân" active={isActive('/profile')} />
            {isAdmin && (
              <SidebarItem to="/admin" icon={<ShieldAlert className="w-5 h-5" />} label="Quản trị" active={isActive('/admin')} />
            )}
          </nav>
          <div className="mt-auto pt-4 border-t border-slate-100 mb-2">
            <button onClick={onLogout} className="w-full flex items-center gap-3 px-4 py-3.5 text-xs font-black text-red-500 hover:bg-red-50 rounded-2xl text-left uppercase tracking-widest transition-all">
              <LogOut className="w-5 h-5" /> Đăng xuất
            </button>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto bg-slate-50 relative hide-scrollbar">
          <div className="max-w-6xl mx-auto py-8 px-6 pb-24">
            {React.Children.map(children, child => {
              if (React.isValidElement(child)) {
                return React.cloneElement(child as any, { onMessageUser: openPrivateChat });
              }
              return child;
            })}
          </div>
        </main>
      </div>

      <div className="fixed bottom-0 right-6 flex flex-row-reverse items-end gap-4 z-[55] pointer-events-none">
        <div className="pointer-events-auto flex flex-col items-end gap-4 mb-6" ref={onlineListRef}>
          {isOnlineListOpen && (
            <div className="w-72 bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
              <div className="p-5 border-b border-slate-50 bg-slate-50/50">
                <h3 className="font-black text-slate-900 text-[10px] uppercase tracking-widest">Đang hoạt động</h3>
              </div>
              <div className="max-h-[350px] overflow-y-auto p-2">
                {onlineUsers.map(user => (
                  <button 
                    key={user.id}
                    onClick={() => openPrivateChat(user)}
                    className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 rounded-2xl transition-all group"
                  >
                    <img src={user.avatar} className="w-10 h-10 rounded-xl object-cover" />
                    <div className="text-left flex-1 min-w-0">
                      <p className="text-xs font-black text-slate-900 group-hover:text-blue-600 truncate">{user.name}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase truncate tracking-tighter">{user.department}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
          <button 
            onClick={() => setIsOnlineListOpen(!isOnlineListOpen)}
            className={`flex items-center gap-3 px-6 py-4 rounded-full shadow-2xl transition-all border-2 active:scale-95 ${
              isOnlineListOpen ? 'bg-white border-blue-600 text-blue-600' : 'bg-blue-600 border-transparent text-white'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-xs font-black uppercase tracking-widest">Bạn bè</span>
          </button>
        </div>

        <div className="pointer-events-auto flex flex-row-reverse items-end gap-4">
          {activeSessions.map(session => (
            <div key={session.id} className="relative animate-in slide-in-from-right-4 duration-300">
              <ChatRoom 
                participants={session.participants}
                isGroup={session.isGroup}
                groupName={session.groupName}
                groupAvatar={session.groupAvatar}
                nicknames={session.nicknames || {}}
                themeColor={session.themeColor || '#2563eb'}
                wallpaper={session.wallpaper}
                quickEmoji={session.quickEmoji}
                onClose={() => closeSession(session.id)} 
                onUpdateSession={(updates) => updateSession(session.id, updates)}
                onCreateGroupChat={handleCreateGroupChat}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const SidebarItem: React.FC<{ to: string; icon: React.ReactNode; label: string; active?: boolean }> = ({ to, icon, label, active }) => (
  <Link 
    to={to} 
    className={`flex items-center gap-3 px-4 py-3.5 text-xs font-black rounded-2xl transition-all uppercase tracking-widest ${
      active ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
    }`}
  >
    <span className="shrink-0">{icon}</span>
    <span className="truncate">{label}</span>
  </Link>
);

export default Layout;
