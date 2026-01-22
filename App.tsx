
import React, { useState } from 'react';
import { AppView } from './types';
import Sidebar from './components/Sidebar';
import ChatSection from './components/ChatSection';
import QuizSection from './components/QuizSection';
import HubSection from './components/HubSection';
import EmmaTeacherSection from './components/EmmaTeacherSection';
import BuddySection from './components/BuddySection';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.CHAT);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const renderView = () => {
    switch (currentView) {
      case AppView.CHAT:
        return <ChatSection />;
      case AppView.QUIZ:
        return <QuizSection />;
      case AppView.HUB:
        return <HubSection />;
      case AppView.ENGLISH_TEACHER:
        return <EmmaTeacherSection />;
      case AppView.BUDDY:
        return <BuddySection />;
      default:
        return <ChatSection />;
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-[#050508] overflow-hidden">
      <Sidebar 
        currentView={currentView} 
        setView={setCurrentView} 
        isOpen={isMenuOpen} 
        onClose={() => setIsMenuOpen(false)} 
      />
      
      <main className="flex-1 flex flex-col relative overflow-hidden h-full">
        {/* Mobile Header - Three dots/Menu on the left */}
        <header className="flex items-center justify-between px-6 py-5 bg-[#0a0a14] border-b border-white/5 z-40">
          <button 
            onClick={() => setIsMenuOpen(true)}
            className="text-yellow-500 hover:text-yellow-400 transition-colors"
          >
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          
          <div className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full shadow-[0_0_8px_#FDB931] ${
              currentView === AppView.ENGLISH_TEACHER ? 'bg-pink-500' : 
              currentView === AppView.BUDDY ? 'bg-blue-500' : 'bg-yellow-500'
            }`}></div>
            <h1 className="text-sm font-black text-white tracking-[0.2em] uppercase">
              {currentView === AppView.ENGLISH_TEACHER ? 'Emma Tutor' : 
               currentView === AppView.BUDDY ? 'Buddy Mode' : 'Zoggy AI'}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-[10px] font-bold text-indigo-400">
              AS
            </div>
            <button className="text-white/40 hidden md:block">
               <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/></svg>
            </button>
          </div>
        </header>

        {/* Desktop Mission Info (Only on Desktop) */}
        <div className={`hidden md:flex items-center gap-3 px-10 py-2 border-b ${
          currentView === AppView.ENGLISH_TEACHER ? 'bg-pink-500/5 border-pink-500/10' : 
          currentView === AppView.BUDDY ? 'bg-blue-500/5 border-blue-500/10' :
          'bg-yellow-500/5 border-yellow-500/10'
        }`}>
          <span className={`text-[10px] tracking-widest font-black uppercase ${
            currentView === AppView.ENGLISH_TEACHER ? 'text-pink-500/60' : 
            currentView === AppView.BUDDY ? 'text-blue-500/60' :
            'text-yellow-500/60'
          }`}>
            Active Mission: {currentView.replace(/_/g, ' ')}
          </span>
        </div>

        <div className="flex-1 overflow-hidden h-full">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
