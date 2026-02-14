
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Sidebar } from './components/Sidebar.tsx';
import { ChatWindow } from './components/ChatWindow.tsx';
import { CallOverlay } from './components/CallOverlay.tsx';
import { Auth } from './components/Auth.tsx';
import { Onboarding } from './components/Onboarding.tsx';
import { NotificationToast } from './components/NotificationToast.tsx';
import { SettingsModal } from './components/SettingsModal.tsx';
import { Chat, Message, User, ThemeKey, ThemeConfig, CallState, Language, CallType, CallStatus, NotificationData } from './types.ts';
import { getAiReply, generateImage, generateVideo, transcribeAudio, translateText } from './services/geminiService.ts';
import { LocalDB } from './services/database.ts';

const THEMES: ThemeConfig[] = [
  { 
    id: 'default', 
    name: 'Classic', 
    color: '#3390ec', 
    preview: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', 
    bgStyle: { backgroundColor: '#0e1621', backgroundImage: 'radial-gradient(circle at 50% 50%, #17212b 0%, #0e1621 100%)' } 
  },
  { 
    id: 'banana', 
    name: 'Banana', 
    color: '#eab308', 
    preview: 'linear-gradient(135deg, #422006 0%, #eab308 100%)', 
    bgStyle: { backgroundColor: '#121212', backgroundImage: 'linear-gradient(to bottom right, #1a1a00, #000000)' } 
  },
  { 
    id: 'matrix', 
    name: 'Matrix', 
    color: '#00ff41', 
    preview: 'linear-gradient(135deg, #003b00 0%, #00ff41 100%)', 
    bgStyle: { backgroundColor: '#000000', backgroundImage: 'linear-gradient(0deg, transparent 24%, rgba(0, 255, 65, .03) 25%, rgba(0, 255, 65, .03) 26%, transparent 27%, transparent 74%, rgba(0, 255, 65, .03) 75%, rgba(0, 255, 65, .03) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(0, 255, 65, .03) 25%, rgba(0, 255, 65, .03) 26%, transparent 27%, transparent 74%, rgba(0, 255, 65, .03) 75%, rgba(0, 255, 65, .03) 76%, transparent 77%, transparent)', backgroundSize: '30px 30px' } 
  },
  { 
    id: 'cyber', 
    name: 'Cyberpunk', 
    color: '#f09', 
    preview: 'linear-gradient(135deg, #2a002a 0%, #f09 100%)', 
    bgStyle: { backgroundColor: '#1a0b1a', backgroundImage: 'repeating-linear-gradient(45deg, #2b002b 0, #2b002b 2px, #1a0b1a 2px, #1a0b1a 10px)' } 
  },
  {
    id: 'space',
    name: 'Deep Space',
    color: '#6366f1',
    preview: 'linear-gradient(135deg, #0f172a 0%, #6366f1 100%)',
    bgStyle: { backgroundColor: '#0b0f19', backgroundImage: 'radial-gradient(ellipse at top, #1e293b, transparent), radial-gradient(ellipse at bottom, #4338ca, transparent)' }
  }
];

const INITIAL_CHATS: Chat[] = [
  { id: 'banana-bot', name: 'Banana Bot', avatar: 'https://api.dicebear.com/7.x/notionists/svg?seed=banana', lastMessage: 'Supercharged AI 🍌', lastTimestamp: Date.now(), unreadCount: 0, isOnline: true, type: 'bot' },
  { id: 'user-1', name: 'Alice', avatar: 'https://picsum.photos/seed/alice/200', lastMessage: 'Hey!', lastTimestamp: Date.now() - 3600, unreadCount: 0, isOnline: true, type: 'user' },
];

