
import React from 'react';

interface BoyAvatarProps {
  size?: string;
  isThinking?: boolean;
  isSpeaking?: boolean;
}

const BoyAvatar: React.FC<BoyAvatarProps> = ({ size = "w-12 h-12", isThinking = false, isSpeaking = false }) => {
  return (
    <div className={`${size} relative transition-all duration-500 ${isSpeaking ? 'animate-flow-active' : 'animate-float'}`}>
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_8px_rgba(59,130,246,0.4)]">
        {/* Hair */}
        <path d="M25 45 Q25 15 50 15 Q75 15 75 45 L75 35 Q50 25 25 35 Z" fill="#2D1B0F" />
        
        {/* Face */}
        <circle cx="50" cy="55" r="30" fill="#FFDBAC" />
        
        {/* Eyes */}
        <circle cx="40" cy="50" r="3" fill="#333" />
        <circle cx="60" cy="50" r="3" fill="#333" />

        {/* Mouth */}
        {isSpeaking ? (
          <ellipse cx="50" cy="70" rx="6" ry="3" fill="#222">
            <animate attributeName="ry" values="1;5;1" dur="0.2s" repeatCount="indefinite" />
          </ellipse>
        ) : (
          <path d="M42 70 Q50 75 58 70" fill="none" stroke="#222" strokeWidth="2" strokeLinecap="round" />
        )}
        
        {/* Cap (optional but cool) */}
        <path d="M30 30 L70 30 L80 40 L20 40 Z" fill="#3B1300" opacity="0.2" />
      </svg>
      {isThinking && (
        <div className="absolute -top-1 -right-1 flex gap-1">
          <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce"></div>
          <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce delay-75"></div>
        </div>
      )}
    </div>
  );
};

export default BoyAvatar;
