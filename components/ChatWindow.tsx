
import React, { useEffect, useRef, useState } from 'react';
import { Chat, Message, ThemeConfig, CallType } from '../types.ts';
import { LocalDB } from '../services/database.ts';

interface ChatWindowProps {
  chat: Chat;
  messages: Message[];
  onSendMessage: (text: string, image?: string, audio?: string, video?: string) => void;
  onStartCall: (type: CallType) => void;
  isTyping: boolean;
  theme: ThemeConfig;
  t: any;
}

const VideoNotePlayer: React.FC<{ src: string }> = ({ src }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-full overflow-hidden border-4 border-[#3390ec]/30 shadow-2xl bg-black group cursor-pointer" onClick={togglePlay}>
      <video ref={videoRef} src={src} loop muted={!isPlaying} playsInline className="w-full h-full object-cover" />
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-all">
          <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white">
            <svg className="w-6 h-6 ml-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
          </div>
        </div>
      )}
    </div>
  );
};

const AudioPlayer: React.FC<{ src: string }> = ({ src }) => {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (playing) audioRef.current.pause();
    else audioRef.current.play();
    setPlaying(!playing);
  };

  const onTimeUpdate = () => {
    if (!audioRef.current || !audioRef.current.duration) return;
    setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
  };

  const onEnded = () => { setPlaying(false); setProgress(0); };

  return (
    <div className="flex items-center gap-3 py-2 px-1 w-full min-w-[180px]">
      <audio ref={audioRef} src={src} onTimeUpdate={onTimeUpdate} onEnded={onEnded} className="hidden" />
      <button onClick={togglePlay} className="w-10 h-10 flex-shrink-0 bg-[#3390ec] rounded-full flex items-center justify-center text-white shadow-lg transition-all active:scale-95">
        {playing ? (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
        ) : (
          <svg className="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
        )}
      </button>
      <div className="flex-grow flex flex-col gap-1.5">
        <div className="relative w-full h-1 bg-white/10 rounded-full overflow-hidden">
          <div className="absolute top-0 left-0 h-full bg-[#3390ec]" style={{ width: `${progress}%` }} />
        </div>
        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-white/40">
           <span>Voice Clip</span>
           <span>{audioRef.current?.duration ? `${Math.floor(audioRef.current.duration)}s` : '--'}</span>
        </div>
      </div>
    </div>
  );
};