const TRANSLATIONS = {
  en: {
    settings: "Settings", chats: "Chats", search: "Search", typing: "typing...", online: "online", placeholder: "Write a message...",
    login: "Login", register: "Register", username: "Username", password: "Password", rememberMe: "Remember me",
    noAccount: "Don't have an account? Register", hasAccount: "Already have an account? Login",
    fillFields: "Please fill all fields", invalidAuth: "Invalid username or password",
    userExists: "Username already taken", uploadPhoto: "Upload Photo",
    sharePack: "Share Stickers", installPack: "Install Pack", sources: "Sources",
    thinking: "Deep Thinking", fastMode: "Fast Mode", maps: "Maps Grounding",
    genImage: "Generate Image", genVideo: "Generate Video", transcribe: "Transcribe",
    aspectRatio: "Ratio", size: "Size",
    translate: "Translate", showOriginal: "Show Original", autoTranslate: "Auto-translate outgoing",
    incomingCall: "Incoming Call", acceptAndEnd: "Accept & End", holdAndAccept: "Hold & Accept", decline: "Decline",
    activeCall: "Active Call", onHold: "On Hold", manageCalls: "Manage Calls",
    theme: "Theme"
  },
  ru: {
    settings: "Настройки", chats: "Чаты", search: "Поиск", typing: "печатает...", online: "в сети", placeholder: "Написать сообщение...",
    login: "Вход", register: "Регистрация", username: "Имя пользователя", password: "Пароль", rememberMe: "Запомнить меня",
    noAccount: "Нет аккаунта? Зарегистрироваться", hasAccount: "Уже есть аккаунт? Войти",
    fillFields: "Пожалуйста, заполните все поля", invalidAuth: "Неверное имя или пароль",
    userExists: "Имя пользователя уже занято", uploadPhoto: "Загрузить фото",
    sharePack: "Поделиться", installPack: "Установить", sources: "Источники",
    thinking: "Глубокое мышление", fastMode: "Быстрый режим", maps: "Карты",
    genImage: "Создать фото", genVideo: "Создать видео", transcribe: "Транскрипция",
    aspectRatio: "Соотношение", size: "Размер",
    translate: "Перевести", showOriginal: "Показать оригинал", autoTranslate: "Авто-перевод исходящих",
    incomingCall: "Входящий вызов", acceptAndEnd: "Принять и завершить", holdAndAccept: "На удержание и принять", decline: "Отклонить",
    activeCall: "Активный вызов", onHold: "На удержании", manageCalls: "Управление вызовами",
    theme: "Тема оформления"
  }
};

