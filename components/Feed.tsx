
import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ThumbsUp, MessageCircle, Share2, MoreHorizontal, Send, 
  Image as ImageIcon, Video, Heart, Smile, 
  PlusCircle, Users, Globe, X, UserPlus, Check,
  Mic, StopCircle, Play, Pause, Search
} from 'lucide-react';
import { MOCK_POSTS, MOCK_USER, MOCK_STORIES, MOCK_USERS } from '../constants';
import { Post, Comment, User as UserType } from '../types';

interface FeedProps {
  searchQuery?: string;
  authorId?: string;
  postId?: string; 
  onShareToChat?: (user: UserType, post: Post) => void;
}

interface PostWithState extends Post {
  userReaction?: 'like' | 'love' | 'haha' | null;
}

const PostItem: React.FC<{ 
  post: PostWithState, 
  onShareToChat?: (user: UserType, post: Post) => void,
  onOpenShareModal: (post: Post) => void,
  onShareToProfile: (post: Post) => void,
  setPosts: React.Dispatch<React.SetStateAction<PostWithState[]>>
}> = ({ post, onShareToChat, onOpenShareModal, onShareToProfile, setPosts }) => {
  const [showReactionMenu, setShowReactionMenu] = useState(false);
  const [activeShareMenu, setActiveShareMenu] = useState<boolean>(false);
  const [commentText, setCommentText] = useState('');
  
  const hoverTimeoutRef = useRef<number | null>(null);

  const handleReaction = (type: 'like' | 'love' | 'haha') => {
    setPosts(prev => prev.map(p => {
      if (p.id === post.id) {
        const currentReactions = [...(p.reactions || [])];
        const isRemoving = p.userReaction === type;
        
        const existingIdx = currentReactions.findIndex(r => r.type === type);
        if (existingIdx !== -1) {
          currentReactions[existingIdx].count += isRemoving ? -1 : 1;
        } else if (!isRemoving) {
          currentReactions.push({ type, count: 1 });
        }

        if (p.userReaction && p.userReaction !== type && !isRemoving) {
          const prevIdx = currentReactions.findIndex(r => r.type === p.userReaction);
          if (prevIdx !== -1) currentReactions[prevIdx].count -= 1;
        }
        
        return {
          ...p,
          likes: p.likes + (isRemoving ? -1 : (p.userReaction ? 0 : 1)),
          reactions: currentReactions,
          userReaction: isRemoving ? null : type
        };
      }
      return p;
    }));
    setShowReactionMenu(false);
  };

  const handleMouseEnter = () => {
    if (hoverTimeoutRef.current) window.clearTimeout(hoverTimeoutRef.current);
    setShowReactionMenu(true);
  };

  const handleMouseLeave = () => {
    hoverTimeoutRef.current = window.setTimeout(() => setShowReactionMenu(false), 500);
  };

  const reactionUI = (() => {
    switch(post.userReaction) {
      case 'love': return { icon: <Heart className="w-5 h-5 fill-current" />, label: 'Yêu thích', color: 'text-red-500' };
      case 'haha': return { icon: <Smile className="w-5 h-5 fill-current" />, label: 'Haha', color: 'text-yellow-500' };
      default: return { icon: <ThumbsUp className={`w-5 h-5 ${post.userReaction ? 'fill-current' : ''}`} />, label: 'Thích', color: post.userReaction ? 'text-blue-600' : 'text-slate-400' };
    }
  })();

  return (
    <article className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4 mb-6">
      <div className="p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to={`/profile/${post.author.id}`} className="block transition-transform active:scale-95">
            <img src={post.author.avatar} alt={post.author.name} className="w-12 h-12 rounded-2xl object-cover shadow-sm border border-slate-100" />
          </Link>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <Link to={`/profile/${post.author.id}`} className="font-black text-sm text-slate-900 hover:text-blue-600 transition-colors">{post.author.name}</Link>
              {post.repostOf && <span className="text-xs font-medium text-slate-400">đã chia sẻ bài viết</span>}
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              <span>{post.author.role}</span><span>•</span><span>{post.timestamp}</span>
            </div>
          </div>
        </div>
        <button className="text-slate-300 hover:text-slate-600 p-2 transition-colors"><MoreHorizontal className="w-6 h-6" /></button>
      </div>
      
      <div className="px-6 pb-4">
        <p className="text-sm text-slate-700 leading-relaxed font-medium">{post.content}</p>
      </div>

      {post.image && <div className="px-6 pb-4"><img src={post.image} className="w-full object-cover rounded-[1.5rem] max-h-[500px]" /></div>}

      <div className="px-6 py-4">
        <div className="flex items-center justify-between border-b border-slate-50 pb-4 mb-2">
          <div className="flex -space-x-2">
            <div className="w-6 h-6 rounded-full bg-blue-500 border-2 border-white flex items-center justify-center text-white"><ThumbsUp className="w-3 h-3 fill-current" /></div>
            <span className="pl-4 text-[11px] font-bold text-slate-400">{post.likes} cảm xúc</span>
          </div>
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{post.commentsCount} bình luận</div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="relative" onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
              <button onClick={() => post.userReaction ? handleReaction(post.userReaction) : handleReaction('like')} className={`flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] transition-all hover:scale-105 active:scale-95 ${reactionUI.color}`}>
                {reactionUI.icon} {reactionUI.label}
              </button>
              {showReactionMenu && (
                <div className="absolute bottom-full left-0 mb-3 flex items-center gap-2 p-2 bg-white rounded-full shadow-2xl border border-slate-100 animate-in zoom-in slide-in-from-bottom-2 duration-200 z-50">
                  <ReactionIcon type="like" onClick={() => handleReaction('like')} icon={<ThumbsUp className="w-5 h-5" />} color="bg-blue-500" />
                  <ReactionIcon type="love" onClick={() => handleReaction('love')} icon={<Heart className="w-5 h-5" />} color="bg-red-500" />
                  <ReactionIcon type="haha" onClick={() => handleReaction('haha')} icon={<Smile className="w-5 h-5" />} color="bg-yellow-400" />
                </div>
              )}
            </div>
            <button className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-700 transition-all"><MessageCircle className="w-5 h-5" /> Bình luận</button>
          </div>
          
          <div className="relative">
            <button onClick={() => setActiveShareMenu(!activeShareMenu)} className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-slate-400 hover:text-slate-700 transition-all"><Share2 className="w-5 h-5" /> Chia sẻ</button>
            {activeShareMenu && (
              <div className="absolute right-0 bottom-full mb-3 w-64 bg-white rounded-3xl shadow-2xl border border-slate-100 p-3 z-20 animate-in fade-in slide-in-from-bottom-2">
                <button onClick={() => { onOpenShareModal(post); setActiveShareMenu(false); }} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 rounded-2xl transition-all text-xs font-black text-slate-600 uppercase tracking-widest"><MessageCircle className="w-4 h-4" /> Gửi qua tin nhắn</button>
                <button onClick={() => { onShareToProfile(post); setActiveShareMenu(false); }} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 rounded-2xl transition-all text-xs font-black text-slate-600 uppercase tracking-widest"><Globe className="w-4 h-4" /> Chia sẻ lên bảng tin</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

const Feed: React.FC<FeedProps> = ({ searchQuery = '', authorId, postId, onShareToChat }) => {
  const [posts, setPosts] = useState<PostWithState[]>(MOCK_POSTS.map(p => ({ ...p, userReaction: null })));
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [postToShare, setPostToShare] = useState<Post | null>(null);
  const [friendSearch, setFriendSearch] = useState('');

  const filteredPosts = posts.filter(p => {
    if (postId) return p.id === postId;
    const matchesSearch = p.content.toLowerCase().includes(searchQuery.toLowerCase()) || p.author.name.toLowerCase().includes(searchQuery.toLowerCase());
    return authorId ? p.author.id === authorId : matchesSearch;
  });

  const handleOpenShareModal = (post: Post) => {
    setPostToShare(post);
    setIsShareModalOpen(true);
  };

  const handleShareToUser = (user: UserType) => {
    if (onShareToChat && postToShare) {
      onShareToChat(user, postToShare);
      setIsShareModalOpen(false);
      setPostToShare(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Share Modal Popup */}
      {isShareModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setIsShareModalOpen(false)}></div>
          <div className="relative w-full max-w-md bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="font-black text-slate-900 text-lg">Gửi cho đồng nghiệp</h3>
              <button onClick={() => setIsShareModalOpen(false)} className="p-2 hover:bg-slate-50 rounded-full transition-all text-slate-400"><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Tìm tên hoặc phòng ban..." 
                  value={friendSearch}
                  onChange={(e) => setFriendSearch(e.target.value)}
                  className="w-full bg-slate-50 border-none rounded-2xl py-3 pl-11 pr-4 text-sm font-bold focus:ring-4 focus:ring-blue-500/10 transition-all"
                />
              </div>
              <div className="max-h-80 overflow-y-auto space-y-2 pr-1 hide-scrollbar">
                {MOCK_USERS.filter(u => u.id !== 'me' && (u.name.toLowerCase().includes(friendSearch.toLowerCase()) || u.department.toLowerCase().includes(friendSearch.toLowerCase()))).map(user => (
                  <button 
                    key={user.id} 
                    onClick={() => handleShareToUser(user)}
                    className="w-full flex items-center gap-4 p-3 hover:bg-blue-50 rounded-2xl transition-all group"
                  >
                    <img src={user.avatar} className="w-11 h-11 rounded-xl object-cover shadow-sm border border-white" />
                    <div className="text-left flex-1 min-w-0">
                      <p className="text-sm font-black text-slate-900 group-hover:text-blue-600 transition-colors">{user.name}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{user.department}</p>
                    </div>
                    <Send className="w-4 h-4 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stories */}
      {!authorId && !postId && (
        <div className="flex gap-3 overflow-x-auto pb-4 hide-scrollbar">
          <div className="flex-shrink-0 w-28 h-44 relative rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-white group cursor-pointer">
            <img src={MOCK_USER.avatar} className="w-full h-3/4 object-cover" />
            <div className="absolute bottom-0 inset-x-0 h-1/4 bg-white flex flex-col items-center justify-center p-1">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center -mt-6 border-4 border-white shadow-md"><PlusCircle className="w-5 h-5 text-white" /></div>
              <span className="text-[10px] font-black uppercase mt-1">Tạo tin</span>
            </div>
          </div>
          {MOCK_STORIES.map(story => (
            <div key={story.id} className="flex-shrink-0 w-28 h-44 relative rounded-2xl overflow-hidden shadow-lg group cursor-pointer border border-slate-100">
              <img src={story.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
              <span className="absolute bottom-2 left-2 right-2 text-[10px] font-black text-white truncate uppercase">{story.user.name}</span>
            </div>
          ))}
        </div>
      )}

      {/* Create Post Area */}
      {(!authorId && !postId) && (
        <div className="bg-white rounded-[2rem] shadow-sm border border-slate-200 p-6 relative mb-8">
          <div className="flex gap-4">
            <img src={MOCK_USER.avatar} className="w-12 h-12 rounded-2xl shadow-sm" />
            <div className="flex-1">
              <textarea placeholder={`${MOCK_USER.name.split(' ')[0]} ơi, bạn đang nghĩ gì thế?`} className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-medium focus:ring-4 focus:ring-blue-500/10 resize-none min-h-[100px]" />
              <div className="flex items-center justify-between mt-4">
                <div className="flex gap-4">
                  <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-green-500 transition-colors"><ImageIcon className="w-4 h-4 text-green-500" /> Ảnh</button>
                  <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-red-500 transition-colors"><Video className="w-4 h-4 text-red-500" /> Video</button>
                  <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-purple-500 transition-colors"><UserPlus className="w-4 h-4 text-purple-500" /> Gắn thẻ</button>
                </div>
                <button className="bg-blue-600 text-white px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 active:scale-95 transition-all shadow-xl shadow-blue-500/20">Đăng</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {filteredPosts.map(post => (
        <PostItem 
          key={post.id} 
          post={post} 
          onShareToChat={onShareToChat} 
          onOpenShareModal={handleOpenShareModal}
          onShareToProfile={(p) => setPosts([{ ...p, id: `rp-${Date.now()}`, author: MOCK_USER, repostOf: p, timestamp: 'Vừa xong' }, ...posts])}
          setPosts={setPosts} 
        />
      ))}
    </div>
  );
};

const ReactionIcon: React.FC<{ type: string; icon: React.ReactNode; color: string; onClick: () => void }> = ({ icon, color, onClick }) => (
  <button onClick={(e) => { e.stopPropagation(); onClick(); }} className={`w-10 h-10 ${color} text-white rounded-full flex items-center justify-center hover:scale-125 transition-all shadow-lg shadow-black/10`}>{icon}</button>
);

export default Feed;
