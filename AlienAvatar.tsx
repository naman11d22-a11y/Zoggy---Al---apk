
import React from 'react';

interface AlienAvatarProps {
  size?: string;
  isThinking?: boolean;
  isSpeaking?: boolean;
}

const AlienAvatar: React.FC<AlienAvatarProps> = ({ size = "w-12 h-12", isThinking = false, isSpeaking = false }) => {
  return (
    <div className={`${size} relative transition-all duration-500 ${isSpeaking ? 'animate-flow-active' : 'animate-float'}`}>
      <svg viewBox="0 0 100 100" className={`w-full h-full drop-shadow-[0_0_12px_rgba(253,185,49,${isSpeaking ? '1' : '0.6'})]`}>
        {/* Antenna */}
        <line x1="50" y1="20" x2="50" y2="5" stroke="#FDB931" strokeWidth="3" />
        <circle cx="50" cy="5" r="4" fill="#FDB931">
           <animate attributeName="opacity" values="0.3;1;0.3" dur="1.5s" repeatCount="indefinite" />
        </circle>
        
        {/* Head */}
        <ellipse cx="50" cy="55" rx="35" ry="30" fill="#1a1c2c" stroke="#FDB931" strokeWidth="2" />
        
        {/* Eyes */}
        <ellipse cx="35" cy="50" rx="8" ry="12" fill="white" />
        <ellipse cx="65" cy="50" rx="8" ry="12" fill="white" />
        <circle cx="35" cy="50" r="4" fill="#05070a">
           {isSpeaking && <animate attributeName="cy" values="49;51;49" dur="0.2s" repeatCount="indefinite" />}
        </circle>
        <circle cx="65" cy="50" r="4" fill="#05070a">
           {isSpeaking && <animate attributeName="cy" values="49;51;49" dur="0.2s" repeatCount="indefinite" />}
        </circle>
        
        {/* Mouth */}
        {isSpeaking ? (
          <ellipse cx="50" cy="72" rx="8" ry="4" fill="none" stroke="#FDB931" strokeWidth="2">
            <animate attributeName="ry" values="2;6;2" dur="0.2s" repeatCount="indefinite" />
          </ellipse>
        ) : (
          <path d="M40 70 Q50 75 60 70" fill="none" stroke="#FDB931" strokeWidth="2" strokeLinecap="round" />
        )}
        
        {/* Glowing Ears */}
        <circle cx="15" cy="55" r="6" fill="#FDB931" opacity="0.6">
           {isSpeaking && <animate attributeName="r" values="6;8;6" dur="0.4s" repeatCount="indefinite" />}
        </circle>
        <circle cx="85" cy="55" r="6" fill="#FDB931" opacity="0.6">
           {isSpeaking && <animate attributeName="r" values="6;8;6" dur="0.4s" repeatCount="indefinite" />}
        </circle>
      </svg>
      {isThinking && (
        <div className="absolute -top-2 -right-2">
          <div className="flex gap-1">
            <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-bounce"></div>
            <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-bounce delay-75"></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlienAvatar;
