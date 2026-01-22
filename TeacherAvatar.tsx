
import React from 'react';

interface TeacherAvatarProps {
  size?: string;
  isThinking?: boolean;
  isSpeaking?: boolean;
}

const TeacherAvatar: React.FC<TeacherAvatarProps> = ({ size = "w-12 h-12", isThinking = false, isSpeaking = false }) => {
  return (
    <div className={`${size} relative transition-all duration-500 ${isSpeaking ? 'animate-flow-active' : 'animate-float'}`}>
      <svg viewBox="0 0 100 100" className={`w-full h-full drop-shadow-[0_0_12px_rgba(255,105,180,${isSpeaking ? '1' : '0.4'})]`}>
        {/* Hair Back */}
        <circle cx="50" cy="45" r="35" fill="#4A2F24" />
        
        {/* Face */}
        <path d="M50 85 C30 85 25 70 25 50 C25 30 35 20 50 20 C65 20 75 30 75 50 C75 70 70 85 50 85 Z" fill="#FFDBAC" />
        
        {/* Eyes */}
        <ellipse cx="40" cy="45" rx="4" ry="6" fill="white" />
        <ellipse cx="60" cy="45" rx="4" ry="6" fill="white" />
        <circle cx="40" cy="45" r="2" fill="#333">
          {isSpeaking && <animate attributeName="cy" values="44;46;44" dur="0.2s" repeatCount="indefinite" />}
        </circle>
        <circle cx="60" cy="45" r="2" fill="#333">
          {isSpeaking && <animate attributeName="cy" values="44;46;44" dur="0.2s" repeatCount="indefinite" />}
        </circle>
        
        {/* Glasses */}
        <path d="M30 45 Q35 40 40 45 Q45 40 50 45 Q55 40 60 45 Q65 40 70 45" fill="none" stroke="#222" strokeWidth="1" />
        <circle cx="40" cy="45" r="7" fill="none" stroke="#222" strokeWidth="1.5" opacity="0.6" />
        <circle cx="60" cy="45" r="7" fill="none" stroke="#222" strokeWidth="1.5" opacity="0.6" />

        {/* Mouth */}
        {isSpeaking ? (
          <ellipse cx="50" cy="65" rx="6" ry="3" fill="#E2725B">
            <animate attributeName="ry" values="1;5;1" dur="0.2s" repeatCount="indefinite" />
          </ellipse>
        ) : (
          <path d="M43 65 Q50 68 57 65" fill="none" stroke="#E2725B" strokeWidth="2" strokeLinecap="round" />
        )}
        
        {/* Hair Front / Bangs */}
        <path d="M25 50 Q25 30 50 20 Q75 30 75 50 L75 35 Q50 25 25 35 Z" fill="#4A2F24" />
        
        {/* Neck / Shirt */}
        <rect x="42" y="80" width="16" height="10" fill="#FFDBAC" />
        <path d="M30 90 L70 90 L80 100 L20 100 Z" fill="#6A5ACD" />
      </svg>
      {isThinking && (
        <div className="absolute -top-2 -right-2">
          <div className="flex gap-1">
            <div className="w-1.5 h-1.5 bg-pink-400 rounded-full animate-bounce"></div>
            <div className="w-1.5 h-1.5 bg-pink-400 rounded-full animate-bounce delay-75"></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherAvatar;
