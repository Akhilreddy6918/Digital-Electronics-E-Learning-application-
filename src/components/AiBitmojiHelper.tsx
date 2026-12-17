import React, { useState } from 'react';
import { MessageCircle, X, Cpu } from 'lucide-react';
import { useLearning } from '../contexts/LearningContext';
import bitmojiAvatar from '../assets/images/ai_bitmoji_helper_1796715701862.jpg';

interface AiBitmojiHelperProps {
  activeViewLabel: string;
}

const HELPER_PROMPTS_BY_VIEW: Record<string, string> = {
  dashboard: 'Need a study plan or help picking a topic?',
  progress: 'Want me to analyze your weak units?',
  profile: 'Want a personalized study plan for your exam target?',
  handwritten: 'Confused by any derivation in these notes?',
  notes: 'Ask me to simplify any formula or theorem.',
  simulator: 'Need help verifying this logic gate truth table?',
  videos: 'Have a question about a video lecture?',
  quizzes: 'Stuck on a quiz question? Tap to ask.',
  pyq: 'Need a full step-by-step exam answer?',
  books: 'Need chapter recommendations from Mano or Floyd?',
};

export const AiBitmojiHelper: React.FC<AiBitmojiHelperProps> = ({ activeViewLabel }) => {
  const { isAiTutorOpen, openAiTutor } = useLearning();
  const [bubbleDismissed, setBubbleDismissed] = useState<boolean>(false);
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  // Hide floating Bitmoji while the AI Tutor chat drawer is already open
  if (isAiTutorOpen) return null;

  const hintText =
    HELPER_PROMPTS_BY_VIEW[activeViewLabel.toLowerCase()] ||
    'Have a doubt? Tap my Bitmoji to ask!';

  const handleOpenChatbot = () => {
    openAiTutor({
      activeView: activeViewLabel,
      unitTitle: 'Digital Electronics',
    });
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-end gap-2.5 max-w-[calc(100vw-2rem)]">
      {/* Friendly Contextual Prompt Bubble (Desktop / Tablet) */}
      {!bubbleDismissed && (
        <div className="hidden sm:flex items-center gap-2 bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 shadow-lg max-w-[230px]">
          <button
            type="button"
            onClick={handleOpenChatbot}
            className="text-left cursor-pointer group"
          >
            <span className="text-[11px] font-bold text-blue-700 block">
              AI Study Helper
            </span>
            <span className="text-xs text-slate-700 group-hover:text-slate-900 leading-snug block">
              {hintText}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setBubbleDismissed(true)}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg shrink-0 cursor-pointer"
            aria-label="Hide helper message"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Interactive Bitmoji Avatar Trigger Button */}
      <button
        type="button"
        onClick={handleOpenChatbot}
        className="group relative flex items-center gap-2 rounded-full bg-white dark:bg-slate-900 p-1 border-2 border-blue-600 shadow-lg hover:scale-105 active:scale-95 transition-transform duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        title="Tap AI Helper Bitmoji to clarify your doubts"
        aria-label="Open AI Tutor Chatbot via Bitmoji Helper"
      >
        <div className="w-13 h-13 sm:w-15 sm:h-15 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
          {!imgFailed ? (
            <img
              src={bitmojiAvatar}
              alt="AI Learning Helper Bitmoji"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-blue-600 text-white flex flex-col items-center justify-center">
              <Cpu className="w-5 h-5" />
              <span className="text-[10px] font-bold mt-0.5">AI</span>
            </div>
          )}
        </div>

        {/* Small Speech Tag Overlay */}
        <span className="absolute -top-1.5 -left-1.5 w-6 h-6 rounded-full bg-blue-600 text-white border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-xs">
          <MessageCircle className="w-3.5 h-3.5" />
        </span>
      </button>
    </div>
  );
};
