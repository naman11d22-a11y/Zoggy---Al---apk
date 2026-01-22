
import React, { useState } from 'react';
import { getStudyHubContent } from '../services/gemini';
import { StudyHubContent, Language, SUPPORTED_LANGUAGES } from '../types';
import { ACADEMIC_LEVELS } from '../constants';

const HubSection: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState(ACADEMIC_LEVELS[0]);
  const [lang, setLang] = useState<Language>('English');
  const [content, setContent] = useState<StudyHubContent | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFetch = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    try {
      const data = await getStudyHubContent(topic, level, lang);
      setContent(data);
    } catch (error) {
      alert("Error fetching hub content. Please try again.");
    } finally {
      setLoading(false);
    }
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
              width: `${Math.random() * 2}px`, 
              height: `${Math.random() * 2}px`,
              '--duration': `${4 + Math.random() * 6}s`,
              '--delay': `${Math.random() * 5}s`,
              backgroundColor: i % 4 === 0 ? '#6366f1' : '#ffffff' 
            } as any} 
          />
        ))}
        <div className="nebula w-[800px] h-[800px] bg-indigo-900/10 top-[-20%] left-[-20%] pointer-events-none"></div>
      </div>

      <div className="flex-1 overflow-y-auto z-10 custom-scrollbar px-6 py-8">
        <div className="max-w-5xl mx-auto">
          {/* Header & Input */}
          <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[40px] p-8 md:p-12 shadow-2xl mb-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/10 blur-3xl rounded-full"></div>
            <div className="relative z-10">
              <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">Study Hub</h2>
              <p className="text-white/40 text-[10px] tracking-[0.4em] uppercase font-bold mb-10">Neural topic synthesis and exam prep</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-1 space-y-2">
                  <label className="text-[10px] font-black text-indigo-400/60 uppercase tracking-widest px-2">Knowledge Topic</label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g., Photosynthesis"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder-white/20 outline-none focus:border-indigo-500/50 transition-all font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-indigo-400/60 uppercase tracking-widest px-2">Academic Level</label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:border-indigo-500/50 transition-all font-medium appearance-none"
                  >
                    {ACADEMIC_LEVELS.map(l => <option key={l} value={l} className="bg-gray-900">{l}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-indigo-400/60 uppercase tracking-widest px-2">Translation Layer</label>
                  <select
                    value={lang}
                    onChange={(e) => setLang(e.target.value as Language)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:border-indigo-500/50 transition-all font-medium appearance-none"
                  >
                    {SUPPORTED_LANGUAGES.map(l => <option key={l} value={l} className="bg-gray-900">{l}</option>)}
                  </select>
                </div>
              </div>

              <button
                onClick={handleFetch}
                disabled={loading || !topic.trim()}
                className="mt-12 w-full bg-indigo-600 text-white py-5 rounded-[24px] font-black uppercase text-sm tracking-[0.2em] hover:bg-indigo-500 disabled:opacity-20 transition-all shadow-[0_0_30px_rgba(79,70,229,0.2)] flex items-center justify-center gap-4"
              >
                {loading ? 'Synthesizing Data...' : 'Generate Study Material'}
              </button>
            </div>
          </div>

          {/* Content Sections */}
          {content && (
            <div className="space-y-12 animate-fadeIn pb-24">
              {/* Summary */}
              <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[40px] p-10 shadow-2xl">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center text-indigo-400">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                  </div>
                  <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Chapter Summary</h3>
                </div>
                <p className="text-white/70 leading-relaxed text-lg font-medium whitespace-pre-wrap">{content.summary}</p>
              </section>

              {/* Key Points */}
              <section className="bg-indigo-950/40 backdrop-blur-2xl border border-indigo-500/20 rounded-[40px] p-10 shadow-2xl relative overflow-hidden">
                <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-indigo-500/5 blur-3xl rounded-full"></div>
                <div className="flex items-center gap-4 mb-10">
                  <div className="w-12 h-12 bg-indigo-500/20 border border-indigo-500/30 rounded-2xl flex items-center justify-center text-indigo-300">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
                  </div>
                  <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Key Intelligence Points</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {content.importantPoints.map((pt, i) => (
                    <div key={i} className="flex gap-5 items-start bg-white/5 p-6 rounded-3xl border border-white/5 hover:border-indigo-500/30 transition-all group">
                      <span className="flex-shrink-0 w-8 h-8 bg-indigo-500/20 text-indigo-400 rounded-xl flex items-center justify-center text-xs font-black">{i+1}</span>
                      <span className="text-white/80 leading-relaxed font-medium">{pt}</span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Important Questions */}
              <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[40px] p-10 shadow-2xl">
                <div className="flex items-center gap-4 mb-10">
                  <div className="w-12 h-12 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center justify-center text-rose-400">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Stellar Exam Questions</h3>
                </div>
                <div className="space-y-4">
                  {content.importantQuestions.map((q, i) => (
                    <div key={i} className="p-8 bg-rose-500/5 rounded-[24px] border border-rose-500/10 hover:border-rose-500/30 transition-all">
                      <p className="text-rose-100 font-bold text-lg leading-tight">{q}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HubSection;
