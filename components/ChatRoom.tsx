
import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, Phone, Video, Info, X, Minus, Maximize2, Mic, 
  UserPlus, PlayCircle, Plus, Search, ChevronLeft, Palette, 
  Image as ImageIcon, Smile, Type, Star, Film, Heart, ThumbsUp, Check,
  Hash, AtSign, ChevronDown, ChevronRight, BellOff, Bell, User as UserIcon, ShieldCheck,
  FileText, ShieldAlert, Ban, AlertTriangle, Pin, Users as UsersIcon, File, Download, Camera, MessageSquare, Clock
} from 'lucide-react';
import { MOCK_USERS, MOCK_USER } from '../constants';
import { Message, User } from '../types';

interface ChatRoomProps {
  participants: User[];
  isGroup?: boolean;
  groupName?: string;
  groupAvatar?: string;
  nicknames: Record<string, string>;
  themeColor: string;
  wallpaper?: string;
  quickEmoji?: string;
  onClose?: () => void;
  onCreateGroupChat?: (participants: User[], groupName?: string) => void;
  onUpdateSession?: (updates: any) => void;
}

const THEMES = ['#2563eb', '#db2777', '#7c3aed', '#059669', '#ea580c', '#334155'];
const EMOJIS = ['😊', '😂', '😍', '👍', '🔥', '🙌', '🎉', '🚀', '❤️', '🤔'];

