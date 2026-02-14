
import React, { useState, useRef, useEffect } from 'react';

interface StickerEditorProps {
  imageUrl: string;
  onSave: (editedUrl: string) => void;
  onCancel: () => void;
  t: any;
}

export const StickerEditor: React.FC<StickerEditorProps> = ({ imageUrl, onSave, onCancel, t }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [grayscale, setGrayscale] = useState(0);
  const [sepia, setSepia] = useState(0);
  const [invert, setInvert] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const imageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageUrl;
    img.onload = () => {
      imageRef.current = img;
      render();
    };
  }, [imageUrl]);

  const render = () => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Reset canvas to clear state
    canvas.width = 400;
    canvas.height = 400;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Apply filters
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) grayscale(${grayscale}%) sepia(${sepia}%) invert(${invert}%)`;

    ctx.save();
    ctx.translate(canvas.width / 2 + offsetX, canvas.height / 2 + offsetY);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(zoom, zoom);

    // Draw image centered
    const aspect = img.width / img.height;
    let dw, dh;
    if (aspect > 1) {
      dw = 300;
      dh = 300 / aspect;
    } else {
      dh = 300;
      dw = 300 * aspect;
    }
    
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  };

  useEffect(() => {
    render();
  }, [brightness, contrast, saturate, grayscale, sepia, invert, rotation, zoom, offsetX, offsetY]);

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      onSave(canvas.toDataURL('image/png'));
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - offsetX, y: e.clientY - offsetY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setOffsetX(e.clientX - dragStart.x);
    setOffsetY(e.clientY - dragStart.y);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4">
      <div className="bg-[#17212b] rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
        {/* Preview Area */}
        <div className="flex-grow bg-[#0e1621] p-8 flex flex-col items-center justify-center relative select-none cursor-move overflow-hidden">
          <canvas 
            ref={canvasRef} 
            className="rounded-lg shadow-xl max-w-full"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          />
          <p className="text-[10px] text-gray-500 mt-4 uppercase font-bold tracking-widest">{t.language === 'ru' ? 'Тяни для перемещения / Скролл для зума' : 'Drag to reposition / scroll to zoom'}</p>
        </div>

        {/* Controls Area */}
        <div className="w-full md:w-80 bg-[#17212b] border-l border-white/5 p-6 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">{t.editSticker}</h3>
            <button onClick={onCancel} className="text-gray-400 hover:text-white">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-gray-400 uppercase">
                <span>{t.brightness}</span>
                <span>{brightness}%</span>
              </div>
              <input type="range" min="0" max="200" value={brightness} onChange={e => setBrightness(Number(e.target.value))} className="w-full h-1 bg-[#0e1621] rounded-lg appearance-none cursor-pointer accent-[#3390ec]" />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-gray-400 uppercase">
                <span>{t.contrast}</span>
                <span>{contrast}%</span>
              </div>
              <input type="range" min="0" max="200" value={contrast} onChange={e => setContrast(Number(e.target.value))} className="w-full h-1 bg-[#0e1621] rounded-lg appearance-none cursor-pointer accent-[#3390ec]" />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-gray-400 uppercase">
                <span>{t.zoom}</span>
                <span>{Math.round(zoom * 100)}%</span>
              </div>
              <input type="range" min="0.1" max="3" step="0.1" value={zoom} onChange={e => setZoom(Number(e.target.value))} className="w-full h-1 bg-[#0e1621] rounded-lg appearance-none cursor-pointer accent-[#3390ec]" />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-gray-400 uppercase">
                <span>{t.rotate}</span>
                <span>{rotation}°</span>
              </div>
              <input type="range" min="0" max="360" value={rotation} onChange={e => setRotation(Number(e.target.value))} className="w-full h-1 bg-[#0e1621] rounded-lg appearance-none cursor-pointer accent-[#3390ec]" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setGrayscale(p => p === 100 ? 0 : 100)} className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors ${grayscale === 100 ? 'bg-[#3390ec] text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>{t.grayscale}</button>
            <button onClick={() => setSepia(p => p === 100 ? 0 : 100)} className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors ${sepia === 100 ? 'bg-[#3390ec] text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>{t.sepia}</button>
            <button onClick={() => setInvert(p => p === 100 ? 0 : 100)} className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors ${invert === 100 ? 'bg-[#3390ec] text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>{t.invert}</button>
            <button 
              onClick={() => {
                setBrightness(100); setContrast(100); setSaturate(100); setGrayscale(0); setSepia(0); setInvert(0); setRotation(0); setZoom(1); setOffsetX(0); setOffsetY(0);
              }} 
              className="py-2 px-3 rounded-lg text-xs font-bold bg-white/5 text-gray-400 hover:bg-white/10"
            >
              {t.reset}
            </button>
          </div>

          <div className="mt-auto flex gap-2">
            <button onClick={onCancel} className="flex-grow py-3 rounded-xl font-bold bg-white/5 hover:bg-white/10 transition-colors">{t.cancel}</button>
            <button onClick={handleSave} className="flex-grow py-3 rounded-xl font-bold bg-[#3390ec] hover:bg-[#2b80d0] transition-colors shadow-lg">{t.save}</button>
          </div>
        </div>
      </div>
    </div>
  );
};