const COMMON_EMOJIS = ['😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶'];
const DEFAULT_STICKERS = ['https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHp1cW04Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1z/IEpU1H7U40yO1R1zXp/giphy.gif', 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHp1cW04Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1z/3o7TKMGpxo7NvxC34I/giphy.gif', 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHp1cW04Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1z/l2JhORT5IFL6EDxia/giphy.gif', 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHp1cW04Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1z/3o7TKVUn7iM8FMEU24/giphy.gif'];
const BANANA_GIFS = ['https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHVpZ3h4c3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/1uPiY3pOnpI0K5aC0U/giphy.gif', 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHVpZ3h4c3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/IB9foBA4PVkKA/giphy.gif', 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHVpZ3h4c3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/mPOGx4hmsqcKI/giphy.gif', 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHVpZ3h4c3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5Z3p5JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/9f8v8u5y4E5O/giphy.gif'];

export const ChatWindow: React.FC<ChatWindowProps> = ({ chat, messages, onSendMessage, onStartCall, isTyping, theme, t }) => {
  const [inputText, setInputText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [activeTab, setActiveTab] = useState<'emoji' | 'sticker' | 'gif'>('emoji');
  const [customStickers, setCustomStickers] = useState<{id: string, url: string}[]>([]);
  const [recordingMode, setRecordingMode] = useState<'audio' | 'video'>('audio');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordingIntervalRef = useRef<number | null>(null);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => { setCustomStickers(LocalDB.getStickers()); }, []);

  const startRecording = async () => {
    try {
      const constraints = { audio: true, video: recordingMode === 'video' ? { width: 480, height: 480, facingMode: 'user' } : false };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (recordingMode === 'video' && videoPreviewRef.current) videoPreviewRef.current.srcObject = stream;
      const options = { mimeType: recordingMode === 'video' ? 'video/webm;codecs=vp8,opus' : 'audio/webm' };
      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: options.mimeType });
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => {
          const base64Data = reader.result as string;
          if (recordingMode === 'video') onSendMessage('', undefined, undefined, base64Data);
          else onSendMessage('', undefined, base64Data);
        };
        stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      recordingIntervalRef.current = window.setInterval(() => setRecordingTime(p => p + 1), 1000);
    } catch (err) { console.error('Recording error:', err); }
  };

  const stopRecording = (shouldSend: boolean) => {
    if (!mediaRecorderRef.current) return;
    if (recordingIntervalRef.current) { clearInterval(recordingIntervalRef.current); recordingIntervalRef.current = null; }
    if (!shouldSend) { mediaRecorderRef.current.onstop = () => { streamRef.current?.getTracks().forEach(t => t.stop()); }; }
    mediaRecorderRef.current.stop();
    setIsRecording(false);
    setRecordingTime(0);
  };

  const handleSend = () => { if (inputText.trim()) { onSendMessage(inputText); setInputText(''); setShowEmojiPicker(false); } };
  const toggleRecordingMode = () => { if (!isRecording) setRecordingMode(p => p === 'audio' ? 'video' : 'audio'); };

  return (
    <div className="flex flex-col h-full relative z-10">
      {/* Header */}
      <div className="bg-[#17212b]/70 backdrop-blur-2xl px-6 py-4 flex items-center justify-between border-b border-white/5 shadow-xl sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <img src={chat.avatar} className="w-11 h-11 rounded-full object-cover border-2 border-[#3390ec]/30 shadow-lg" />
          <div className="flex flex-col">
            <span className="font-black text-white text-base tracking-tight leading-none">{chat.name}</span>
            <span className={`text-[10px] font-bold uppercase tracking-widest mt-1 ${isTyping ? 'text-green-400 animate-pulse' : 'text-[#3390ec]'}`}>{isTyping ? t.typing : t.online}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => onStartCall('voice')} className="p-2.5 rounded-2xl hover:bg-white/5 text-[#3390ec] transition-all active:scale-90">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
          </button>
        </div>
      </div>

      {/* Message Area */}
      <div ref={scrollRef} className="flex-grow overflow-y-auto p-6 space-y-4 custom-scrollbar">
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex items-end gap-3 ${msg.senderId === 'me' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`px-4 py-2.5 rounded-3xl text-sm shadow-xl border border-white/5 max-w-[80%] ${msg.senderId === 'me' ? 'bg-[#2b5278] text-white rounded-br-none' : 'bg-[#182533]/90 text-white rounded-bl-none'}`}>
                 {msg.image && <img src={msg.image} className="max-w-[200px] rounded-2xl mb-2" />}
                 {msg.audio && <AudioPlayer src={msg.audio} />}
                 {msg.video && <VideoNotePlayer src={msg.video} />}
                 {msg.text && <p className="leading-relaxed font-medium">{msg.text}</p>}
                 <div className="text-[9px] mt-1.5 opacity-60 text-right uppercase">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <div className="p-6 pt-2 bg-transparent relative">
        {isRecording && recordingMode === 'video' && (
          <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-[70] animate-in zoom-in-50">
            <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-red-500 shadow-2xl bg-black">
              <video ref={videoPreviewRef} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1]" />
            </div>
          </div>
        )}
        <div className="max-w-3xl mx-auto flex items-center gap-3 bg-[#17212b]/80 backdrop-blur-3xl p-2 rounded-[2rem] border border-white/5 shadow-2xl relative">
          {isRecording ? (
            <div className="flex-grow flex items-center justify-between px-4 py-2">
              <div className="flex items-center gap-4">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                <span className="text-white font-mono font-black text-sm">{recordingTime}s</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => stopRecording(false)} className="p-3 text-red-400">Cancel</button>
                <button onClick={() => stopRecording(true)} className="p-3 bg-[#3390ec] text-white rounded-full">Send</button>
              </div>
            </div>
          ) : (
            <>
              <button onClick={() => setShowEmojiPicker(!showEmojiPicker)} className="p-3 text-2xl">🍌</button>
              <textarea
                rows={1}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                placeholder={t.placeholder}
                className="flex-grow bg-transparent border-none focus:ring-0 text-white py-3 px-1 resize-none"
              />
              <div className="flex items-center gap-2 pr-1">
                {!inputText.trim() ? (
                  <button onClick={startRecording} onContextMenu={(e) => { e.preventDefault(); toggleRecordingMode(); }} className="p-3.5 text-[#3390ec]">
                    {recordingMode === 'audio' ? '🎤' : '🎥'}
                  </button>
                ) : (
                  <button onClick={handleSend} className="p-3.5 bg-[#3390ec] text-white rounded-full">Send</button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
