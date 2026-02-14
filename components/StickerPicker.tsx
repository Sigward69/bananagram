
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Sticker, ThemeConfig } from '../types.ts';
import { LocalDB } from '../services/database.ts';

interface StickerPickerProps {
  onSelect: (content: string, type: 'emoji' | 'sticker' | 'gif') => void;
  theme: ThemeConfig;
  t: any;
  onClose: () => void;
}

const COMMON_EMOJIS = [
  "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "🥲", "☺️", "😊", "😇", "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗", 
  "😙", "😚", "😋", "😛", "😝", "😜", "🤪", "🤨", "🧐", "🤓", "😎", "🥸", "🤩", "🥳", "😏", "😒", "😞", "😔", "ww", "💩",
  "👻", "💀", "☠️", "👽", "👾", "🤖", "🎃", "😺", "😸", "😹", "😻", "😼", "😽", "🙀", "😿", "😾", "🤲", "👐", "🙌", "👏",
  "👍", "👎", "👊", "✊", "cF", "🤛", "🤜", "🤞", "✌️", "🤟", "🤘", "👌", "🤌", "🤏", "👈", "👉", "👆", "👇", "☝️", "✋",
  "🤚", "🖐", "🖖", "👋", "🤙", "💪", "🦾", "🖕", "✍️", "🙏", "🦶", "🦵", "🦿", "💄", "💋", "👄", "🦷", "👅", "👂", "🦻",
  "🍌", "🍎", "🍏", "🍊", "🍋", "🍒", "🍇", "🍉", "🍓", "🍑", "🍈", "🍐", "🍍", "🥥", "🥝", "🍅", "🍆", "🥑", "🥦", "🥬"
];

export const StickerPicker: React.FC<StickerPickerProps> = ({ onSelect, theme, t, onClose }) => {
  const [activeTab, setActiveTab] = useState<'emoji' | 'sticker' | 'gif'>('emoji');
  const [items, setItems] = useState<Sticker[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = () => {
    setItems(LocalDB.getStickers());
  };

  const filteredItems = useMemo(() => {
    if (activeTab === 'sticker') {
      return items.filter(s => s.category !== 'GIF');
    } else if (activeTab === 'gif') {
      return items.filter(s => s.category === 'GIF');
    }
    return [];
  }, [items, activeTab]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const category = activeTab === 'gif' ? 'GIF' : 'Custom';
        LocalDB.saveSticker(reader.result as string, category);
        loadItems();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDelete = (id: string) => {
    LocalDB.deleteSticker(id);
    loadItems();
  };

  return (
    <div className="flex flex-col h-80 bg-[#17212b]/95 backdrop-blur-xl border-t border-white/5 shadow-2xl animate-in slide-in-from-bottom-2 duration-200">
      
      {/* Tabs */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-[#0e1621]/50">
        <div className="flex gap-4">
          <button 
            onClick={() => setActiveTab('emoji')}
            className={`pb-2 text-xs font-bold uppercase tracking-widest border-b-2 transition-all ${activeTab === 'emoji' ? 'text-[#3390ec] border-[#3390ec]' : 'text-white/40 border-transparent hover:text-white/70'}`}
          >
            Emoji
          </button>
          <button 
            onClick={() => setActiveTab('sticker')}
            className={`pb-2 text-xs font-bold uppercase tracking-widest border-b-2 transition-all ${activeTab === 'sticker' ? 'text-[#3390ec] border-[#3390ec]' : 'text-white/40 border-transparent hover:text-white/70'}`}
          >
            Stickers
          </button>
          <button 
            onClick={() => setActiveTab('gif')}
            className={`pb-2 text-xs font-bold uppercase tracking-widest border-b-2 transition-all ${activeTab === 'gif' ? 'text-[#3390ec] border-[#3390ec]' : 'text-white/40 border-transparent hover:text-white/70'}`}
          >
            GIFs
          </button>
        </div>
        
        {activeTab !== 'emoji' && (
          <div className="flex items-center gap-2">
             <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept={activeTab === 'gif' ? "image/gif" : "image/png,image/jpeg,image/webp"} 
              onChange={handleUpload} 
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1 text-[10px] font-bold uppercase text-[#3390ec] bg-[#3390ec]/10 px-3 py-1.5 rounded-full hover:bg-[#3390ec]/20 transition-colors"
            >
              <span>+ Upload</span>
            </button>
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="flex-grow overflow-y-auto p-4 custom-scrollbar">
        
        {activeTab === 'emoji' && (
          <div className="grid grid-cols-8 sm:grid-cols-10 gap-2">
            {COMMON_EMOJIS.map((emoji, idx) => (
              <button 
                key={idx} 
                onClick={() => onSelect(emoji, 'emoji')}
                className="text-2xl p-2 hover:bg-white/5 rounded-lg transition-colors"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        {(activeTab === 'sticker' || activeTab === 'gif') && (
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
             {filteredItems.length === 0 ? (
               <div className="col-span-full flex flex-col items-center justify-center py-10 opacity-30">
                 <span className="text-4xl mb-2">📂</span>
                 <p className="text-xs font-bold uppercase">No items found</p>
                 <p className="text-[10px]">Upload your own!</p>
               </div>
             ) : (
               filteredItems.map((item) => (
                <div key={item.id} className="relative group aspect-square">
                  <img 
                    src={item.url} 
                    className="w-full h-full object-contain cursor-pointer hover:scale-110 transition-transform duration-200"
                    onClick={() => onSelect(item.url, activeTab)} 
                  />
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }}
                    className="absolute top-0 right-0 p-1 bg-red-500/80 rounded-bl-lg text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
               ))
             )}
          </div>
        )}

      </div>
    </div>
  );
};
