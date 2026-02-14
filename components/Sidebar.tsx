
import React, { useMemo } from 'react';
import { Chat, User, ThemeKey, Language, ThemeConfig } from '../types.ts';

interface SidebarProps {
  chats: Chat[];
  activeChatId: string;
  onChatSelect: (id: string) => void;
  currentUser: User;
  themes: ThemeConfig[];
  currentTheme: ThemeKey;
  onThemeSelect: (key: ThemeKey) => void;
  t: any;
  onLogout: () => void;
  settings: any;
  onUpdateSettings: (upd: any) => void;
  onOpenSettings: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  chats, 
  activeChatId, 
  onChatSelect, 
  themes, 
  currentTheme, 
  t, 
  onOpenSettings
}) => {
  const theme = useMemo(() => themes.find(t => t.id === currentTheme) || themes[0], [themes, currentTheme]);

  return (
    <div className="flex flex-col h-full bg-[#17212b] border-r border-white/5 shadow-2xl z-20">
      
      {/* Sidebar Header with Menu Button */}
      <div className="p-4 pl-6 flex items-center justify-between">
        <button 
          onClick={onOpenSettings}
          className="p-2 -ml-2 rounded-full hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      <div className="flex-grow overflow-y-auto custom-scrollbar">
        {chats.map(chat => (
          <button 
            key={chat.id} onClick={() => onChatSelect(chat.id)} 
            className={`w-full flex items-center gap-4 px-6 py-4 transition-all ${activeChatId === chat.id ? 'bg-[#2b5278]' : 'hover:bg-[#202b36]'}`}
          >
            <div className="relative flex-shrink-0">
              <img src={chat.avatar} className="w-12 h-12 rounded-full object-cover border border-white/5 bg-black/20" />
              {chat.isOnline && (
                <div style={{ backgroundColor: theme.color }} className="absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#17212b]" />
              )}
            </div>
            <div className="text-left min-w-0 flex-grow">
              <div className="flex justify-between items-baseline mb-0.5">
                <p className="font-bold text-sm text-white truncate pr-2">{chat.name}</p>
                <span className="text-[10px] text-white/40 font-medium">
                  {new Date(chat.lastTimestamp || 0).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
                </span>
              </div>
              <p style={chat.id === 'banana-bot' ? { color: theme.color } : {}} className={`text-xs text-white/50 truncate ${chat.id === 'banana-bot' ? 'opacity-90 font-medium' : ''}`}>
                {chat.lastMessage}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
