
import React, { useEffect, useRef, useState } from 'react';
import { Chat, Message, ThemeConfig, CallType } from '../types.ts';
import { StickerPicker } from './StickerPicker.tsx';

interface ChatWindowProps {
  chat: Chat;
  messages: Message[];
  onSendMessage: (text: string, image?: string, audio?: string, video?: string, options?: any) => void;
  onTranslateMessage: (msgId: string) => void;
  onStartCall: (type: CallType) => void;
  isTyping: boolean;
  theme: ThemeConfig;
  t: any;
  settings: any;
}

const AudioPlayer: React.FC<{ src: string; theme: ThemeConfig }> = ({ src, theme }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => setProgress((audio.currentTime / audio.duration) * 100);
    const setAudioDuration = () => setDuration(audio.duration);
    const handleEnded = () => { setIsPlaying(false); setProgress(0); };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadedmetadata', setAudioDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('loadedmetadata', setAudioDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [src]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center gap-3 min-w-[240px] select-none">
      <audio ref={audioRef} src={src} preload="metadata" />
      
      <button 
        onClick={togglePlay}
        style={{ backgroundColor: theme.color }}
        className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-lg hover:brightness-110 transition-all active:scale-95 flex-shrink-0"
      >
        {isPlaying ? (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" /></svg>
        ) : (
          <svg className="w-4 h-4 translate-x-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
        )}
      </button>

      <div className="flex-grow flex flex-col gap-1">
        <div className="relative h-8 flex items-center">
           {/* Fake waveform visual */}
           <div className="flex items-end gap-[2px] h-full w-full opacity-50 mask-image-gradient">
              {Array.from({ length: 30 }).map((_, i) => (
                <div 
                  key={i} 
                  className={`w-1 rounded-full transition-all duration-300 ${i/30 * 100 < progress ? 'bg-white' : 'bg-white/30'}`}
                  style={{ 
                    height: `${Math.max(20, Math.random() * 100)}%`,
                    backgroundColor: i/30 * 100 < progress ? theme.color : undefined
                  }} 
                />
              ))}
           </div>
        </div>
        <div className="flex justify-between text-[10px] font-medium opacity-70">
          <span>{formatTime(audioRef.current?.currentTime || 0)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
};

export const ChatWindow: React.FC<ChatWindowProps> = ({ chat, messages, onSendMessage, onTranslateMessage, onStartCall, isTyping, theme, t, settings }) => {
  const [inputText, setInputText] = useState('');
  const [translatingIds, setTranslatingIds] = useState<Set<string>>(new Set());
  const [showPicker, setShowPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const isCancelledRef = useRef(false);

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }); }, [messages, isTyping]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      isCancelledRef.current = false;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        if (isCancelledRef.current) {
           stream.getTracks().forEach(track => track.stop());
           return;
        }

        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64Audio = reader.result as string;
          if (base64Audio) {
            onSendMessage('', undefined, base64Audio);
          }
        };
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingDuration(0);
      timerRef.current = window.setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    setRecordingDuration(0);
  };

  const cancelRecording = () => {
    isCancelledRef.current = true;
    stopRecording();
  };

  const triggerTranslation = async (msgId: string) => {
    setTranslatingIds(prev => new Set(prev).add(msgId));
    await onTranslateMessage(msgId);
    setTranslatingIds(prev => {
      const next = new Set(prev);
      next.delete(msgId);
      return next;
    });
  };

  const handlePickerSelect = (content: string, type: 'emoji' | 'sticker' | 'gif') => {
    if (type === 'emoji') {
      setInputText(prev => prev + content);
    } else {
      onSendMessage('', content, undefined, undefined, { stickerPack: type === 'sticker' }); 
      setShowPicker(false);
    }
  };

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const renderStatusIcon = (msg: Message) => {
    const status = msg.status || (msg.isRead ? 'read' : 'sent');
    if (status === 'sending') return <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
    if (status === 'read') return <svg style={{ color: theme.color }} className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M0.41,13.41L6,19L7.41,17.58L1.83,12M22.24,5.58L11.66,16.17L7.5,12L6.07,13.41L11.66,19L23.66,7M18,7L16.59,5.58L10.24,11.93L11.66,13.34L18,7Z" /></svg>;
    return <svg className="w-3.5 h-3.5 text-white/60" viewBox="0 0 24 24" fill="currentColor"><path d="M0.41,13.41L6,19L7.41,17.58L1.83,12M22.24,5.58L11.66,16.17L7.5,12L6.07,13.41L11.66,19L23.66,7M18,7L16.59,5.58L10.24,11.93L11.66,13.34L18,7Z" /></svg>;
  };

  return (
    <div className="flex flex-col h-full relative z-10">
      {/* Header */}
      <div className="bg-[#17212b]/70 backdrop-blur-2xl px-6 py-4 flex items-center justify-between border-b border-white/5 shadow-xl">
        <div className="flex items-center gap-4">
          <img src={chat.avatar} className="w-11 h-11 rounded-full object-cover border-2 border-white/10" style={{ borderColor: `${theme.color}4D` }} />
          <div className="flex flex-col">
            <span className="font-black text-white text-base leading-none">{chat.name}</span>
            <span style={{ color: isTyping ? '#4ade80' : theme.color }} className={`text-[10px] font-bold uppercase tracking-widest mt-1 ${isTyping ? 'animate-pulse' : ''}`}>
              {isTyping ? t.typing : t.online}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <button 
            onClick={() => onStartCall('voice')} 
            style={{ color: theme.color }}
            className="p-2.5 rounded-2xl hover:bg-white/5 transition-all active:scale-90"
          >
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-grow overflow-y-auto p-6 space-y-4 custom-scrollbar">
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex items-end gap-3 ${msg.senderId === 'me' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`px-4 py-2 bg-transparent rounded-3xl text-sm max-w-[80%] flex flex-col relative ${msg.senderId === 'me' ? 'items-end' : 'items-start'}`}>
                <div className={`px-4 py-2.5 rounded-[1.5rem] shadow-xl ${msg.senderId === 'me' ? 'bg-[#2b5278] text-white rounded-br-none' : 'bg-[#182533]/90 text-white rounded-bl-none'}`}>
                  {msg.image && (
                    <img 
                      src={msg.image} 
                      className={`rounded-2xl mb-2 ${msg.text ? '' : 'max-w-64'}`} 
                      alt="Content" 
                    />
                  )}
                  {msg.video && <video src={msg.video} controls className="max-w-full rounded-2xl mb-2" />}
                  
                  {msg.audio && (
                    <div className="mb-1">
                      <AudioPlayer src={msg.audio} theme={theme} />
                    </div>
                  )}
                  
                  <div className="relative group min-w-[60px]">
                    {msg.translatedText ? (
                      <div className="space-y-1">
                        <p className="leading-relaxed whitespace-pre-wrap">{msg.translatedText}</p>
                        <p className="text-[10px] opacity-40 italic border-t border-white/5 pt-1">{msg.text}</p>
                      </div>
                    ) : (
                      msg.text && <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    )}

                    {!msg.stickerPack && msg.text && !msg.translatedText && (
                      <button 
                        onClick={() => triggerTranslation(msg.id)}
                        disabled={translatingIds.has(msg.id)}
                        className={`absolute -top-3 -right-3 p-1.5 bg-[#17212b] border border-white/10 rounded-full shadow-lg transition-transform hover:scale-110 z-10`}
                        title="Translate"
                      >
                        {translatingIds.has(msg.id) ? (
                          <div style={{ borderColor: theme.color }} className="w-3 h-3 border-2 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <svg style={{ color: theme.color }} className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" /></svg>
                        )}
                      </button>
                    )}

                    {/* Time & Status */}
                    <div className="flex items-center justify-end gap-1.5 mt-1 -mr-1 opacity-60 text-[10px] leading-none select-none">
                      <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
                      {msg.senderId === 'me' && renderStatusIcon(msg)}
                    </div>
                  </div>

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 pt-2 border-t border-white/5 flex flex-wrap gap-2">
                      {msg.sources.map((s, i) => (
                        <a key={i} href={s.uri} target="_blank" rel="noreferrer" className="text-[10px] bg-white/5 px-2 py-1 rounded hover:bg-white/10">{s.title}</a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showPicker && (
        <div className="absolute bottom-[90px] left-0 right-0 z-50 px-6 max-w-3xl mx-auto">
          <StickerPicker 
            onSelect={handlePickerSelect} 
            theme={theme} 
            t={t}
            onClose={() => setShowPicker(false)}
          />
        </div>
      )}

      {/* Input Area */}
      <div className="p-6 pt-2 bg-transparent relative">
        <div className="max-w-3xl mx-auto flex flex-col gap-2">
          
          <div className="flex items-center gap-3 bg-[#17212b]/80 backdrop-blur-3xl p-2 rounded-[2rem] border border-white/5 relative overflow-hidden transition-all duration-300">
            
            {/* Recording UI Overlay */}
            {isRecording ? (
              <div className="absolute inset-0 z-20 bg-[#17212b] flex items-center justify-between px-4 animate-in fade-in slide-in-from-bottom-2">
                <div className="flex items-center gap-4">
                  <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                  <span className="font-mono font-bold text-white tracking-widest">{formatDuration(recordingDuration)}</span>
                </div>
                
                {/* Visualizer Animation */}
                <div className="flex items-center gap-1 h-8 opacity-50">
                   {[1,2,3,4,5,4,3,2,1,2,3,4].map((h, i) => (
                     <div key={i} className="w-1 bg-white rounded-full animate-pulse" style={{ height: `${h * 4}px`, animationDelay: `${i * 0.1}s` }} />
                   ))}
                </div>

                <button 
                   onClick={cancelRecording}
                   className="text-red-400 text-xs font-black uppercase tracking-widest hover:text-red-300 transition-colors px-4 py-2 hover:bg-red-500/10 rounded-xl"
                >
                  Cancel
                </button>
              </div>
            ) : null}

            {/* Standard Input */}
            <button 
              onClick={() => setShowPicker(!showPicker)}
              className={`p-3 rounded-full transition-all flex-shrink-0 ${showPicker ? 'bg-[#3390ec]/20' : 'hover:bg-white/5'}`}
            >
              <span className="text-xl filter drop-shadow-md">🍌</span>
            </button>

            <textarea
              rows={1} value={inputText} onChange={e => setInputText(e.target.value)}
              placeholder={t.placeholder}
              className="flex-grow bg-transparent border-none focus:ring-0 text-white py-3 px-2 resize-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  onSendMessage(inputText);
                  setInputText('');
                  setShowPicker(false);
                }
              }}
            />
            
            <div className="flex items-center gap-2 pr-1 relative z-30">
              {inputText.trim() ? (
                <button 
                  onClick={() => { onSendMessage(inputText); setInputText(''); setShowPicker(false); }} 
                  style={{ backgroundColor: theme.color }}
                  className="p-3.5 text-white rounded-full shadow-lg hover:brightness-110 active:scale-95 transition-all"
                >
                  <svg className="w-5 h-5 translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              ) : (
                <button 
                  onMouseDown={startRecording}
                  onMouseUp={stopRecording}
                  onMouseLeave={stopRecording} // Safety catch if they drag out
                  onTouchStart={startRecording}
                  onTouchEnd={stopRecording}
                  style={{ backgroundColor: isRecording ? '#ef4444' : theme.color }}
                  className={`p-3.5 text-white rounded-full shadow-lg hover:brightness-110 active:scale-95 transition-all duration-300 ${isRecording ? 'scale-125 shadow-[0_0_20px_rgba(239,68,68,0.4)]' : ''}`}
                >
                  {isRecording ? (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
