
import React, { useState, useRef, useEffect } from 'react';
import { Chat, User, ThemeConfig, ThemeKey, Language } from '../types.ts';

interface SidebarProps {
  chats: Chat[];
  activeChatId: string;
  onChatSelect: (id: string) => void;
  currentUser: User;
  currentUserPassword?: string;
  onUpdatePassword: (newPass: string) => void;
  themes: ThemeConfig[];
  currentTheme: ThemeKey;
  onThemeSelect: (key: ThemeKey) => void;
  notificationSounds: { id: string, name: string, url: string }[];
  selectedSoundId: string;
  onSoundSelect: (id: string) => void;
  onUpdateUser: (updates: Partial<User>) => void;
  fontSize: number;
  onFontSizeChange: (size: number) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  t: any;
  onLogout: () => void;
}

type SidebarView = 
  | 'chats' 
  | 'settings' 
  | 'themes' 
  | 'notifications' 
  | 'privacy' 
  | 'devices' 
  | 'edit_profile'
  | 'blocked_users'
  | 'change_password'
  | 'last_seen_privacy'
  | 'two_step_auth'
  | 'passcode_lock'
  | 'font_size'
  | 'language'
  | 'security'
  | 'delete_account'
  | 'appearance_details';

export const Sidebar: React.FC<SidebarProps> = ({ 
  chats, activeChatId, onChatSelect, currentUser, currentUserPassword, onUpdatePassword, themes, currentTheme, onThemeSelect, notificationSounds, selectedSoundId, onSoundSelect, onUpdateUser, fontSize, onFontSizeChange, language, onLanguageChange, t, onLogout
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [view, setView] = useState<SidebarView>('chats');
  const [privacySettings, setPrivacySettings] = useState(() => {
    const saved = localStorage.getItem('bananagram_privacy');
    return saved ? JSON.parse(saved) : {
      lastSeen: 'Everybody',
      twoStep: false,
      passcode: false,
      blockedCount: 0,
      deleteIfAway: '6 months',
      syncContacts: true
    };
  });

  const [notifSettings, setNotifSettings] = useState(() => {
    const saved = localStorage.getItem('bananagram_notifs');
    return saved ? JSON.parse(saved) : {
      showPreview: true,
      soundEnabled: true,
      vibration: true
    };
  });

  const [appearanceSettings, setAppearanceSettings] = useState(() => {
    const saved = localStorage.getItem('bananagram_appearance');
    return saved ? JSON.parse(saved) : {
      bubbleStyle: 'modern',
      animations: true,
      bgBlur: true
    };
  });

  useEffect(() => localStorage.setItem('bananagram_privacy', JSON.stringify(privacySettings)), [privacySettings]);
  useEffect(() => localStorage.setItem('bananagram_notifs', JSON.stringify(notifSettings)), [notifSettings]);
  useEffect(() => localStorage.setItem('bananagram_appearance', JSON.stringify(appearanceSettings)), [appearanceSettings]);

  const filteredChats = chats.filter(chat => chat.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const SettingsHeader = ({ title, onBack, rightElement }: { title: string, onBack: () => void, rightElement?: React.ReactNode }) => (
    <div className="px-4 py-4 flex items-center justify-between border-b border-white/5 bg-[#17212b]/95 backdrop-blur-2xl sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-2 hover:bg-white/10 rounded-full text-[#3390ec] cursor-pointer transition-all active:scale-90">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-xl font-black text-white tracking-tight">{title}</h2>
      </div>
      {rightElement}
    </div>
  );

  const SettingsItem = ({ icon, label, value, onClick, color = "text-[#3390ec]", destructive = false, toggle = false, checked = false }: { icon?: React.ReactNode, label: string, value?: string, onClick?: () => void, color?: string, destructive?: boolean, toggle?: boolean, checked?: boolean }) => (
    <button 
      onClick={onClick} 
      className="w-full flex items-center gap-4 px-6 py-5 hover:bg-white/5 transition-all active:bg-white/10 group cursor-pointer border-b border-white/5 last:border-0"
    >
      {icon && <div className={`${destructive ? 'text-red-400' : color} group-hover:scale-110 transition-transform`}>{icon}</div>}
      <div className="flex-grow text-left">
        <p className={`text-[15px] font-bold ${destructive ? 'text-red-400' : 'text-white/90'}`}>{label}</p>
        {value && <p className="text-[12px] text-gray-500 font-bold uppercase tracking-wider mt-0.5">{value}</p>}
      </div>
      {toggle ? (
        <div className={`w-12 h-6 rounded-full relative transition-all duration-300 ${checked ? 'bg-[#3390ec]' : 'bg-white/10'}`}>
          <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-lg transition-all duration-300 ${checked ? 'left-7' : 'left-1'}`} />
        </div>
      ) : (!destructive && <svg className="w-5 h-5 text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>)}
    </button>
  );

  const SectionDivider = ({ label }: { label?: string }) => (
    <div className="bg-[#0e1621]/40 py-3 px-6">
       {label && <span className="text-[11px] uppercase font-black text-[#3390ec] tracking-[0.2em] opacity-80">{label}</span>}
    </div>
  );

  const renderView = () => {
    switch (view) {
      case 'settings':
        return (
          <div className="flex flex-col h-full bg-[#17212b] animate-in slide-in-from-right duration-300">
            <SettingsHeader 
              title={t.settings} 
              onBack={() => setView('chats')} 
              rightElement={
                <button 
                  onClick={() => setView('edit_profile')}
                  className="bg-[#3390ec] text-white text-[11px] font-black uppercase tracking-widest px-5 py-2.5 rounded-2xl hover:bg-[#2b80d0] transition-all active:scale-95 shadow-lg shadow-[#3390ec]/20"
                >
                  {t.edit}
                </button>
              }
            />
            <div className="flex-grow overflow-y-auto custom-scrollbar">
              <div className="p-10 flex flex-col items-center bg-gradient-to-b from-white/5 to-transparent border-b border-white/5">
                <img src={currentUser.avatar} className="w-32 h-32 rounded-[3rem] border-4 border-white/5 shadow-2xl object-cover" />
                <h3 className="mt-6 text-2xl font-black text-white tracking-tight">{currentUser.name}</h3>
                <p className="text-[12px] text-[#3390ec] font-black uppercase tracking-[0.15em] mt-1.5 opacity-80">@{currentUser.name.toLowerCase().replace(/\s/g, '_')}</p>
              </div>
              <SectionDivider label={t.general} />
              <SettingsItem label={t.notifications} onClick={() => setView('notifications')} value={notifSettings.soundEnabled ? "On" : "Silent"} />
              <SettingsItem label={t.privacy} onClick={() => setView('privacy')} />
              <SettingsItem label={t.appearance} onClick={() => setView('appearance_details')} />
              <SettingsItem label={t.fontSize} onClick={() => setView('font_size')} value={`${fontSize}px`} />
              <SettingsItem label={t.language} onClick={() => setView('language')} value={language === 'en' ? t.english : t.russian} />
              <SectionDivider />
              <SettingsItem label={t.logout} destructive onClick={onLogout} />
            </div>
          </div>
        );
      case 'notifications':
        return (
          <div className="flex flex-col h-full bg-[#17212b]">
            <SettingsHeader title={t.notifications} onBack={() => setView('settings')} />
            <div className="flex-grow overflow-y-auto pb-10 custom-scrollbar">
              <SectionDivider label={t.general} />
              <SettingsItem label="Message Sounds" toggle checked={notifSettings.soundEnabled} onClick={() => setNotifSettings(p => ({ ...p, soundEnabled: !p.soundEnabled }))} />
              <SettingsItem label="Message Preview" toggle checked={notifSettings.showPreview} onClick={() => setNotifSettings(p => ({ ...p, showPreview: !p.showPreview }))} />
            </div>
          </div>
        );
      case 'privacy':
        return (
          <div className="flex flex-col h-full bg-[#17212b]">
            <SettingsHeader title={t.privacy} onBack={() => setView('settings')} />
            <div className="flex-grow overflow-y-auto pb-10 custom-scrollbar">
              <SectionDivider label={t.privacy} />
              <SettingsItem label="Who sees status" value={privacySettings.lastSeen} onClick={() => setPrivacySettings(p => ({ ...p, lastSeen: p.lastSeen === 'Everybody' ? 'Nobody' : 'Everybody' }))} />
              <SettingsItem label="Passcode Lock" toggle checked={privacySettings.passcode} onClick={() => setPrivacySettings(p => ({ ...p, passcode: !p.passcode }))} />
            </div>
          </div>
        );
      case 'font_size':
        return (
          <div className="flex flex-col h-full bg-[#17212b]">
            <SettingsHeader title={t.fontSize} onBack={() => setView('settings')} />
            <div className="flex-grow p-10 flex flex-col items-center justify-center">
              <div className="w-full flex items-center gap-6 bg-white/5 p-6 rounded-3xl">
                <input type="range" min="12" max="24" value={fontSize} onChange={(e) => onFontSizeChange(Number(e.target.value))} className="flex-grow accent-[#3390ec]" />
                <span className="text-xl font-black">{fontSize}px</span>
              </div>
            </div>
          </div>
        );
      case 'language':
        return (
          <div className="flex flex-col h-full bg-[#17212b]">
            <SettingsHeader title={t.language} onBack={() => setView('settings')} />
            <div className="flex-grow overflow-y-auto pb-10 custom-scrollbar">
              <button onClick={() => onLanguageChange('en')} className={`w-full px-8 py-6 text-left border-b border-white/5 ${language === 'en' ? 'text-[#3390ec]' : 'text-white'}`}>English</button>
              <button onClick={() => onLanguageChange('ru')} className={`w-full px-8 py-6 text-left border-b border-white/5 ${language === 'ru' ? 'text-[#3390ec]' : 'text-white'}`}>Русский</button>
            </div>
          </div>
        );
      case 'appearance_details':
        return (
          <div className="flex flex-col h-full bg-[#17212b]">
            <SettingsHeader title={t.appearance} onBack={() => setView('settings')} />
            <div className="flex-grow overflow-y-auto pb-10 custom-scrollbar">
              <SectionDivider label={t.themes} />
              <div className="p-6 grid grid-cols-2 gap-6">
                {themes.map(th => (
                  <button key={th.id} onClick={() => onThemeSelect(th.id)} className={`relative p-2 rounded-[2rem] overflow-hidden ${currentTheme === th.id ? 'ring-4 ring-[#3390ec]' : ''}`}>
                    <div className="w-full aspect-square rounded-[1.5rem]" style={{ background: th.preview }} />
                    <span className="text-[11px] font-black uppercase mt-2">{th.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      case 'chats':
      default:
        return (
          <>
            <div className="p-6 flex items-center gap-4 bg-[#17212b]/95 border-b border-white/5 shadow-2xl">
              <button onClick={() => setView('settings')} className="p-3 text-white/70">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" /></svg>
              </button>
              <input type="text" placeholder={t.search} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="flex-grow bg-[#0e1621] rounded-2xl py-3.5 px-6 text-sm outline-none" />
            </div>
            <div className="flex-grow overflow-y-auto bg-[#17212b] custom-scrollbar">
              {filteredChats.map(chat => (
                <button 
                  key={chat.id} 
                  onClick={() => onChatSelect(chat.id)} 
                  className={`w-full flex items-center gap-4 px-6 py-5 ${activeChatId === chat.id ? 'bg-[#2b5278]' : 'hover:bg-white/5'}`}
                >
                  <img src={chat.avatar} className="w-16 h-16 rounded-[1.75rem] object-cover shadow-xl" />
                  <div className="flex-grow text-left overflow-hidden">
                    <div className="flex justify-between items-center">
                      <span className="font-black text-[16px] truncate">{chat.name}</span>
                      <span className="text-[11px] opacity-30">{chat.lastTimestamp ? new Date(chat.lastTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                    </div>
                    <p className="text-[14px] truncate opacity-40">{chat.lastMessage}</p>
                  </div>
                </button>
              ))}
            </div>
          </>
        );
    }
  };

  return <div className="flex flex-col h-full bg-[#17212b] border-r border-white/5 shadow-2xl z-20 overflow-hidden">{renderView()}</div>;
};
