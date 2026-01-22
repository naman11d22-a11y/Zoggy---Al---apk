
import React, { useState, useRef, useEffect } from 'react';
import { generateMCQs } from '../services/gemini';
import { QuizQuestion, Language, SUPPORTED_LANGUAGES } from '../types';
import { ACADEMIC_LEVELS } from '../constants';

const QuizSection: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState(10);
  const [level, setLevel] = useState(ACADEMIC_LEVELS[0]);
  const [lang, setLang] = useState<Language>('English');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{ [key: number]: number }>({});
  const [showExplanations, setShowExplanations] = useState<{ [key: number]: boolean }>({});
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setQuestions([]);
    setResults({});
    setShowExplanations({});
    try {
      const data = await generateMCQs(topic, count, level, lang);
      if (data && Array.isArray(data) && data.length > 0) {
        setQuestions(data);
      } else {
        alert("Galaxy timed out. Please try a more specific topic.");
      }
    } catch (error) {
      alert("Cosmic interference detected. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (qIdx: number, oIdx: number) => {
    if (results[qIdx] !== undefined) return;
    setResults(prev => ({ ...prev, [qIdx]: oIdx }));
    setShowExplanations(prev => ({ ...prev, [qIdx]: true }));
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#020205] relative overflow-hidden">
      {/* Space Background Layer */}
      <div className="absolute inset-0 z-0">
        {[...Array(40)].map((_, i) => (
          <div 
            key={i} 
            className="star" 
            style={{ 
              left: `${Math.random() * 100}%`, 
              top: `${Math.random() * 100}%`,
              width: `${Math.random() * 2 + 1}px`, 
              height: `${Math.random() * 2 + 1}px`,
              '--duration': `${3 + Math.random() * 5}s`,
              '--delay': `${Math.random() * 5}s`,
              backgroundColor: i % 3 === 0 ? '#fdb931' : '#ffffff' 
            } as any} 
          />
        ))}
        <div className="nebula w-[800px] h-[800px] bg-indigo-900/10 top-1/4 -right-1/4"></div>
      </div>

      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto z-10 custom-scrollbar px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-12">
          
          {/* Header & Controls Panel */}
          <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[40px] p-8 md:p-12 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 blur-3xl rounded-full"></div>
            <div className="relative z-10">
              <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-2 text-glow-yellow">Quiz Navigator</h2>
              <p className="text-white/40 text-[10px] tracking-[0.4em] uppercase font-bold mb-10">Generate custom MCQs instantly</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-yellow-500/60 uppercase tracking-widest px-2">Mission Topic</label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Enter chapter name..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder-white/20 outline-none focus:border-yellow-500/50 transition-all font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-yellow-500/60 uppercase tracking-widest px-2">Question Count</label>
                  <select
                    value={count}
                    onChange={(e) => setCount(Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:border-yellow-500/50 transition-all font-medium appearance-none"
                  >
                    {[5, 10, 20, 30, 40, 50].map(c => <option key={c} value={c} className="bg-gray-900">{c} Questions</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-yellow-500/60 uppercase tracking-widest px-2">Academic Orbit</label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:border-yellow-500/50 transition-all font-medium appearance-none"
                  >
                    {ACADEMIC_LEVELS.map(l => <option key={l} value={l} className="bg-gray-900">{l}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-yellow-500/60 uppercase tracking-widest px-2">Broadcast Language</label>
                  <select
                    value={lang}
                    onChange={(e) => setLang(e.target.value as Language)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:border-yellow-500/50 transition-all font-medium appearance-none"
                  >
                    {SUPPORTED_LANGUAGES.map(l => <option key={l} value={l} className="bg-gray-900">{l}</option>)}
                  </select>
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading || !topic.trim()}
                className="mt-12 w-full bg-yellow-500 text-black py-5 rounded-[24px] font-black uppercase text-sm tracking-[0.2em] hover:bg-yellow-400 disabled:opacity-20 transition-all shadow-[0_0_30px_rgba(253,185,49,0.2)] flex items-center justify-center gap-4"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-4 border-black/20 border-t-black rounded-full animate-spin" />
                    Calculating MCQs...
                  </>
                ) : (
                  <>
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                    Generate MCQs
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Question List */}
          {questions.length > 0 && (
            <div className="space-y-8 animate-fadeIn pb-20">
              {questions.map((q, qIdx) => (
                <div key={qIdx} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[32px] p-8 md:p-10 shadow-2xl relative">
                  <div className="flex gap-6 mb-8">
                    <div className="flex-shrink-0 w-12 h-12 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 rounded-2xl flex items-center justify-center font-black text-xl shadow-[0_0_15px_rgba(253,185,49,0.1)]">
                      {qIdx + 1}
                    </div>
                    <p className="text-xl font-bold text-white leading-tight pt-1">{q.question}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {q.options.map((option, oIdx) => {
                      const isSelected = results[qIdx] === oIdx;
                      const isCorrect = q.correctAnswer === oIdx;
                      let btnClass = "text-left px-8 py-5 rounded-[20px] border transition-all relative overflow-hidden group ";
                      
                      if (results[qIdx] !== undefined) {
                        if (isCorrect) btnClass += "bg-emerald-500/20 border-emerald-500/40 text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.1)]";
                        else if (isSelected) btnClass += "bg-red-500/20 border-red-500/40 text-red-100 shadow-[0_0_20px_rgba(239,68,68,0.1)]";
                        else btnClass += "bg-white/5 border-white/5 text-white/20";
                      } else {
                        btnClass += "bg-white/5 border-white/10 hover:border-yellow-500/40 hover:bg-white/10 text-white/80";
                      }

                      return (
                        <button
                          key={oIdx}
                          onClick={() => handleSelectOption(qIdx, oIdx)}
                          disabled={results[qIdx] !== undefined}
                          className={btnClass}
                        >
                          <div className="flex items-center gap-4">
                            <span className="text-xs font-black text-white/30 uppercase tracking-widest">{String.fromCharCode(65 + oIdx)}</span>
                            <span className="font-semibold text-[15px]">{option}</span>
                          </div>
                          {results[qIdx] !== undefined && isCorrect && (
                             <div className="absolute right-6 top-1/2 -translate-y-1/2 text-emerald-500">
                               <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
                             </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {showExplanations[qIdx] && (
                    <div className="mt-8 p-8 bg-indigo-500/10 border border-indigo-500/20 rounded-[24px] animate-fadeIn">
                      <div className="flex items-center gap-2 mb-4">
                        <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Neural Explanation</span>
                      </div>
                      <p className="text-indigo-50/70 text-[15px] leading-relaxed font-medium">{q.explanation}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuizSection;