const App: React.FC = () => {
  const initialUser = useMemo(() => LocalDB.getSession(), []);
  const [currentUser, setCurrentUser] = useState<User | null>(initialUser);
  const [isLoggedIn, setIsLoggedIn] = useState(!!initialUser);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('bananagram_settings');
    // Ensure default theme is valid
    const defaultSettings = { theme: 'default', fontSize: 14, language: 'ru', soundId: 'default', thinking: false, fastMode: false, useMaps: false, autoTranslate: false };
    if (saved) {
      const parsed = JSON.parse(saved);
      // Fallback if saved theme id doesn't exist anymore
      if (!THEMES.find(t => t.id === parsed.theme)) parsed.theme = 'default';
      return parsed;
    }
    return defaultSettings;
  });
  const [activeChatId, setActiveChatId] = useState<string>(INITIAL_CHATS[0].id);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chats, setChats] = useState<Chat[]>(INITIAL_CHATS);
  const [isTyping, setIsTyping] = useState(false);
  const [notification, setNotification] = useState<NotificationData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Call state
  const [call, setCall] = useState<CallState & { participants?: number }>({ 
    isActive: false, 
    type: 'voice', 
    status: 'dialing', 
    chatId: '', 
    participants: 1 
  });
  const [waitingCall, setWaitingCall] = useState<(CallState & { participants?: number }) | null>(null);
  const [onHoldCall, setOnHoldCall] = useState<(CallState & { participants?: number }) | null>(null);

  useEffect(() => { setMessages(LocalDB.getMessages(activeChatId)); }, [activeChatId]);
  useEffect(() => { localStorage.setItem('bananagram_settings', JSON.stringify(settings)); }, [settings]);

  const t = useMemo(() => TRANSLATIONS[settings.language as Language], [settings.language]);
  const activeChat = chats.find(c => c.id === activeChatId) || chats[0];
  const activeTheme = THEMES.find(t => t.id === settings.theme) || THEMES[0];

  const triggerNotification = useCallback((chat: Chat, text: string) => {
    setNotification({
      id: Date.now().toString(),
      chatId: chat.id,
      title: chat.name,
      body: text,
      avatar: chat.avatar
    });
  }, []);

  const handleUpdateUser = useCallback((name: string, avatar?: string) => {
    if (!currentUser) return;
    const updated = LocalDB.updateUser(currentUser.name, { name, avatar });
    if (updated) {
      setCurrentUser(updated);
      LocalDB.setSession(updated, LocalDB.isPersistent());
    }
  }, [currentUser]);

  const handleSendMessage = useCallback(async (
    text: string, 
    image?: string, 
    audio?: string, 
    video?: string, 
    options: { stickerPack?: any, forceAi?: boolean } = {}
  ) => {
    if (!text.trim() && !image && !audio && !video && !options.stickerPack) return;
    
    let processedText = text;
    if (settings.autoTranslate && text.trim()) {
      const target = settings.language === 'ru' ? 'English' : 'Russian';
      processedText = await translateText(text, target);
    }

    const newMessageId = Date.now().toString();
    const newMessage: Message = { 
      id: newMessageId, 
      text: processedText, 
      senderId: 'me', 
      timestamp: Date.now(), 
      status: 'sending',
      image, 
      audio, 
      video, 
      stickerPack: options.stickerPack 
    };
    
    setMessages(prev => [...prev, newMessage]);
    setChats(prev => prev.map(c => c.id === activeChatId ? { ...c, lastMessage: processedText || 'Media', lastTimestamp: Date.now() } : c));

    // Simulate lifecycle
    setTimeout(async () => {
      // Transition to 'sent'
      LocalDB.saveMessage(activeChatId, newMessage);
      setMessages(prev => prev.map(m => m.id === newMessageId ? { ...m, status: 'sent' as const } : m));
      
      setTimeout(() => {
        setMessages(prev => prev.map(m => m.id === newMessageId ? { ...m, status: 'delivered' as const } : m));
        LocalDB.updateMessage(newMessageId, { status: 'delivered' });

        if (activeChat.type === 'bot') {
           setTimeout(() => {
            setMessages(prev => prev.map(m => m.id === newMessageId ? { ...m, status: 'read' as const, isRead: true } : m));
            LocalDB.updateMessage(newMessageId, { status: 'read', isRead: true });
           }, 500);
        }
      }, 400);
    }, 100);

    if (activeChat.type === 'bot' || options.forceAi) {
      setIsTyping(true);
      const history = messages.slice(-5).map(m => ({ 
        role: m.senderId === 'me' ? 'user' : 'model', 
        parts: [{ text: m.text }] 
      }));

      const reply = await getAiReply(history, processedText || "What do you see?", { 
        thinking: settings.thinking, 
        fast: settings.fastMode, 
        useMaps: settings.useMaps,
        image,
        video
      });

      const botMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        text: reply.text, 
        senderId: activeChatId, 
        timestamp: Date.now(), 
        isAi: true,
        status: 'read', 
        isRead: true,
        sources: reply.sources 
      };
      LocalDB.saveMessage(activeChatId, botMsg);
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);

      triggerNotification(activeChat, reply.text);
    }
  }, [activeChatId, activeChat, settings, messages, triggerNotification]);

  const handleTranslateMessage = useCallback(async (msgId: string) => {
    const msg = messages.find(m => m.id === msgId);
    if (!msg || msg.translatedText) return;

    const target = settings.language === 'ru' ? 'Russian' : 'English';
    const translated = await translateText(msg.text, target);
    
    LocalDB.updateMessage(msgId, { translatedText: translated });
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, translatedText: translated } : m));
  }, [messages, settings.language]);

  const handleAuth = (user: User, rememberMe: boolean, isNewUser: boolean) => { 
    setCurrentUser(user); 
    setIsLoggedIn(true); 
    LocalDB.setSession(user, rememberMe); 
    if (isNewUser) {
      setShowOnboarding(true);
    }
  };

  const startCall = (type: CallType) => {
    const newCall = { 
      isActive: true, 
      type, 
      status: 'dialing' as CallStatus, 
      chatId: activeChatId, 
      participants: type === 'group' ? 3 : 1 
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

  if (!isLoggedIn) return <Auth t={t} onAuth={handleAuth} />;

  return (
    <div className="flex w-full h-full bg-[#0e1621] overflow-hidden select-none relative text-white" style={{ fontSize: `${settings.fontSize}px` }}>
      {showOnboarding && <Onboarding onComplete={() => setShowOnboarding(false)} t={t} />}
      
      {showSettings && currentUser && (
        <SettingsModal 
          user={currentUser}
          onClose={() => setShowSettings(false)}
          onUpdateUser={handleUpdateUser}
          settings={settings}
          onUpdateSettings={(upd) => setSettings(s => ({ ...s, ...upd }))}
          themes={THEMES}
          t={t}
          onLogout={() => { setIsLoggedIn(false); LocalDB.clearSession(); }}
        />
      )}
      
      <div className="w-80 md:w-96 flex-shrink-0 flex flex-col bg-[#17212b] border-r border-[#0e1621] z-20">
        <div className="p-4 border-b border-white/5 bg-[#17212b]">
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.search}
            className="w-full bg-[#0e1621] text-white p-3 rounded-xl outline-none border border-white/5 focus:border-[#3390ec] transition-colors"
          />
        </div>

        <div className="flex-grow overflow-hidden relative">
          <Sidebar 
            chats={chats} activeChatId={activeChatId} onChatSelect={setActiveChatId} currentUser={currentUser!}
            themes={THEMES} currentTheme={settings.theme as ThemeKey} 
            onThemeSelect={(theme) => setSettings(s => ({ ...s, theme }))}
            t={t} onLogout={() => { setIsLoggedIn(false); LocalDB.clearSession(); }}
            settings={settings} onUpdateSettings={(upd) => setSettings(s => ({ ...s, ...upd }))}
            onOpenSettings={() => setShowSettings(true)}
          />
        </div>
      </div>

      <div className="flex-grow flex flex-col relative overflow-hidden z-10" style={activeTheme.bgStyle}>
        <ChatWindow 
          chat={activeChat} messages={messages} onSendMessage={handleSendMessage}
          onTranslateMessage={handleTranslateMessage}
          onStartCall={startCall}
          isTyping={isTyping} theme={activeTheme} t={t}
          settings={settings}
        />
      </div>

      {notification && (
        <NotificationToast 
          notification={notification} 
          onClose={() => setNotification(null)} 
          onClick={(cid) => { setActiveChatId(cid); setNotification(null); }}
        />
      )}

      {call.isActive && (
        <CallOverlay 
          chat={chats.find(c => c.id === call.chatId) || activeChat} 
          waitingChat={waitingCall ? (chats.find(c => c.id === waitingCall.chatId) || activeChat) : undefined}
          onHoldChat={onHoldCall ? (chats.find(c => c.id === onHoldCall.chatId) || activeChat) : undefined}
          currentUser={currentUser!} 
          type={call.type} 
          theme={activeTheme}
          initialParticipants={call.participants}
          t={t}
          onEndCall={handleEndActiveCall}
          onAcceptWaiting={handleAcceptWaiting}
          onDeclineWaiting={() => setWaitingCall(null)}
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
