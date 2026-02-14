
import React, { useEffect, useState } from 'react';
import { NotificationData } from '../types.ts';

interface NotificationToastProps {
  notification: NotificationData;
  onClose: () => void;
  onClick: (chatId: string) => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({ notification, onClose, onClick }) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(onClose, 300);
  };

  return (
    <div 
      className={`fixed top-12 right-6 z-[200] w-80 bg-[#17212b]/90 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl p-4 cursor-pointer flex items-center gap-4 transition-all duration-300 transform ${isExiting ? 'translate-x-full opacity-0' : 'translate-x-0 opacity-100 animate-in slide-in-from-right-8'}`}
      onClick={() => onClick(notification.chatId)}
    >
      <img src={notification.avatar} className="w-12 h-12 rounded-full border border-white/10 flex-shrink-0" alt="Avatar" />
      <div className="flex-grow min-w-0">
        <h4 className="text-sm font-black text-white truncate">{notification.title}</h4>
        <p className="text-xs text-white/60 truncate leading-relaxed">{notification.body}</p>
      </div>
      <button 
        onClick={(e) => { e.stopPropagation(); handleClose(); }}
        className="p-1 hover:bg-white/5 rounded-full text-white/40 hover:text-white transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};
