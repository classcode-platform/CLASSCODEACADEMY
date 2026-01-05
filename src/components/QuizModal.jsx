import React from 'react';
import { X, Brain, Trophy, AlertCircle } from 'lucide-react';

const QuizModal = ({ 
  course, 
  onClose, 
  quizMode, 
  setQuizMode, 
  currentQuestion, 
  handleAnswer, 
  showResult, 
  score, 
  handleSaveProgress 
}) => {
  const violetBtn = "py-4 px-12 rounded-lg bg-gradient-to-r from-[#8A2BE2] to-[#4B0082] text-white font-bold flex items-center justify-center gap-2 text-[10px] tracking-[0.35em] uppercase hover:opacity-90 transition-opacity shadow-lg shadow-purple-500/20";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm p-4">
      <div className="max-w-4xl w-full bg-[#1e1e1e] rounded-[2.5rem] p-8 border border-white/10 relative shadow-2xl">
        <button onClick={onClose} className="absolute top-8 right-8 text-gray-500 hover:text-white z-10"><X/></button>
        
        {!quizMode && (
          <div className="animate-in fade-in duration-300">
            <div className="aspect-video bg-black rounded-2xl mb-6 overflow-hidden border border-white/5 shadow-2xl relative">
              <iframe src={course.videoSrc} className="absolute inset-0 w-full h-full" frameBorder="0" allow="autoplay; fullscreen; picture-in-picture"></iframe>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">{course.title}</h2>
                <p className="text-gray-400 text-sm mt-1">{course.description || 'Disfruta de este contenido exclusivo.'}</p>
              </div>
              {course.hasQuiz && (
                <button onClick={() => setQuizMode(true)} className={violetBtn}>
                  RENDIR EXAMEN <Brain size={14}/>
                </button>
              )}
            </div>
          </div>
        )}

        {quizMode && !showResult && (
          <div className="py-10 animate-in slide-in-from-right duration-300">
            <p className="text-purple-400 text-[10px] tracking-[0.3em] font-bold mb-4 uppercase">Pregunta {currentQuestion + 1} de {course.questions.length}</p>
            <h3 className="text-2xl font-bold mb-10">{course.questions[currentQuestion].q}</h3>
            <div className="grid gap-4">
              {course.questions[currentQuestion].options.map((opt, i) => (
                <button key={i} onClick={() => handleAnswer(i)} className="w-full p-5 text-left rounded-2xl bg-white/5 border border-white/5 hover:border-purple-500/50 transition-all text-sm font-light">
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {showResult && (
          <div className="text-center py-12 animate-in zoom-in duration-300">
            {score === course.questions.length ? (
              <>
                <Trophy size={80} className="text-yellow-400 mx-auto mb-6"/>
                <h2 className="text-3xl font-bold mb-6 uppercase tracking-tighter">¡Desafío Superado!</h2>
                <button onClick={handleSaveProgress} className={violetBtn + " mx-auto"}>RECLAMAR RECOMPENSA</button>
              </>
            ) : (
              <>
                <AlertCircle size={80} className="text-red-400 mx-auto mb-6"/>
                <h2 className="text-3xl font-bold mb-6 uppercase tracking-tighter">Revisión Necesaria</h2>
                <button onClick={() => setQuizMode(false)} className="px-10 py-4 rounded-xl border border-white/20 text-[10px] tracking-[0.3em] uppercase font-bold">Volver al Video</button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizModal;
