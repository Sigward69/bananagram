
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Sidebar } from './components/Sidebar.tsx';
import { ChatWindow } from './components/ChatWindow.tsx';
import { CallOverlay } from './components/CallOverlay.tsx';
import { Auth } from './components/Auth.tsx';
import { Onboarding } from './components/Onboarding.tsx';
import { Chat, Message, User, ThemeKey, ThemeConfig, CallState, Language, CallType, CallStatus } from './types.ts';
import { getAiReply, generateBananaArt } from './services/geminiService.ts';
import { LocalDB } from './services/database.ts';

const THEMES: ThemeConfig[] = [
  { 
    id: 'default', 
    name: 'Midnight', 
    color: '#3390ec', 
    preview: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
    bgStyle: { 
      background: 'radial-gradient(at 0% 0%, rgba(51, 144, 236, 0.15) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(30, 41, 59, 0.4) 0px, transparent 50%), radial-gradient(at 50% 100%, rgba(15, 23, 42, 1) 0px, transparent 50%)',
      backgroundColor: '#0e1621'
    }
  },
  { 
    id: 'banana', 
    name: 'Golden', 
    color: '#FDD835', 
    preview: 'linear-gradient(135deg, #fef08a 0%, #eab308 100%)',
    bgStyle: { 
      background: 'radial-gradient(at 10% 10%, rgba(253, 216, 53, 0.15) 0px, transparent 50%), radial-gradient(at 90% 90%, rgba(253, 216, 53, 0.05) 0px, transparent 50%)',
      backgroundColor: '#121212'
    }
  },
  { 
    id: 'nyan', 
    name: 'Cyberpunk', 
    color: '#ff00ff', 
    preview: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)',
    bgStyle: { 
      background: 'linear-gradient(rgba(255, 0, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 0, 255, 0.05) 1px, transparent 1px), radial-gradient(at 50% 50%, rgba(124, 58, 237, 0.2) 0px, transparent 50%)',
      backgroundSize: '100px 100px, 100px 100px, 100%',
      backgroundColor: '#0a0a20'
    }
  },
  { 
    id: 'pepe', 
    name: 'Emerald', 
    color: '#10b981', 
    preview: 'linear-gradient(135deg, #064e3b 0%, #059669 100%)',
    bgStyle: { 
      background: 'radial-gradient(at 0% 100%, rgba(16, 185, 129, 0.1) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(6, 78, 59, 0.2) 0px, transparent 50%)',
      backgroundColor: '#022c22'
    }
  },
  { 
    id: 'chad', 
    name: 'Nordic', 
    color: '#88c0d0', 
    preview: 'linear-gradient(135deg, #2e3440 0%, #4c566a 100%)',
    bgStyle: { 
      background: 'radial-gradient(at 50% 0%, rgba(136, 192, 208, 0.1) 0px, transparent 50%)',
      backgroundColor: '#2e3440'
    }
  },
  { 
    id: 'fine', 
    name: 'Sakura', 
    color: '#f472b6', 
    preview: 'linear-gradient(135deg, #831843 0%, #be185d 100%)',
    bgStyle: { 
      background: 'radial-gradient(at 0% 0%, rgba(244, 114, 182, 0.1) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(244, 114, 182, 0.05) 0px, transparent 50%)',
      backgroundColor: '#2d0a1a'
    }
  },
  { 
    id: 'doge', 
    name: 'OLED', 
    color: '#ffffff', 
    preview: '#000000',
    bgStyle: { 
      background: 'none',
      backgroundColor: '#000000'
    }
  }
];

