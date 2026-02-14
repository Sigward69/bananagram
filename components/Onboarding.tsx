
import React, { useState } from 'react';

interface OnboardingStep {
  title: string;
  description: string;
  icon: string;
  color: string;
}

interface OnboardingProps {
  onComplete: () => void;
  t: any;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete, t }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps: OnboardingStep[] = [
    {
      title: t.language === 'ru' ? "Добро пожаловать в Bananagram!" : "Welcome to Bananagram!",
      description: t.language === 'ru' ? "Твой новый любимый мессенджер с банановым привкусом и мощным ИИ." : "Your new favorite messenger with a banana twist and powerful AI integration.",
      icon: "🍌",
      color: "bg-yellow-400"
    },
    {
      title: t.language === 'ru' ? "Общайся без границ" : "Chat without Limits",
      description: t.language === 'ru' ? "Отправляй сообщения, стикеры и гифки. Всё, что ты любишь, стало ещё удобнее." : "Send messages, stickers, and GIFs. Everything you love is now even more convenient.",
      icon: "💬",
      color: "bg-blue-500"
    },
    {
      title: t.language === 'ru' ? "Помощь ИИ (Banana Bot)" : "AI Power (Banana Bot)",
      description: t.language === 'ru' ? "Напиши боту, чтобы сгенерировать уникальный арт или просто поболтать." : "Ask our bot to generate unique banana art or just have a clever conversation.",
      icon: "🤖",
      color: "bg-purple-500"
    },
    {
      title: t.language === 'ru' ? "Звонки и Демонстрация" : "Calls & Screen Sharing",
      description: t.language === 'ru' ? "Видеозвонки высокого качества и возможность делиться экраном в один клик." : "High-quality video calls and the ability to share your screen with a single click.",
      icon: "🎥",
      color: "bg-green-500"
    },
    {
      title: t.language === 'ru' ? "Твой Стиль" : "Your Own Style",
      description: t.language === 'ru' ? "Настраивай темы, шрифты и уведомления так, как нравится именно тебе." : "Customize themes, fonts, and notifications exactly the way you like them.",
      icon: "🎨",
      color: "bg-pink-500"
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const step = steps[currentStep];

  return (
    <div className="fixed inset-0 z-[110] bg-[#0e1621]/90 backdrop-blur-lg flex items-center justify-center p-4">
      <div className="bg-[#17212b] w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/10 animate-in zoom-in-95 duration-500">
        
        {/* Progress Bar */}
        <div className="flex h-1.5 w-full bg-white/5">
          {steps.map((_, i) => (
            <div 
              key={i} 
              className={`flex-grow transition-all duration-500 ${i <= currentStep ? 'bg-[#3390ec]' : 'bg-transparent'}`} 
            />
          ))}
        </div>

        <div className="p-8 md:p-12 flex flex-col items-center text-center">
          {/* Animated Icon Container */}
          <div className={`w-24 h-24 ${step.color} rounded-3xl flex items-center justify-center text-5xl shadow-2xl mb-8 animate-bounce`}>
            {step.icon}
          </div>

          <h2 className="text-2xl font-black text-white mb-4 tracking-tight">
            {step.title}
          </h2>
          
          <p className="text-gray-400 text-sm leading-relaxed mb-10 h-12">
            {step.description}
          </p>

          <div className="flex flex-col w-full gap-3">
            <button 
              onClick={handleNext}
              className="w-full bg-[#3390ec] text-white py-4 rounded-2xl font-bold hover:bg-[#2b80d0] transition-all shadow-lg active:scale-95"
            >
              {currentStep === steps.length - 1 ? (t.language === 'ru' ? "Поехали!" : "Let's Go!") : (t.language === 'ru' ? "Далее" : "Next")}
            </button>
            
            {currentStep < steps.length - 1 && (
              <button 
                onClick={onComplete}
                className="w-full text-gray-500 text-sm font-bold py-2 hover:text-white transition-colors"
              >
                {t.language === 'ru' ? "Пропустить" : "Skip"}
              </button>
            )}
          </div>

          {/* Dots Indicator */}
          <div className="flex gap-2 mt-8">
            {steps.map((_, i) => (
              <div 
                key={i} 
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${i === currentStep ? 'bg-[#3390ec] w-4' : 'bg-white/10'}`} 
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
