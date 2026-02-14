
import React, { useState, useRef } from 'react';
import { User, ThemeConfig, ThemeKey } from '../types.ts';

interface SettingsModalProps {
  user: User;
  onClose: () => void;
  onUpdateUser: (name: string, avatar?: string) => void;
  settings: any;
  onUpdateSettings: (s: any) => void;
  themes: ThemeConfig[];
  t: any;
  onLogout: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ 
  user, onClose, onUpdateUser, settings, onUpdateSettings, themes, t, onLogout 
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState(user.name);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateUser(user.name, reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNameSave = () => {
    if (newName.trim()) {
      onUpdateUser(newName.trim());
      setIsEditingName(false);
    }
  };

  const Section = ({ title, children }: { title: string, children: React.ReactNode }) => (
    <div className="mb-6 bg-[#17212b] rounded-xl overflow-hidden shadow-sm">
      <div className="px-6 py-3 border-b border-black/10">
        <h3 className="text-[#3390ec] text-xs font-black uppercase tracking-widest">{title}</h3>
      </div>
      <div className="p-0">
        {children}
      </div>
    </div>
  );

  const SettingItem = ({ icon, label, action, value, danger = false }: any) => (
    <button 
      onClick={action}
      className={`w-full flex items-center justify-between px-6 py-4 hover:bg-black/5 transition-colors ${danger ? 'text-red-500' : 'text-white'}`}
    >
      <div className="flex items-center gap-4">
        <div className={`text-xl ${danger ? 'opacity-100' : 'opacity-60'}`}>{icon}</div>
        <span className="font-medium text-sm">{label}</span>
      </div>
      {value && <span className="text-[#3390ec] text-sm font-bold">{value}</span>}
    </button>
  );

  return (
    <div className="fixed inset-0 z-[150] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-[#0e1621] w-full max-w-md h-[85vh] rounded-[1.5rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300 border border-white/5">
        
        {/* Header */}
        <div className="bg-[#17212b] p-6 flex items-center gap-6 border-b border-black/20 shrink-0">
          <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/5 transition-colors">
            <svg className="w-6 h-6 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <img src={user.avatar} className="w-20 h-20 rounded-full object-cover border-2 border-[#17212b]" />
            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </div>
            <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleAvatarChange} />
          </div>

          <div className="flex-grow min-w-0">
            {isEditingName ? (
              <div className="flex items-center gap-2">
                <input 
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onBlur={handleNameSave}
                  onKeyDown={(e) => e.key === 'Enter' && handleNameSave()}
                  className="bg-transparent text-lg font-bold text-white border-b border-[#3390ec] outline-none w-full"
                />
              </div>
            ) : (
              <div className="group flex items-center gap-2 cursor-pointer" onClick={() => setIsEditingName(true)}>
                <h2 className="text-xl font-bold text-white truncate">{user.name}</h2>
                <svg className="w-4 h-4 text-white/30 opacity-0 group-hover:opacity-100 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
              </div>
            )}
            <p className="text-white/40 text-sm">{t.online}</p>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-grow overflow-y-auto p-4 custom-scrollbar">
          
          <Section title={t.language === 'ru' ? 'Настройки чата' : 'Chat Settings'}>
            <div className="px-6 py-4">
              <label className="text-xs text-white/50 font-bold mb-3 block">{t.language === 'ru' ? 'Размер текста' : 'Text Size'}: {settings.fontSize}px</label>
              <input 
                type="range" min="12" max="24" step="1" 
                value={settings.fontSize} 
                onChange={(e) => onUpdateSettings({ fontSize: Number(e.target.value) })}
                className="w-full h-1 bg-[#0e1621] rounded-lg appearance-none cursor-pointer accent-[#3390ec]"
              />
            </div>
            <div className="px-6 py-4 border-t border-black/10">
              <label className="text-xs text-white/50 font-bold mb-3 block">{t.theme || "Theme"}</label>
              <div className="grid grid-cols-2 gap-3">
                {themes.map((th) => (
                  <button
                    key={th.id}
                    onClick={() => onUpdateSettings({ theme: th.id })}
                    className={`relative h-20 rounded-xl overflow-hidden border-2 transition-all group ${settings.theme === th.id ? 'border-[#3390ec] shadow-lg scale-[1.02]' : 'border-transparent opacity-80 hover:opacity-100'}`}
                  >
                    <div className="absolute inset-0" style={{ background: th.preview }} />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                    <div className="absolute bottom-2 left-3 font-bold text-xs text-white shadow-sm">{th.name}</div>
                    {settings.theme === th.id && (
                      <div className="absolute top-2 right-2 bg-[#3390ec] rounded-full p-1">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </Section>

          <Section title={t.language === 'ru' ? 'Общие' : 'General'}>
             <SettingItem 
              icon="🌍" 
              label={t.language === 'ru' ? 'Язык' : 'Language'} 
              value={settings.language === 'ru' ? 'Русский' : 'English'}
              action={() => onUpdateSettings({ language: settings.language === 'ru' ? 'en' : 'ru' })}
            />
             <SettingItem 
              icon="🚪" 
              label={t.language === 'ru' ? 'Выйти' : 'Log Out'} 
              danger
              action={onLogout}
            />
          </Section>

          <div className="text-center pb-6">
            <p className="text-white/20 text-xs font-mono">Bananagram Desktop v1.0.4</p>
          </div>

        </div>
      </div>
    </div>
  );
};