const INITIAL_CHATS: Chat[] = [
  { id: 'banana-bot', name: 'Banana AI', avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=banana', lastMessage: 'Ask for art! 🍌', lastTimestamp: Date.now(), unreadCount: 0, isOnline: true, type: 'bot' },
  { id: 'user-1', name: 'Alice Smith', avatar: 'https://picsum.photos/seed/alice/200', lastMessage: 'See you later!', lastTimestamp: Date.now() - 3600000, unreadCount: 0, isOnline: true, type: 'user' },
  { id: 'group-1', name: 'Dev Team', avatar: 'https://api.dicebear.com/7.x/identicon/svg?seed=dev', lastMessage: 'Meeting at 5', lastTimestamp: Date.now() - 7200000, unreadCount: 2, isOnline: true, type: 'group' }
];

const TRANSLATIONS = {
  en: {
    settings: "Settings",
    chats: "Chats",
    search: "Search",
    notifications: "Notifications",
    privacy: "Privacy",
    appearance: "Appearance",
    fontSize: "Font Size",
    language: "Language",
    logout: "Log Out",
    edit: "Edit",
    typing: "typing...",
    online: "online",
    placeholder: "Write a message...",
    login: "Login",
    register: "Register",
    username: "Username",
    password: "Password",
    rememberMe: "Remember me",
    profile: "Profile",
    themes: "Themes",
    callLimitReached: "Participant limit reached",
    callApproachingLimit: "Approaching performance limit",
    general: "General",
    layout: "Layout",
    english: "English",
    russian: "Russian",
    noAccount: "Don't have an account? Register",
    hasAccount: "Already have an account? Login",
    uploadPhoto: "Upload Photo",
    fillFields: "Please fill all fields",
    invalidAuth: "Invalid username or password",
    userExists: "User already exists",
    stickers: "Stickers",
    uploadSticker: "Upload Sticker",
    deleteSticker: "Delete Sticker",
    wrongCurrentPassword: "Wrong current password",
    passwordsDoNotMatch: "Passwords do not match",
    incomingCall: "Incoming Call",
    acceptAndEnd: "Accept & End Current",
    holdAndAccept: "Hold & Accept",
    decline: "Decline",
    activeCall: "Active Call",
    onHold: "On Hold",
    voiceMessage: "Voice Message",
    videoNote: "Video Note"
  },
  ru: {
    settings: "Настройки",
    chats: "Чаты",
    search: "Поиск",
    notifications: "Уведомления",
    privacy: "Приватность",
    appearance: "Оформление",
    fontSize: "Размер шрифта",
    language: "Язык",
    logout: "Выйти",
    edit: "Изм.",
    typing: "печатает...",
    online: "в сети",
    placeholder: "Напишите сообщение...",
    login: "Вход",
    register: "Регистрация",
    username: "Имя пользователя",
    password: "Пароль",
    rememberMe: "Запомнить меня",
    profile: "Профиль",
    themes: "Темы",
    callLimitReached: "Лимит участников достигнут",
    callApproachingLimit: "Близко к лимиту производительности",
    general: "Общие",
    layout: "Макет",
    english: "Английский",
    russian: "Русский",
    noAccount: "Нет аккаунта? Регистрация",
    hasAccount: "Уже есть аккаунт? Войти",
    uploadPhoto: "Загрузить фото",
    fillFields: "Пожалуйста, заполните все поля",
    invalidAuth: "Неверное имя или пароль",
    userExists: "Пользователь уже существует",
    stickers: "Стикеры",
    uploadSticker: "Загрузить стикер",
    deleteSticker: "Удалить стикер",
    wrongCurrentPassword: "Неверный текущий пароль",
    passwordsDoNotMatch: "Пароли не совпадают",
    incomingCall: "Входящий вызов",
    acceptAndEnd: "Принять и Завершить",
    holdAndAccept: "На Удержание и Принять",
    decline: "Отклонить",
    activeCall: "Активный вызов",
    onHold: "На удержании",
    voiceMessage: "Голосовое сообщение",
    videoNote: "Видеосообщение"
  }
};

const NOTIFICATION_SOUNDS = [
  { id: 'default', name: 'Standard', url: '/sounds/default.mp3' },
  { id: 'banana', name: 'Banana!', url: '/sounds/banana.mp3' },
  { id: 'digital', name: 'Digital', url: '/sounds/digital.mp3' }
];

const App: React.FC = () => {
  const initialUser = useMemo(() => LocalDB.getSession(), []);
  const [currentUser, setCurrentUser] = useState<User | null>(initialUser);
  const [isLoggedIn, setIsLoggedIn] = useState(!!initialUser);
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('bananagram_settings');
    return saved ? JSON.parse(saved) : { theme: 'default', fontSize: 14, language: 'ru', soundId: 'default' };
  });
  const [activeChatId, setActiveChatId] = useState<string>(INITIAL_CHATS[0].id);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chats, setChats] = useState<Chat[]>(INITIAL_CHATS);
  const [isTyping, setIsTyping] = useState(false);
  
  const [call, setCall] = useState<CallState & { participants?: number }>({ 
    isActive: false, 
    type: 'voice', 
    status: 'dialing', 
    chatId: '', 
    participants: 1 
  });
  const [waitingCall, setWaitingCall] = useState<(CallState & { participants?: number }) | null>(null);
  const [onHoldCall, setOnHoldCall] = useState<(CallState & { participants?: number }) | null>(null);
  
  useEffect(() => {
    setMessages(LocalDB.getMessages(activeChatId));
  }, [activeChatId]);

  useEffect(() => {
    localStorage.setItem('bananagram_settings', JSON.stringify(settings));
  }, [settings]);

  const activeChat = chats.find(c => c.id === activeChatId) || chats[0];
  const activeTheme = THEMES.find(t => t.id === settings.theme) || THEMES[0];
  const t = useMemo(() => TRANSLATIONS[settings.language as Language], [settings.language]);

  const handleSendMessage = useCallback(async (text: string, image?: string, audio?: string, video?: string) => {
    if (!text.trim() && !image && !audio && !video) return;
    const newMessage: Message = { id: Date.now().toString(), text, senderId: 'me', timestamp: Date.now(), image, audio, video };
    LocalDB.saveMessage(activeChatId, newMessage);
    setMessages(prev => [...prev, newMessage]);
    
    let lastMsgText = text || 'Media';
    if (audio) lastMsgText = t.voiceMessage;
    if (video) lastMsgText = t.videoNote;
    
    setChats(prev => prev.map(c => c.id === activeChatId ? { ...c, lastMessage: lastMsgText, lastTimestamp: Date.now() } : c));

    if (activeChat.type === 'bot' && (text || image)) {
      setIsTyping(true);
      const reply = await getAiReply([], text || "Banana Art Request");
      const botMsg = { id: (Date.now() + 1).toString(), text: reply, senderId: activeChatId, timestamp: Date.now(), isAi: true };
      LocalDB.saveMessage(activeChatId, botMsg);
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }
  }, [activeChatId, activeChat, t]);

  const handleAuth = (user: User, rememberMe: boolean) => {
    setCurrentUser(user);
    setIsLoggedIn(true);
    LocalDB.setSession(user, rememberMe);
  };

  const startCall = (type: CallType) => {
    const mockParticipants = type === 'group' ? 5 : 2;
    const newCall: CallState & { participants?: number } = { 
      isActive: true, 
      type, 
      status: 'dialing' as CallStatus, 
      chatId: activeChatId, 
      participants: mockParticipants 
    };
    
    if (call.isActive) {
      setWaitingCall(newCall);
    } else {
      setCall(newCall);
    }
  };

  const handleAcceptWaiting = (endCurrent: boolean) => {
    if (!waitingCall) return;

    if (endCurrent) {
      setCall({ ...waitingCall, status: 'connected' });
      setWaitingCall(null);
      setOnHoldCall(null);
    } else {
      setOnHoldCall({ ...call, onHold: true });
      setCall({ ...waitingCall, status: 'connected' });
      setWaitingCall(null);
    }
  };

  const handleDeclineWaiting = () => setWaitingCall(null);

  const handleSwitchCalls = () => {
    if (!onHoldCall) return;
    const current = { ...call };
    const held = { ...onHoldCall };
    setCall({ ...held, onHold: false });
    setOnHoldCall({ ...current, onHold: true });
  };

  const handleEndActiveCall = () => {
    if (onHoldCall) {
      setCall({ ...onHoldCall, onHold: false });
      setOnHoldCall(null);
    } else {
      setCall(p => ({ ...p, isActive: false }));
    }
  };

  const handleAuthUpdate = useCallback((updates: Partial<User>) => {
    if (!currentUser) return;
    const updated = LocalDB.updateUser(currentUser.name, updates);
    if (updated) {
      setCurrentUser(updated);
      LocalDB.setSession(updated, LocalDB.isPersistent());
    }
  }, [currentUser]);

  const handleUpdatePassword = useCallback((newPass: string) => {
    if (!currentUser) return;
    LocalDB.updatePassword(currentUser.name, newPass);
  }, [currentUser]);

  const currentUserPassword = useMemo(() => {
    if (!currentUser) return undefined;
    const users = LocalDB.getUsers();
    return users[currentUser.name.toLowerCase()]?.password;
  }, [currentUser]);

  if (!isLoggedIn) return <Auth t={t} onAuth={handleAuth} />;

  return (
    <div className="flex w-full h-full bg-[#0e1621] overflow-hidden select-none relative text-white" style={{ fontSize: `${settings.fontSize}px` }}>
      <div className="w-80 md:w-96 flex-shrink-0 flex flex-col bg-[#17212b] border-r border-[#0e1621] z-20">
        <Sidebar 
          chats={chats} 
          activeChatId={activeChatId} 
          onChatSelect={setActiveChatId}
          currentUser={currentUser!}
          currentUserPassword={currentUserPassword}
          onUpdateUser={handleAuthUpdate}
          onUpdatePassword={handleUpdatePassword}
          notificationSounds={NOTIFICATION_SOUNDS}
          selectedSoundId={settings.soundId || 'default'}
          onSoundSelect={(soundId) => setSettings(s => ({ ...s, soundId }))}
          themes={THEMES}
          currentTheme={settings.theme as ThemeKey}
          onThemeSelect={(theme) => setSettings(s => ({ ...s, theme }))}
          onLanguageChange={(language) => setSettings(s => ({ ...s, language }))}
          language={settings.language as Language}
          fontSize={settings.fontSize}
          onFontSizeChange={(fontSize) => setSettings(s => ({ ...s, fontSize }))}
          t={t}
          onLogout={() => { setIsLoggedIn(false); LocalDB.clearSession(); }}
        />
      </div>

      <div className="flex-grow flex flex-col relative overflow-hidden z-10" style={activeTheme.bgStyle}>
        <div className="absolute inset-0 opacity-30 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')]"></div>
        <ChatWindow 
          chat={activeChat} 
          messages={messages} 
          onSendMessage={handleSendMessage}
          onStartCall={startCall}
          isTyping={isTyping}
          theme={activeTheme}
          t={t}
        />
      </div>

      {call.isActive && (
        <CallOverlay 
          chat={chats.find(c => c.id === call.chatId) || activeChat} 
          waitingChat={waitingCall ? (chats.find(c => c.id === waitingCall.chatId) || activeChat) : undefined}
          onHoldChat={onHoldCall ? (chats.find(c => c.id === onHoldCall.chatId) || activeChat) : undefined}
          currentUser={currentUser!} 
          type={call.type} 
          initialParticipants={call.participants}
          t={t}
          onEndCall={handleEndActiveCall}
          onAcceptWaiting={handleAcceptWaiting}
          onDeclineWaiting={handleDeclineWaiting}
          onSwitchCalls={handleSwitchCalls}
          onSimulateCall={() => {
            const randomChat = chats.find(c => c.id !== call.chatId && c.type !== 'bot') || chats[1];
            setWaitingCall({ isActive: true, type: 'voice', status: 'waiting' as CallStatus, chatId: randomChat.id, participants: 1 });
          }}
        />
      )}
    </div>
  );
};

export default App;
