
import React from 'react';

interface GirlAvatarProps {
  size?: string;
  isThinking?: boolean;
  isSpeaking?: boolean;
}

const GirlAvatar: React.FC<GirlAvatarProps> = ({ size = "w-12 h-12", isThinking = false, isSpeaking = false }) => {
  return (
    <div className={`${size} relative transition-all duration-500 ${isSpeaking ? 'animate-flow-active' : 'animate-float'}`}>
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_8px_rgba(244,114,182,0.4)]">
        {/* Hair */}
        <path d="M20 50 Q20 20 50 20 Q80 20 80 50 L85 80 Q50 70 15 80 Z" fill="#3D2B1F" />
        
        {/* Face */}
        <circle cx="50" cy="55" r="30" fill="#FFDBAC" />
        
        {/* Eyes */}
        <circle cx="40" cy="50" r="3" fill="#333" />
        <circle cx="60" cy="50" r="3" fill="#333" />
        
        {/* Blush */}
        <circle cx="35" cy="60" r="4" fill="#F472B6" opacity="0.3" />
        <circle cx="65" cy="60" r="4" fill="#F472B6" opacity="0.3" />

        {/* Mouth */}
        {isSpeaking ? (
          <ellipse cx="50" cy="68" rx="5" ry="3" fill="#E11D48">
            <animate attributeName="ry" values="1;4;1" dur="0.2s" repeatCount="indefinite" />
          </ellipse>
        ) : (
          <path d="M45 68 Q50 72 55 68" fill="none" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" />
        )}
      </svg>
      {isThinking && (
        <div className="absolute -top-1 -right-1 flex gap-1">
          <div className="w-1 h-1 bg-pink-400 rounded-full animate-bounce"></div>
          <div className="w-1 h-1 bg-pink-400 rounded-full animate-bounce delay-75"></div>
        </div>
      )}
    </div>
  );
};

export default GirlAvatar;
