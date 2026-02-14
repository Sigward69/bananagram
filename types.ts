
export interface Message {
  id: string;
  text: string;
  senderId: string;
  timestamp: number;
  isAi?: boolean;
  image?: string; // Base64 or URL
  audio?: string; // Base64 audio data
  video?: string; // Base64 video data
  reactions?: { emoji: string; count: number; me: boolean }[];
}

export interface Chat {
  id: string;
  name: string;
  avatar: string;
  lastMessage?: string;
  lastTimestamp?: number;
  unreadCount: number;
  isOnline: boolean;
  type: 'user' | 'group' | 'bot';
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  status: string;
}

export type ThemeKey = 'default' | 'doge' | 'fine' | 'nyan' | 'chad' | 'pepe' | 'banana';

export interface ThemeConfig {
  id: ThemeKey;
  name: string;
  color: string;
  bgStyle: React.CSSProperties;
  preview: string;
}

export type CallType = 'voice' | 'video' | 'group';
export type CallStatus = 'dialing' | 'connected' | 'ended' | 'waiting';

export interface CallState {
  isActive: boolean;
  type: CallType;
  status: CallStatus;
  chatId: string;
  participants?: number;
  onHold?: boolean;
}

export type Language = 'en' | 'ru';
