
import React, { useState, useEffect, useRef } from 'react';
import { Chat, CallType, CallStatus, User } from '../types.ts';

interface CallOverlayProps {
  chat: Chat;
  waitingChat?: Chat;
  onHoldChat?: Chat;
  currentUser: User;
  type: CallType;
  initialParticipants?: number;
  t: any;
  onEndCall: () => void;
  onAcceptWaiting: (endCurrent: boolean) => void;
  onDeclineWaiting: () => void;
  onSwitchCalls: () => void;
  onSimulateCall?: () => void;
}

const MAX_PARTICIPANTS = 8;
const PERFORMANCE_THRESHOLD = 6;

export const CallOverlay: React.FC<CallOverlayProps> = ({ 
  chat, waitingChat, onHoldChat, currentUser, type, initialParticipants = 1, t, 
  onEndCall, onAcceptWaiting, onDeclineWaiting, onSwitchCalls, onSimulateCall 
}) => {
  const [status, setStatus] = useState<CallStatus>('dialing');
  const [timer, setTimer] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(type === 'video');
  const [participants, setParticipants] = useState(initialParticipants);
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setStatus('connected'), 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    let interval: number;
    if (status === 'connected') {
      interval = window.setInterval(() => setTimer(t => t + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [status]);

  useEffect(() => {
    if (isCameraOn && status === 'connected') {
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
          streamRef.current = stream;
          if (localVideoRef.current) localVideoRef.current.srcObject = stream;
        })
        .catch(() => setIsCameraOn(false));
    } else {
      streamRef.current?.getTracks().forEach(t => t.stop());
    }
    return () => streamRef.current?.getTracks().forEach(t => t.stop());
  }, [isCameraOn, status]);

  const addParticipant = () => {
    if (participants < MAX_PARTICIPANTS) {
      setParticipants(p => p + 1);
    }
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#0a0f14] flex flex-col items-center justify-between p-6 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-gradient-to-b from-[#17212b]/40 to-transparent pointer-events-none"></div>
      
      {/* Header Info */}
      <div className="w-full max-w-6xl flex justify-between items-start z-30">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 bg-black/40 backdrop-blur-xl px-4 py-2 rounded-2xl border border-white/5 shadow-xl">
            <div className={`w-2.5 h-2.5 rounded-full ${status === 'dialing' ? 'bg-yellow-400 animate-pulse' : 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]'}`} />
            <span className="text-xs font-black text-white/80 uppercase tracking-widest">
              {onHoldChat ? t.activeCall : (status === 'dialing' ? 'Dialing...' : 'Secure Protocol')}
            </span>
          </div>
          
          <div className="flex flex-col gap-1">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all duration-500 ${participants >= MAX_PARTICIPANTS ? 'bg-red-500/20 border-red-500/30' : 'bg-white/5 border-white/5'}`}>
              <span className="text-[10px] font-bold text-white/60 uppercase">Participants</span>
              <span className={`text-xs font-black ${participants >= PERFORMANCE_THRESHOLD ? 'text-yellow-400' : 'text-white'}`}>
                {participants} / {MAX_PARTICIPANTS}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-[#3390ec] px-8 py-3 rounded-full shadow-2xl shadow-[#3390ec]/30 flex items-center gap-3 border border-white/10">
           <span className="text-white font-mono font-black text-2xl tracking-tighter">
             {status === 'connected' ? formatTime(timer) : '00:00'}
           </span>
        </div>
        
        <div className="flex gap-2">
          {onSimulateCall && (
            <button 
              onClick={onSimulateCall}
              className="bg-yellow-500/10 hover:bg-yellow-500/20 p-3 rounded-2xl border border-yellow-500/20 text-yellow-500 text-[10px] font-black uppercase tracking-widest transition-all"
            >
              Simulate Waiting
            </button>
          )}
          <button 
            onClick={addParticipant}
            disabled={participants >= MAX_PARTICIPANTS}
            className="bg-white/5 hover:bg-white/10 p-3 rounded-2xl border border-white/5 text-white/80 transition-all disabled:opacity-30 active:scale-95"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="flex-grow w-full max-w-6xl mt-6 relative rounded-[3rem] bg-[#0e1621] border border-white/5 shadow-2xl overflow-hidden group">
        
        {/* Held Call Indicator */}
        {onHoldChat && (
          <div className="absolute top-8 left-8 z-30 animate-in slide-in-from-left duration-500">
            <button 
              onClick={onSwitchCalls}
              className="flex items-center gap-4 bg-white/10 backdrop-blur-3xl p-3 pr-6 rounded-[2rem] border border-white/10 hover:bg-white/20 transition-all group/hold shadow-2xl"
            >
              <div className="relative">
                <img src={onHoldChat.avatar} className="w-12 h-12 rounded-full border border-white/20 blur-[1px] group-hover/hold:blur-0 transition-all" />
                <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center">
                   <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                </div>
              </div>
              <div className="text-left">
                <p className="text-white/60 text-[10px] font-black uppercase tracking-widest">{t.onHold}</p>
                <p className="text-white font-black text-sm">{onHoldChat.name}</p>
              </div>
            </button>
          </div>
        )}

        <div className="absolute inset-0 flex items-center justify-center bg-[#17212b]">
          <div className="absolute inset-0 opacity-30 blur-[150px]" style={{ background: 'radial-gradient(circle, #3390ec, transparent)' }} />
          <img src={chat.avatar} className="w-48 h-48 md:w-64 md:h-64 rounded-full border-8 border-white/5 shadow-2xl group-hover:scale-105 transition-transform duration-1000" />
          
          <div className="absolute bottom-10 left-10 flex items-center gap-4 bg-black/60 backdrop-blur-2xl p-3 rounded-3xl border border-white/10">
            <img src={chat.avatar} className="w-12 h-12 rounded-full border border-white/20" />
            <div>
              <h3 className="text-white font-black text-sm">{chat.name}</h3>
              <p className="text-[#3390ec] text-[10px] font-bold uppercase tracking-widest mt-0.5">Primary Speaker</p>
            </div>
          </div>
        </div>

        {/* PIP Local Video */}
        <div className="absolute top-8 right-8 w-44 h-28 md:w-60 md:h-40 rounded-[2rem] bg-[#0a0f14] border border-white/10 shadow-2xl overflow-hidden z-20 hover:scale-105 transition-all cursor-pointer">
          {isCameraOn ? (
            <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1c2a38] to-[#0a0f14]">
              <img src={currentUser.avatar} className="w-14 h-14 rounded-full border-2 border-white/10" />
            </div>
          )}
        </div>

        {/* Call Waiting Notification Overlay */}
        {waitingChat && (
          <div className="absolute inset-0 z-[60] bg-black/60 backdrop-blur-md flex items-center justify-center p-6 animate-in zoom-in-95 duration-300">
            <div className="bg-[#17212b] w-full max-w-sm rounded-[3rem] p-8 shadow-2xl border border-white/10 flex flex-col items-center text-center">
              <div className="relative mb-6">
                <img src={waitingChat.avatar} className="w-24 h-24 rounded-full border-4 border-[#3390ec] shadow-xl animate-pulse" />
                <div className="absolute -bottom-2 -right-2 bg-[#3390ec] p-2 rounded-full border-2 border-[#17212b]">
                   <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                </div>
              </div>
              
              <h4 className="text-white font-black text-xl mb-1">{waitingChat.name}</h4>
              <p className="text-[#3390ec] text-xs font-black uppercase tracking-widest mb-8">{t.incomingCall}</p>
              
              <div className="w-full space-y-3">
                <button 
                  onClick={() => onAcceptWaiting(false)}
                  className="w-full bg-[#3390ec] text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-[0.15em] hover:bg-[#2b80d0] transition-all shadow-lg active:scale-95"
                >
                  {t.holdAndAccept}
                </button>
                <button 
                  onClick={() => onAcceptWaiting(true)}
                  className="w-full bg-white/5 text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-[0.15em] border border-white/10 hover:bg-white/10 transition-all active:scale-95"
                >
                  {t.acceptAndEnd}
                </button>
                <button 
                  onClick={onDeclineWaiting}
                  className="w-full text-red-500 py-4 rounded-2xl font-black uppercase text-[10px] tracking-[0.15em] hover:bg-red-500/10 transition-all active:scale-95"
                >
                  {t.decline}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="mb-6 flex items-center gap-4 md:gap-8 bg-[#17212b]/80 backdrop-blur-3xl shadow-2xl px-10 py-5 rounded-[2.5rem] border border-white/5">
        <button onClick={() => setIsMuted(!isMuted)} className={`p-5 rounded-full transition-all ${isMuted ? 'bg-red-500/20 text-red-500 border border-red-500/20' : 'bg-white/5 text-white hover:bg-white/10'}`}>
          {isMuted ? (
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
          ) : (
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
          )}
        </button>

        <button onClick={() => setIsCameraOn(!isCameraOn)} className={`p-5 rounded-full transition-all ${!isCameraOn ? 'bg-red-500/20 text-red-500 border border-red-500/20' : 'bg-white/5 text-white hover:bg-white/10'}`}>
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
        </button>

        <button onClick={onEndCall} className="p-7 rounded-full bg-red-500 text-white shadow-[0_0_40px_rgba(239,68,68,0.4)] hover:bg-red-600 transition-all active:scale-95 border-4 border-white/10">
          <svg className="w-9 h-9 rotate-[135deg]" fill="currentColor" viewBox="0 0 24 24"><path d="M21 15.46l-5.27-.61-2.52 2.52c-2.83-1.44-5.15-3.75-6.59-6.59l2.53-2.53L8.54 3H3.03C2.45 13.15 10.85 21.56 21 20.97v-5.51z" /></svg>
        </button>
      </div>
    </div>
  );
};