const ChatRoom: React.FC<ChatRoomProps> = ({ 
  participants, 
  isGroup = false, 
  groupName,
  groupAvatar,
  nicknames,
  themeColor,
  wallpaper,
  quickEmoji = '👍',
  onClose,
  onCreateGroupChat,
  onUpdateSession
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState<'settings' | 'add' | 'emoji' | 'members' | 'search' | 'none'>('none');
  const [showMutePopup, setShowMutePopup] = useState(false);
  const [muteUntil, setMuteUntil] = useState<string | null>(null);
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [msgSearchTerm, setMsgSearchTerm] = useState('');
  
  // Multi-user Selection State
  const [selectedUsersToAdd, setSelectedUsersToAdd] = useState<User[]>([]);
  const [addStep, setAddStep] = useState<'selection' | 'naming'>('selection');
  const [newGroupName, setNewGroupName] = useState('');
  
  // Settings Sections State
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [activeFileTab, setActiveFileTab] = useState<'media' | 'docs'>('media');
  
  // Pinned Messages (Mock)
  const [pinnedMessages, setPinnedMessages] = useState<Message[]>([]);
  
  // States for @mention feature
  const [showMentionList, setShowMentionList] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const groupAvatarInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (messages.length === 0) {
      const welcome = isGroup ? `Chào mừng đến với cuộc trò chuyện nhóm!` : `Chào bạn! Mình là ${nicknames[participants[0].id] || participants[0].name}.`;
      setMessages([{ id: 'sys-1', senderId: 'system', text: welcome, timestamp: 'Vừa xong' }]);
    }
  }, [participants, isGroup]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isMinimized, activeOverlay]);

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 120)}px`;
    }
  }, [inputValue]);

  const handleSend = (opts: { text?: string; image?: string; video?: string; file?: { url: string; name: string; size: string } }) => {
    const content = opts.text || (opts.image || opts.video || opts.file ? '' : inputValue);
    if (!content.trim() && !opts.image && !opts.video && !opts.file) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: 'me',
      text: content,
      image: opts.image,
      video: opts.video,
      file: opts.file,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      reactions: {}
    };
    setMessages([...messages, newMessage]);
    if (!opts.text && !opts.image && !opts.video && !opts.file) setInputValue('');
    setActiveOverlay('none');
    setShowMentionList(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (file.type.startsWith('image/')) {
        handleSend({ image: dataUrl });
      } else if (file.type.startsWith('video/')) {
        handleSend({ video: dataUrl });
      } else {
        handleSend({ file: { url: dataUrl, name: file.name, size: (file.size / 1024).toFixed(1) + ' KB' } });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGroupAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      onUpdateSession?.({ groupAvatar: dataUrl });
    };
    reader.readAsDataURL(file);
  };

  const togglePinMessage = (msg: Message) => {
    setPinnedMessages(prev => {
      const isPinned = prev.find(p => p.id === msg.id);
      if (isPinned) return prev.filter(p => p.id !== msg.id);
      return [...prev, msg];
    });
  };

  const handleReaction = (msgId: string, emoji: string) => {
    setMessages(prev => prev.map(m => {
      if (m.id === msgId) {
        const reactions = { ...(m.reactions || {}) };
        if (reactions[emoji]) delete reactions[emoji];
        else reactions[emoji] = 'me';
        return { ...m, reactions };
      }
      return m;
    }));
  };

  const confirmCreateGroup = () => {
    if (selectedUsersToAdd.length > 0) {
      // Create new group with current participants AND selected new users
      const allParticipants = [...participants, ...selectedUsersToAdd];
      onCreateGroupChat?.(allParticipants, newGroupName);
      
      // Reset state
      setSelectedUsersToAdd([]);
      setNewGroupName('');
      setAddStep('selection');
      setActiveOverlay('none');
    }
  };

  const toggleUserSelection = (user: User) => {
    setSelectedUsersToAdd(prev => {
      const isSelected = prev.find(u => u.id === user.id);
      if (isSelected) return prev.filter(u => u.id !== user.id);
      return [...prev, user];
    });
  };

  const handleBack = () => {
    if (addStep === 'naming') {
      setAddStep('selection');
    } else if (activeOverlay === 'members' || activeOverlay === 'search' || activeOverlay === 'add') {
      setActiveOverlay('none');
      if (activeOverlay === 'add') {
        setSelectedUsersToAdd([]);
        setAddStep('selection');
      }
    } else {
      setActiveOverlay('none');
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInputValue(value);

    const cursorPosition = e.target.selectionStart || 0;
    const textBeforeCursor = value.substring(0, cursorPosition);
    const lastAtSymbolIndex = textBeforeCursor.lastIndexOf('@');

    if (lastAtSymbolIndex !== -1) {
      const query = textBeforeCursor.substring(lastAtSymbolIndex + 1);
      if (!query.includes(' ')) {
        setMentionQuery(query);
        setShowMentionList(true);
      } else {
        setShowMentionList(false);
      }
    } else {
      setShowMentionList(false);
    }
  };

  const insertMention = (name: string) => {
    const cursorPosition = inputRef.current?.selectionStart || 0;
    const textBeforeCursor = inputValue.substring(0, cursorPosition);
    const lastAtSymbolIndex = textBeforeCursor.lastIndexOf('@');
    
    const textAfterCursor = inputValue.substring(cursorPosition);
    const newValue = inputValue.substring(0, lastAtSymbolIndex) + `@${name} ` + textAfterCursor;
    
    setInputValue(newValue);
    setShowMentionList(false);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleNicknameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      (e.target as HTMLInputElement).blur();
    }
  };

  const chatTitle = isGroup 
    ? (groupName || `Nhóm (${participants.length})`)
    : (nicknames[participants[0].id] || participants[0].name);

  const mentionUsers = [
    ...(isGroup ? [{ id: 'all', name: 'Tất cả mọi người', avatar: '', department: 'Group Tag' }] : []),
    ...participants
  ].filter(u => u.name.toLowerCase().includes(mentionQuery.toLowerCase()));

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const handleMute = (duration: string) => {
    setMuteUntil(duration);
    setShowMutePopup(false);
  };

  const chatMedia = messages.filter(m => m.image || m.video);
  const chatFiles = messages.filter(m => m.file);
  const searchResults = msgSearchTerm.trim() === '' ? [] : messages.filter(m => m.text?.toLowerCase().includes(msgSearchTerm.toLowerCase()));

  return (
    <div className={`w-80 bg-white shadow-2xl border border-slate-200 rounded-t-3xl transition-all duration-300 transform ${isMinimized ? 'h-14' : 'h-[500px]'} flex flex-col overflow-hidden relative pointer-events-auto`}>
      
      <input type="file" ref={fileInputRef} className="hidden" accept="image/*,video/*" onChange={handleFileUpload} />
      <input type="file" ref={docInputRef} className="hidden" onChange={handleFileUpload} />
      <input type="file" ref={groupAvatarInputRef} className="hidden" accept="image/*" onChange={handleGroupAvatarChange} />

      {/* HEADER */}
      <div 
        className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-white rounded-t-3xl cursor-pointer hover:bg-slate-50 transition-colors shrink-0 z-40 shadow-sm"
        onClick={() => isMinimized && setIsMinimized(false)}
      >
        <div className="flex items-center gap-3 min-w-0" onClick={(e) => { e.stopPropagation(); setActiveOverlay('settings'); }}>
          <div className="relative shrink-0 flex items-center">
             {isGroup && groupAvatar ? (
               <img src={groupAvatar} className="w-8 h-8 rounded-xl object-cover border-2 border-white shadow-sm" />
             ) : (
               <div className="flex -space-x-4 items-center">
                 {participants.slice(0, 2).map((p, idx) => (
                    <img key={p.id} src={p.avatar} className={`w-8 h-8 rounded-xl object-cover border-2 border-white shadow-sm ${idx > 0 ? 'z-0' : 'z-10'}`} />
                 ))}
                 {participants.length > 2 && (
                   <div className="w-8 h-8 rounded-xl bg-slate-100 border-2 border-white shadow-sm flex items-center justify-center text-[9px] font-black text-slate-500 z-0">
                     +{participants.length - 2}
                   </div>
                 )}
               </div>
             )}
          </div>
          <div className="flex flex-col min-w-0">
            <h3 className="font-black text-slate-900 text-[11px] truncate tracking-tight flex items-center gap-1">
              {chatTitle}
              {muteUntil && <BellOff className="w-2 h-2 text-slate-400" />}
            </h3>
            {!isMinimized && <span className="text-[8px] text-green-500 font-black uppercase tracking-widest leading-none">Đang hoạt động</span>}
          </div>
        </div>

        <div className="flex items-center gap-0.5">
          {!isMinimized && (
            <>
              <button className="p-1.5 text-slate-400 hover:text-blue-600 transition-all"><Phone className="w-4 h-4" /></button>
              <button className="p-1.5 text-slate-400 hover:text-blue-600 transition-all"><Video className="w-4 h-4" /></button>
              <button onClick={(e) => { e.stopPropagation(); setActiveOverlay('add'); }} className="p-1.5 text-slate-400 hover:text-blue-600 transition-all"><UserPlus className="w-4 h-4" /></button>
            </>
          )}
          <div className="w-[1px] h-3 bg-slate-100 mx-1"></div>
          <button onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg">
            {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
          </button>
          <button onClick={(e) => { e.stopPropagation(); onClose?.(); }} className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg"><X className="w-3.5 h-3.5" /></button>
        </div>
      </div>

      {/* MUTE NOTIFICATIONS POPUP */}
      {!isMinimized && showMutePopup && (
        <div className="absolute inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowMutePopup(false)}></div>
          <div className="relative w-full max-w-[240px] bg-white rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in duration-200">
            <div className="p-5 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
              <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Tắt thông báo</h4>
              <button onClick={() => setShowMutePopup(false)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-2 space-y-1">
              {[
                { label: 'Trong 15 phút', value: '15p' },
                { label: 'Trong 30 phút', value: '30p' },
                { label: 'Trong 1 giờ', value: '1h' },
                { label: 'Trong 24 giờ', value: '24h' },
                { label: 'Cho đến khi bật lại', value: 'forever' }
              ].map(opt => (
                <button 
                  key={opt.value} 
                  onClick={() => handleMute(opt.label)}
                  className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 rounded-2xl text-left transition-all group"
                >
                  <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <Clock className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-black text-slate-700">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* OVERLAY PANEL */}
      {!isMinimized && activeOverlay !== 'none' && (
        <div className="absolute inset-0 bg-white z-[50] flex flex-col animate-in slide-in-from-bottom-4 duration-200">
          <div className="p-4 border-b border-slate-100 flex items-center gap-2 bg-slate-50/50 shrink-0">
            <button 
              onClick={handleBack}
              className="p-1.5 hover:bg-white rounded-full transition-all"
            >
              <ChevronLeft className="w-4 h-4 text-slate-600" />
            </button>
            <h4 className="font-black text-slate-900 text-[10px] uppercase tracking-widest flex-1">
              {activeOverlay === 'settings' ? 'Cài đặt' : 
               activeOverlay === 'add' ? (addStep === 'selection' ? 'Thêm thành viên' : 'Đặt tên nhóm') : 
               activeOverlay === 'members' ? 'Thành viên nhóm' : 
               activeOverlay === 'search' ? 'Tìm kiếm tin nhắn' : 'Emoji'}
            </h4>
            <button onClick={() => { setActiveOverlay('none'); setSelectedUsersToAdd([]); setAddStep('selection'); }} className="p-1.5 hover:bg-white rounded-full transition-all"><X className="w-4 h-4" /></button>
          </div>

          <div className="flex-1 overflow-y-auto hide-scrollbar bg-white">
            {activeOverlay === 'settings' && (
              <div className="flex flex-col">
                {/* Header Information (Profile Style) */}
                <div className="p-5 py-6 flex flex-col items-center text-center gap-1 border-b border-slate-50">
                   <div 
                    className={`relative mb-1 ${isGroup ? 'cursor-pointer group/avatar' : ''}`}
                    onClick={() => isGroup && groupAvatarInputRef.current?.click()}
                   >
                      <img src={isGroup && groupAvatar ? groupAvatar : participants[0].avatar} className="w-16 h-16 rounded-[1.5rem] object-cover shadow-lg border-2 border-white transition-transform group-hover/avatar:scale-105" />
                      {isGroup && (
                        <div className="absolute inset-0 bg-black/20 rounded-[1.5rem] opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center transition-opacity">
                           <Camera className="w-5 h-5 text-white" />
                        </div>
                      )}
                      {!isGroup && participants[0].isOnline && <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>}
                   </div>
                   <h5 className="text-[13px] font-black text-slate-900">{chatTitle}</h5>
                   <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Đang hoạt động</p>
                   
                   <div className="mt-2.5 flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-3 py-1 rounded-full shadow-sm">
                      <ShieldCheck className="w-3 h-3 text-slate-400" />
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-tighter">Được mã hóa đầu cuối</span>
                   </div>

                   {/* Quick Action Buttons */}
                   <div className="mt-4 flex gap-6">
                      {!isGroup && (
                        <div className="flex flex-col items-center gap-1.5">
                          <button className="w-9 h-9 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500 hover:bg-blue-600 hover:text-white transition-all shadow-sm">
                            <UserIcon className="w-4 h-4" />
                          </button>
                          <span className="text-[7px] font-black text-slate-400 uppercase tracking-tighter">Trang cá nhân</span>
                        </div>
                      )}
                      <div className="flex flex-col items-center gap-1.5">
                        <button 
                          onClick={() => {
                            if (muteUntil) setMuteUntil(null);
                            else setShowMutePopup(true);
                          }}
                          className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all shadow-sm ${
                            muteUntil ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-blue-600 hover:text-white'
                          }`}
                        >
                          {muteUntil ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                        </button>
                        <span className="text-[7px] font-black text-slate-400 uppercase tracking-tighter">
                          {muteUntil ? 'Bật lại' : 'Tắt thông báo'}
                        </span>
                      </div>
                      <div className="flex flex-col items-center gap-1.5">
                        <button 
                          onClick={() => setActiveOverlay('search')}
                          className="w-9 h-9 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                        >
                          <Search className="w-4 h-4" />
                        </button>
                        <span className="text-[7px] font-black text-slate-400 uppercase tracking-tighter">Tìm kiếm</span>
                      </div>
                   </div>
                   {muteUntil && (
                     <p className="mt-2 text-[8px] font-black text-slate-400 uppercase bg-slate-100 px-3 py-1 rounded-full">Đang tắt: {muteUntil}</p>
                   )}
                </div>

                {/* Categories (Accordion Style) */}
                <div className="flex flex-col">
                   <SettingsCategory 
                      icon={<Info className="w-4 h-4" />} 
                      label="Thông tin về đoạn chat" 
                      isOpen={expandedSection === 'info'}
                      onClick={() => toggleSection('info')}
                   >
                      <div className="p-4 space-y-4">
                         {isGroup ? (
                           <div className="space-y-4">
                              <div className="space-y-2">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-2">Tên nhóm</label>
                                <input 
                                  type="text" 
                                  value={groupName || ''} 
                                  onChange={(e) => onUpdateSession?.({ groupName: e.target.value })} 
                                  onKeyDown={handleNicknameKeyDown}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-[11px] font-bold" 
                                  placeholder="Nhập tên nhóm..."
                                />
                              </div>
                              <button 
                                onClick={() => setActiveOverlay('members')}
                                className="w-full flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-2xl transition-all group"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
                                    <UsersIcon className="w-4 h-4" />
                                  </div>
                                  <div className="text-left">
                                    <p className="text-[11px] font-black text-slate-900 uppercase">Thành viên nhóm</p>
                                    <p className="text-[9px] text-slate-400 font-bold">{participants.length + 1} thành viên</p>
                                  </div>
                                </div>
                                <ChevronRight className="w-4 h-4 text-slate-300" />
                              </button>
                           </div>
                         ) : (
                           <div className="space-y-3">
                              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-2 flex items-center gap-2">
                                <Pin className="w-3 h-3" /> Tin nhắn đã ghim
                              </label>
                              {pinnedMessages.length > 0 ? (
                                <div className="space-y-2">
                                  {pinnedMessages.map(msg => (
                                    <div key={msg.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl relative group/pin">
                                       <p className="text-[10px] text-slate-600 line-clamp-2">{msg.text}</p>
                                       {msg.image && <img src={msg.image} className="mt-2 rounded-lg w-full h-20 object-cover" />}
                                       <button 
                                         onClick={() => togglePinMessage(msg)}
                                         className="absolute top-1 right-1 opacity-0 group-hover/pin:opacity-100 p-1 text-red-400 hover:text-red-600 transition-opacity"
                                       >
                                         <X className="w-3 h-3" />
                                       </button>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="py-8 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                                   <Pin className="w-6 h-6 text-slate-200 mx-auto mb-2" />
                                   <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest px-4">Chưa có tin nhắn ghim</p>
                                </div>
                              )}
                           </div>
                         )}
                      </div>
                   </SettingsCategory>

                   <SettingsCategory 
                      icon={<Palette className="w-4 h-4" />} 
                      label="Tùy chỉnh đoạn chat" 
                      isOpen={expandedSection === 'customize'}
                      onClick={() => toggleSection('customize')}
                   >
                      <div className="p-4 space-y-6">
                         <div className="space-y-3">
                           <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-2">Biệt danh thành viên</label>
                           {participants.map(p => (
                             <div key={p.id} className="flex items-center gap-3">
                               <img src={p.avatar} className="w-8 h-8 rounded-lg" />
                               <input 
                                 type="text" 
                                 value={nicknames[p.id] || ''} 
                                 placeholder={p.name} 
                                 onChange={(e) => onUpdateSession?.({ nicknames: { ...nicknames, [p.id]: e.target.value } })} 
                                 onKeyDown={handleNicknameKeyDown}
                                 className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] font-bold" 
                               />
                             </div>
                           ))}
                         </div>
                         <div className="space-y-3">
                           <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-2">Chủ đề & Màu sắc</label>
                           <div className="flex flex-wrap gap-2.5 px-2">
                             {THEMES.map(color => (
                               <button key={color} onClick={() => onUpdateSession?.({ themeColor: color })} className={`w-8 h-8 rounded-full border-2 ${themeColor === color ? 'border-slate-900 scale-110' : 'border-transparent shadow-sm'}`} style={{ backgroundColor: color }} />
                             ))}
                           </div>
                         </div>
                      </div>
                   </SettingsCategory>

                   <SettingsCategory 
                      icon={<FileText className="w-4 h-4" />} 
                      label="File phương tiện & file" 
                      isOpen={expandedSection === 'files'}
                      onClick={() => toggleSection('files')}
                   >
                      <div className="flex flex-col">
                        <div className="flex border-b border-slate-50">
                          <button 
                            onClick={() => setActiveFileTab('media')}
                            className={`flex-1 py-3 text-[9px] font-black uppercase tracking-widest transition-all ${activeFileTab === 'media' ? 'text-blue-600 bg-blue-50/50' : 'text-slate-400 hover:bg-slate-50'}`}
                          >
                            File phương tiện
                          </button>
                          <button 
                            onClick={() => setActiveFileTab('docs')}
                            className={`flex-1 py-3 text-[9px] font-black uppercase tracking-widest transition-all ${activeFileTab === 'docs' ? 'text-blue-600 bg-blue-50/50' : 'text-slate-400 hover:bg-slate-50'}`}
                          >
                            File
                          </button>
                        </div>
                        <div className="p-4">
                          {activeFileTab === 'media' ? (
                            chatMedia.length > 0 ? (
                              <div className="grid grid-cols-3 gap-2">
                                {chatMedia.map(m => (
                                  <div key={m.id} className="aspect-square rounded-lg overflow-hidden border border-slate-100 shadow-sm relative group">
                                    {m.image ? (
                                      <img src={m.image} className="w-full h-full object-cover" />
                                    ) : (
                                      <video src={m.video} className="w-full h-full object-cover" />
                                    )}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                       <button className="p-1.5 bg-white rounded-full shadow-lg"><Download className="w-3 h-3 text-slate-600" /></button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="py-12 text-center">
                                <ImageIcon className="w-10 h-10 text-slate-100 mx-auto mb-3" />
                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Không có ảnh/video</p>
                              </div>
                            )
                          ) : (
                            chatFiles.length > 0 ? (
                              <div className="space-y-2">
                                {chatFiles.map(m => (
                                  <div key={m.id} className="flex items-center gap-3 p-2 bg-slate-50 border border-slate-100 rounded-xl hover:bg-slate-100 transition-all cursor-pointer">
                                    <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-blue-600 shadow-sm"><FileText className="w-4 h-4" /></div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-[10px] font-black text-slate-700 truncate">{m.file?.name}</p>
                                      <p className="text-[8px] text-slate-400 font-bold uppercase tracking-tight">{m.file?.size}</p>
                                    </div>
                                    <Download className="w-3.5 h-3.5 text-slate-400" />
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="py-12 text-center">
                                <File className="w-10 h-10 text-slate-100 mx-auto mb-3" />
                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Không có tệp tin</p>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                   </SettingsCategory>

                   <SettingsCategory 
                      icon={<ShieldAlert className="w-4 h-4" />} 
                      label="Quyền riêng tư và hỗ trợ" 
                      isOpen={expandedSection === 'privacy'}
                      onClick={() => toggleSection('privacy')}
                   >
                      <div className="p-2 space-y-1">
                         <button className="w-full flex items-center gap-3 p-4 hover:bg-slate-50 rounded-2xl text-left transition-all group">
                            <div className="w-8 h-8 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-all"><AlertTriangle className="w-4 h-4" /></div>
                            <span className="text-[11px] font-black text-slate-700">Gặp sự cố? Báo cáo cuộc trò chuyện</span>
                         </button>
                         <button className="w-full flex items-center gap-3 p-4 hover:bg-slate-50 rounded-2xl text-left transition-all group">
                            <div className="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center text-red-500 group-hover:bg-red-500 group-hover:text-white transition-all"><Ban className="w-4 h-4" /></div>
                            <span className="text-[11px] font-black text-slate-700">Chặn người dùng này</span>
                         </button>
                      </div>
                   </SettingsCategory>
                </div>
              </div>
            )}

            {activeOverlay === 'search' && (
              <div className="p-4 space-y-4 flex flex-col h-full bg-slate-50/30">
                 <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      value={msgSearchTerm}
                      onChange={(e) => setMsgSearchTerm(e.target.value)}
                      placeholder="Tìm kiếm trong tin nhắn..."
                      className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-[11px] font-bold shadow-sm"
                    />
                 </div>

                 <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                    {msgSearchTerm.trim() !== '' && searchResults.length > 0 ? (
                      searchResults.map(m => (
                        <div key={m.id} className="p-3 bg-white border border-slate-100 rounded-2xl shadow-sm hover:border-blue-200 transition-all group cursor-pointer">
                           <div className="flex items-center justify-between mb-1">
                              <span className="text-[9px] font-black text-slate-400 uppercase">{m.senderId === 'me' ? 'Bạn' : (nicknames[m.senderId] || participants[0].name)}</span>
                              <span className="text-[8px] font-bold text-slate-300">{m.timestamp}</span>
                           </div>
                           <p className="text-[11px] text-slate-700 leading-relaxed line-clamp-2">
                             {m.text?.split(new RegExp(`(${msgSearchTerm})`, 'gi')).map((part, i) => 
                               part.toLowerCase() === msgSearchTerm.toLowerCase() 
                                ? <mark key={i} className="bg-yellow-200 rounded-sm px-0.5">{part}</mark> 
                                : part
                             )}
                           </p>
                        </div>
                      ))
                    ) : msgSearchTerm.trim() !== '' ? (
                      <div className="py-12 text-center">
                         <Search className="w-10 h-10 text-slate-100 mx-auto mb-3" />
                         <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Không tìm thấy tin nhắn phù hợp</p>
                      </div>
                    ) : (
                      <div className="py-12 text-center">
                         <MessageSquareIcon className="w-10 h-10 text-slate-100 mx-auto mb-3" />
                         <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Nhập từ khóa để bắt đầu tìm kiếm</p>
                      </div>
                    )}
                 </div>
              </div>
            )}

            {activeOverlay === 'members' && (
              <div className="p-4 space-y-6">
                <div className="space-y-3">
                   <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-2">Trưởng nhóm</p>
                   <div className="flex items-center justify-between p-3 bg-blue-50/30 rounded-2xl border border-blue-50 transition-all">
                      <div className="flex items-center gap-3">
                        <img src={MOCK_USER.avatar} className="w-10 h-10 rounded-xl shadow-sm" />
                        <div>
                          <p className="text-[11px] font-black text-slate-900">{MOCK_USER.name} (Bạn)</p>
                          <p className="text-[8px] text-blue-600 font-black uppercase tracking-widest">Admin</p>
                        </div>
                      </div>
                   </div>
                </div>

                <div className="space-y-3">
                   <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-2">Thành viên ({participants.length})</p>
                   <div className="space-y-2">
                      {participants.map(user => (
                        <div key={user.id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-2xl border border-transparent hover:border-slate-100 transition-all group">
                           <div className="flex items-center gap-3">
                             <img src={user.avatar} className="w-10 h-10 rounded-xl shadow-sm" />
                             <div>
                               <p className="text-[11px] font-black text-slate-900 group-hover:text-blue-600 transition-colors">{user.name}</p>
                               <p className="text-[8px] text-slate-400 font-bold uppercase tracking-tight">{user.department}</p>
                             </div>
                           </div>
                           <button className="p-1.5 opacity-0 group-hover:opacity-100 text-slate-300 hover:text-slate-600 transition-all">
                              <MoreHorizontalIcon className="w-4 h-4" />
                           </button>
                        </div>
                      ))}
                   </div>
                </div>

                <button 
                  onClick={() => setActiveOverlay('add')}
                  className="w-full py-4 rounded-2xl bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <UserPlus className="w-4 h-4" /> Thêm thành viên mới
                </button>
              </div>
            )}

            {activeOverlay === 'emoji' && (
              <div className="grid grid-cols-5 gap-3 p-4">
                {EMOJIS.map(e => (
                  <button key={e} onClick={() => setInputValue(v => v + e)} className="text-2xl hover:scale-125 transition-transform p-2">{e}</button>
                ))}
              </div>
            )}

            {activeOverlay === 'add' && (
              <div className="h-full flex flex-col bg-slate-50/20">
                {addStep === 'selection' ? (
                  <div className="flex flex-col h-full">
                    {/* Selected Chips */}
                    {selectedUsersToAdd.length > 0 && (
                      <div className="px-4 py-3 bg-white border-b border-slate-50 flex gap-2 overflow-x-auto hide-scrollbar shrink-0">
                        {selectedUsersToAdd.map(user => (
                          <div key={user.id} className="relative shrink-0 animate-in zoom-in duration-200">
                             <img src={user.avatar} className="w-10 h-10 rounded-xl border-2 border-blue-100 shadow-sm" />
                             <button 
                               onClick={() => toggleUserSelection(user)}
                               className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 shadow-md border border-slate-100 text-red-500 hover:scale-110 transition-transform"
                             >
                               <X className="w-3 h-3" />
                             </button>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    <div className="p-4 space-y-4 flex-1 flex flex-col overflow-hidden">
                      <div className="relative shrink-0">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                          type="text" 
                          placeholder="Tìm kiếm đồng nghiệp..." 
                          value={userSearchTerm} 
                          onChange={(e) => setUserSearchTerm(e.target.value)} 
                          className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-[11px] font-bold shadow-sm" 
                        />
                      </div>
                      
                      <div className="space-y-1 overflow-y-auto flex-1 pr-1">
                        {MOCK_USERS
                          .filter(u => !participants.find(p => p.id === u.id) && u.id !== 'me')
                          .filter(u => u.name.toLowerCase().includes(userSearchTerm.toLowerCase()))
                          .map(user => {
                            const isSelected = selectedUsersToAdd.some(u => u.id === user.id);
                            return (
                              <button 
                                key={user.id} 
                                onClick={() => toggleUserSelection(user)} 
                                className={`w-full flex items-center justify-between p-3 rounded-2xl group transition-all ${isSelected ? 'bg-blue-50 border-blue-200' : 'hover:bg-white border-transparent'}`}
                                style={{ borderWidth: '1px' }}
                              >
                                <div className="flex items-center gap-3">
                                  <img src={user.avatar} className="w-10 h-10 rounded-xl shadow-sm border border-slate-100" />
                                  <div className="text-left">
                                    <p className="text-[11px] font-black text-slate-900 group-hover:text-blue-600">{user.name}</p>
                                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tight">{user.department}</p>
                                  </div>
                                </div>
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-200'}`}>
                                  {isSelected && <Check className="w-3 h-3" />}
                                </div>
                              </button>
                            );
                          })}
                      </div>

                      <div className="pt-4 shrink-0">
                        <button 
                          onClick={() => setAddStep('naming')}
                          disabled={selectedUsersToAdd.length === 0}
                          className="w-full py-4 rounded-2xl bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:brightness-110 active:scale-95 transition-all disabled:opacity-30 disabled:grayscale"
                        >
                          Tiếp theo ({selectedUsersToAdd.length})
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 h-full flex flex-col animate-in slide-in-from-right duration-300">
                    <div className="flex flex-col items-center gap-5 py-6">
                       <div className="flex -space-x-3">
                          {participants.slice(0, 1).map(p => (
                            <img key={p.id} src={p.avatar} className="w-14 h-14 rounded-2xl border-4 border-white shadow-lg z-10" />
                          ))}
                          {selectedUsersToAdd.slice(0, 2).map((user, idx) => (
                            <img key={user.id} src={user.avatar} className="w-14 h-14 rounded-2xl border-4 border-white shadow-lg" style={{ zIndex: 5 - idx }} />
                          ))}
                          {selectedUsersToAdd.length > 2 && (
                            <div className="w-14 h-14 rounded-2xl bg-slate-100 border-4 border-white shadow-lg flex items-center justify-center text-[10px] font-black text-slate-400 z-0">
                               +{selectedUsersToAdd.length - 2}
                            </div>
                          )}
                       </div>
                       <div className="text-center">
                          <p className="text-[13px] font-black text-slate-900">Tạo nhóm mới</p>
                          <p className="text-[10px] text-slate-400 font-bold mt-1">{selectedUsersToAdd.length + participants.length} thành viên tham gia</p>
                       </div>
                    </div>

                    <div className="space-y-3 mt-4">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest px-2">Tên nhóm của bạn</label>
                       <input 
                         type="text" 
                         value={newGroupName} 
                         autoFocus
                         placeholder={`Nhóm của ${MOCK_USER.name.split(' ')[0]}...`}
                         onChange={(e) => setNewGroupName(e.target.value)}
                         onKeyDown={(e) => e.key === 'Enter' && confirmCreateGroup()}
                         className="w-full bg-white border border-slate-200 rounded-2xl py-4 px-6 text-[12px] font-bold shadow-sm focus:ring-4 focus:ring-blue-500/10 transition-all" 
                       />
                    </div>

                    <div className="mt-auto pt-10 grid grid-cols-2 gap-4">
                       <button 
                         onClick={() => setAddStep('selection')} 
                         className="py-4 rounded-2xl bg-slate-100 text-slate-600 text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all"
                       >
                         Quay lại
                       </button>
                       <button 
                         onClick={confirmCreateGroup} 
                         className="py-4 rounded-2xl bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-500/20 hover:brightness-110 active:scale-95 transition-all"
                       >
                         Tạo ngay
                       </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* CHAT AREA */}
      {!isMinimized && (
        <>
          <div 
            ref={scrollRef} 
            className="flex-1 overflow-y-auto p-4 space-y-4 relative hide-scrollbar z-10"
            style={{ 
              backgroundImage: wallpaper ? `url(${wallpaper})` : 'none', 
              backgroundSize: 'cover',
              backgroundPosition: 'center' 
            }}
          >
            {wallpaper && <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] pointer-events-none"></div>}
            
            {showMentionList && (
              <div className="absolute bottom-4 left-4 right-4 bg-white rounded-2xl shadow-2xl border border-slate-100 z-[60] animate-in slide-in-from-bottom-2 duration-200 max-h-48 overflow-y-auto overflow-x-hidden">
                <div className="p-3 border-b border-slate-50 sticky top-0 bg-white/90 backdrop-blur z-10">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Gắn thẻ thành viên</p>
                </div>
                <div className="p-1">
                  {mentionUsers.map(u => (
                    <button 
                      key={u.id} 
                      onClick={() => insertMention(u.name)}
                      className="w-full flex items-center gap-3 p-2.5 hover:bg-blue-50 rounded-xl transition-all group text-left"
                    >
                      {u.avatar ? (
                        <img src={u.avatar} className="w-8 h-8 rounded-lg object-cover shadow-sm" />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white text-[10px] font-black shadow-sm"><AtSign className="w-4 h-4" /></div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-black text-slate-900 group-hover:text-blue-600 truncate">{u.name}</p>
                        <p className="text-[8px] text-slate-400 font-bold uppercase tracking-tight truncate">{u.department}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="relative z-10 space-y-6">
              {messages.map((msg) => {
                const isMe = msg.senderId === 'me';
                if (msg.senderId === 'system') return <div key={msg.id} className="text-center py-2"><span className="text-[8px] font-black text-slate-400 uppercase tracking-widest bg-slate-100/80 px-3 py-1 rounded-full">{msg.text}</span></div>;

                const isPinned = pinnedMessages.some(p => p.id === msg.id);

                return (
                  <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group/msg`}>
                    <div className={`max-w-[85%] relative`}>
                      <div 
                        className={`px-3 py-2 rounded-2xl text-[11px] font-medium shadow-sm leading-relaxed ${
                          isMe ? 'text-white rounded-tr-none' : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
                        }`}
                        style={{ backgroundColor: isMe ? themeColor : undefined }}
                      >
                        {isPinned && <Pin className="w-3 h-3 absolute -top-1.5 -right-1.5 text-orange-500 fill-orange-500" />}
                        {msg.text && (
                          <p className="whitespace-pre-wrap">
                            {msg.text.split(/(@[\w\s]+)/).map((part, i) => 
                              part.startsWith('@') ? (
                                <span key={i} className="font-black underline decoration-2 cursor-pointer">{part}</span>
                              ) : part
                            )}
                          </p>
                        )}
                        {msg.image && <img src={msg.image} className="rounded-xl mt-1 max-w-full shadow-md" />}
                        {msg.video && <video src={msg.video} controls className="rounded-xl mt-1 max-w-full shadow-md" />}
                        {msg.file && (
                          <div className="flex items-center gap-3 bg-white/10 rounded-xl p-2.5 mt-1 border border-white/20">
                             <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center text-white"><FileText className="w-5 h-5" /></div>
                             <div className="flex-1 min-w-0">
                                <p className="text-[10px] font-black text-white truncate uppercase">{msg.file.name}</p>
                                <p className="text-[8px] text-white/60 font-bold tracking-widest uppercase">{msg.file.size}</p>
                             </div>
                             <Download className="w-4 h-4 text-white/80" />
                          </div>
                        )}
                      </div>
                      
                      {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                        <div className={`absolute -bottom-2 ${isMe ? 'right-0' : 'left-0'} flex gap-1 bg-white rounded-full px-1.5 py-0.5 shadow-md border border-slate-100 scale-75 origin-top`}>
                          {Object.keys(msg.reactions).map(emoji => <span key={emoji}>{emoji}</span>)}
                        </div>
                      )}

                      <div className={`absolute top-0 ${isMe ? '-left-16' : '-right-16'} opacity-0 group-hover/msg:opacity-100 transition-opacity flex gap-1 bg-white/80 backdrop-blur shadow-xl rounded-full p-1 border border-slate-100 z-50`}>
                        <button onClick={() => handleReaction(msg.id, '❤️')} className="hover:scale-125 transition-transform">❤️</button>
                        <button onClick={() => handleReaction(msg.id, '👍')} className="hover:scale-125 transition-transform">👍</button>
                        <button onClick={() => togglePinMessage(msg)} className={`hover:scale-125 transition-transform ${isPinned ? 'text-orange-500' : 'text-slate-400'}`}><Pin className="w-3 h-3" /></button>
                      </div>
                    </div>
                    <span className="text-[7px] text-slate-400 font-bold mt-2 uppercase px-1">{msg.timestamp}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-3 bg-white border-t border-slate-100 shrink-0 z-20">
            <div className="flex items-end gap-1.5 bg-slate-50 border border-slate-100 rounded-[1.5rem] p-1 pr-1 shadow-inner">
              <div className="flex items-center mb-0.5">
                <button 
                  onClick={() => setActiveOverlay('emoji')} 
                  className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                  title="Emoji"
                >
                  <Smile className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => fileInputRef.current?.click()} 
                  className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                  title="Hình ảnh/Video"
                >
                  <ImageIcon className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => docInputRef.current?.click()} 
                  className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                  title="Tệp tin"
                >
                  <File className="w-5 h-5" />
                </button>
              </div>
              <textarea
                ref={inputRef}
                placeholder="Aa..."
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !showMentionList) {
                    e.preventDefault();
                    handleSend({});
                  }
                }}
                rows={1}
                className="flex-1 bg-transparent border-none text-[12px] font-bold focus:outline-none placeholder:text-slate-300 py-2.5 px-2 resize-none max-h-[120px] overflow-y-auto leading-normal"
              />
              <button 
                onClick={() => handleSend({})} 
                disabled={!inputValue.trim()}
                className={`p-2.5 rounded-full text-white shadow-lg transition-all active:scale-90 flex items-center justify-center mb-0.5 ${
                  !inputValue.trim() ? 'bg-slate-200 cursor-not-allowed shadow-none' : 'hover:brightness-110'
                }`}
                style={{ backgroundColor: inputValue.trim() ? themeColor : undefined }}
              >
                <Send className="w-5 h-5 -rotate-45" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// Sub-component for Settings Categories
const SettingsCategory: React.FC<{ 
  icon: React.ReactNode; 
  label: string; 
  isOpen: boolean; 
  onClick: () => void;
  children: React.ReactNode;
}> = ({ icon, label, isOpen, onClick, children }) => (
  <div className="border-b border-slate-50">
    <button 
      onClick={onClick}
      className={`w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-all ${isOpen ? 'bg-slate-50/50' : ''}`}
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-xl transition-all ${isOpen ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'bg-slate-100 text-slate-500'}`}>
           {icon}
        </div>
        <span className="text-[11px] font-black text-slate-700 uppercase tracking-tight">{label}</span>
      </div>
      {isOpen ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
    </button>
    {isOpen && (
      <div className="bg-white animate-in slide-in-from-top-2 duration-200">
        {children}
      </div>
    )}
  </div>
);

// Extra Icons
const MoreHorizontalIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
);
const MessageSquareIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
);

export default ChatRoom;
