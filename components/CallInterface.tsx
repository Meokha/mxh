
import React, { useState } from 'react';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Settings, Users, Maximize, MessageSquare } from 'lucide-react';
import { MOCK_USERS, MOCK_USER } from '../constants';

const CallInterface: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [muted, setMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900 flex flex-col animate-in fade-in duration-300">
      {/* Participant Area */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 p-6 overflow-hidden">
        {/* Local Stream */}
        <div className="relative rounded-3xl overflow-hidden bg-slate-800 border-2 border-slate-700 shadow-2xl">
          {!videoOff ? (
            <img src={MOCK_USER.avatar} alt="Me" className="w-full h-full object-cover blur-[2px]" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-24 h-24 rounded-full bg-slate-700 flex items-center justify-center text-3xl font-bold text-white">
                {MOCK_USER.name[0]}
              </div>
            </div>
          )}
          <div className="absolute bottom-4 left-4 bg-black/40 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-full font-medium flex items-center gap-2">
            {MOCK_USER.name} (You)
            {muted && <MicOff className="w-3 h-3 text-red-400" />}
          </div>
        </div>

        {/* Remote Stream */}
        <div className="relative rounded-3xl overflow-hidden bg-slate-800 border-2 border-slate-700 shadow-2xl">
          <img src={MOCK_USERS[0].avatar} alt="Sarah" className="w-full h-full object-cover" />
          <div className="absolute bottom-4 left-4 bg-black/40 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-full font-medium flex items-center gap-2">
            {MOCK_USERS[0].name}
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
          </div>
        </div>
      </div>

      {/* Control Bar */}
      <div className="h-24 bg-slate-900/90 backdrop-blur-xl border-t border-slate-800 flex items-center justify-center gap-4 lg:gap-8 relative">
        <div className="absolute left-8 hidden lg:flex items-center gap-4">
          <ControlBtn icon={<Users className="w-5 h-5" />} />
          <ControlBtn icon={<MessageSquare className="w-5 h-5" />} />
        </div>

        <div className="flex items-center gap-4">
          <ControlBtn 
            onClick={() => setMuted(!muted)}
            icon={muted ? <MicOff className="w-6 h-6 text-red-500" /> : <Mic className="w-6 h-6" />} 
            active={!muted}
          />
          <ControlBtn 
            onClick={() => setVideoOff(!videoOff)}
            icon={videoOff ? <VideoOff className="w-6 h-6 text-red-500" /> : <Video className="w-6 h-6" />} 
            active={!videoOff}
          />
          <button 
            onClick={onClose}
            className="w-14 h-14 bg-red-600 text-white rounded-2xl flex items-center justify-center hover:bg-red-700 transition-all hover:scale-110 active:scale-95 shadow-xl shadow-red-600/20"
          >
            <PhoneOff className="w-6 h-6" />
          </button>
          <ControlBtn icon={<Settings className="w-6 h-6" />} />
          <ControlBtn icon={<Maximize className="w-6 h-6" />} />
        </div>
      </div>
    </div>
  );
};

const ControlBtn: React.FC<{ icon: React.ReactNode; active?: boolean; onClick?: () => void }> = ({ icon, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
      active ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-slate-700/30 text-slate-400 hover:bg-slate-700'
    }`}
  >
    {icon}
  </button>
);

export default CallInterface;
