
import React, { useState, useRef } from 'react';
import { User } from '../types.ts';
import { LocalDB } from '../services/database.ts';

interface AuthProps {
  t: any;
  onAuth: (user: User, rememberMe: boolean) => void;
}

export const Auth: React.FC<AuthProps> = ({ t, onAuth }): React.ReactElement => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const trimmedUsername = username.trim();
    if (!trimmedUsername) {
      setError(t.fillFields || "Please enter username");
      return;
    }
    if (!password) {
      setError(t.fillFields || "Please enter password");
      return;
    }

    setIsLoading(true);

    // Небольшая задержка для визуального подтверждения действия
    setTimeout(() => {
      try {
        if (isLogin) {
          const user = LocalDB.verifyUser(trimmedUsername, password);
          if (user) {
            console.log('Login successful:', user.name);
            onAuth(user, rememberMe);
          } else {
            setError(t.invalidAuth || "Invalid username or password");
          }
        } else {
          if (LocalDB.userExists(trimmedUsername)) {
            setError(t.userExists || "User already exists");
          } else {
            const newUser: User = {
              id: Math.random().toString(36).substr(2, 9),
              name: trimmedUsername,
              status: 'online',
              avatar: avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(trimmedUsername)}`
            };
            const success = LocalDB.saveUser(trimmedUsername, { password, user: newUser });
            if (success) {
              onAuth(newUser, rememberMe);
            } else {
              setError("Failed to register user. Try again.");
            }
          }
        }
      } catch (err) {
        console.error('Auth handler error:', err);
        setError("System Auth Error");
      } finally {
        setIsLoading(false);
      }
    }, 200);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0e1621] p-4 font-sans">
      <div className="w-full max-w-md bg-[#17212b] rounded-[2.5rem] p-10 shadow-2xl border border-white/5 animate-in fade-in zoom-in-95 duration-500">
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 bg-yellow-400 rounded-3xl flex items-center justify-center text-4xl shadow-lg mb-6 animate-pulse">
            🍌
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Bananagram</h1>
          <p className="text-gray-400 text-sm mt-2 font-medium">{isLogin ? t.login : t.register}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div className="flex flex-col items-center mb-6">
              <div 
                className="w-24 h-24 rounded-full bg-[#0e1621] border-2 border-[#3390ec] flex items-center justify-center overflow-hidden cursor-pointer group relative shadow-inner"
                onClick={() => fileInputRef.current?.click()}
              >
                {avatar ? (
                  <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <svg className="w-10 h-10 text-gray-600 group-hover:text-[#3390ec] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-[10px] text-white font-black uppercase tracking-tighter">{t.uploadPhoto}</span>
                </div>
              </div>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[11px] font-black text-[#3390ec] uppercase tracking-widest ml-1">{t.username}</label>
            <input 
              type="text" 
              autoFocus
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              className="w-full bg-[#0e1621] border-none rounded-2xl py-4 px-5 text-white focus:ring-2 focus:ring-[#3390ec] focus:outline-none transition-all placeholder-gray-700"
              placeholder="banana_king"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-black text-[#3390ec] uppercase tracking-widest ml-1">{t.password}</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              className="w-full bg-[#0e1621] border-none rounded-2xl py-4 px-5 text-white focus:ring-2 focus:ring-[#3390ec] focus:outline-none transition-all"
              placeholder="••••••••"
            />
          </div>

          <div className="flex items-center gap-3 py-2 ml-1">
            <input 
              type="checkbox" 
              id="remember"
              checked={rememberMe} 
              onChange={e => setRememberMe(e.target.checked)}
              className="w-5 h-5 rounded-lg bg-[#0e1621] border-none text-[#3390ec] focus:ring-0 cursor-pointer"
            />
            <label htmlFor="remember" className="text-sm text-gray-400 cursor-pointer select-none font-medium">{t.rememberMe}</label>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 animate-in shake duration-300">
              <p className="text-red-400 text-xs font-bold text-center">{error}</p>
            </div>
          )}

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-[#3390ec] text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-[#2b80d0] transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed mt-4 h-14"
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            ) : (isLogin ? t.login : t.register)}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button 
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }} 
            className="text-[#3390ec] text-sm font-black uppercase tracking-tighter hover:underline transition-all"
          >
            {isLogin ? t.noAccount : t.hasAccount}
          </button>
        </div>
      </div>
    </div>
  );
};
