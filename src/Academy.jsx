import React, { useState, useEffect } from 'react';
import { db, auth } from './firebase';
import { doc, getDoc, setDoc, updateDoc, arrayUnion, increment } from 'firebase/firestore';
import { useNavigate, useLocation } from 'react-router-dom';
import Hero from './components/Hero';
import CourseSection from './components/CourseSection';
import QuizModal from './components/QuizModal';

export default function Academy() {
  const navigate = useNavigate();
  const location = useLocation();
  const [completed, setCompleted] = useState([]);
  const [activeCourse, setActiveCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Todos');

  const [quizMode, setQuizMode] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  // --- 12 RUBROS OFICIALES CLASSCODE® ---
  const courses = [
    { id: 'cert_foto', category: 'Fotografía', level: 1, title: 'CERTIFICACIÓN CAP: FOTOGRAFÍA DE ÉLITE', author: 'CLASSCODE® Board', duration: '45m', points: 100, videoSrc: 'https://player.vimeo.com/video/1151432233', hasQuiz: true, isRequiredForPro: true, questions: [{q: "¿Relación de profundidad de campo?", options: ["Diafragma", "ISO", "Obturador"], correct: 0}] },
    { id: 'foto_02', category: 'Fotografía', level: 2, title: 'ILUMINACIÓN AVANZADA DE ESTUDIO', duration: '2h', points: 50, videoSrc: 'https://player.vimeo.com/video/1151434449', hasQuiz: true },
    { id: 'cert_video', category: 'Video', level: 1, title: 'CERTIFICACIÓN CAP: FILMMAKING', author: 'CLASSCODE® Board', duration: '50m', points: 100, videoSrc: 'https://player.vimeo.com/video/1151432233', hasQuiz: true, isRequiredForPro: true, questions: [{q: "¿Qué es un jump-cut?", options: ["Error", "Recurso Narrativo"], correct: 1}] },
    { id: 'cert_mua', category: 'Maquillaje', level: 1, title: 'CERTIFICACIÓN CAP: MAKEUP HD', duration: '40m', points: 100, videoSrc: 'https://player.vimeo.com/video/1151434449', hasQuiz: true, isRequiredForPro: true, questions: [{q: "¿Base para cámara 4K?", options: ["Mate", "Brillosa"], correct: 0}] },
    // Agrega aquí los otros rubros (Diseño, Sonido, Estilismo, Marketing, Arte Digital, etc.)
  ];

  const categories = ['Todos', 'Fotografía', 'Video', 'Diseño', 'Maquillaje', 'Sonido', 'Marketing', 'Social Media', 'ARTE DIGITAL'];

  useEffect(() => {
    if (location.state?.filter) setActiveTab(location.state.filter);
    const fetchUserData = async () => {
      const user = auth.currentUser;
      if (user) {
        const proSnap = await getDoc(doc(db, "professionals", user.uid));
        if (proSnap.exists()) setCompleted(proSnap.data().completedCourses || []);
      }
      setLoading(false);
    };
    fetchUserData();
  }, [location]);

  const handleUpgradeToPro = async () => {
    const user = auth.currentUser;
    try {
      await updateDoc(doc(db, "users", user.uid), { role: 'professional' });
      await setDoc(doc(db, "professionals", user.uid), {
        email: user.email,
        academyPoints: 100,
        status: 'active',
        completedCourses: arrayUnion(activeCourse.id),
        createdAt: new Date().toISOString()
      }, { merge: true });
      alert("CERTIFICACIÓN APROBADA. Perfil Profesional Activado.");
      navigate('/dashboard');
    } catch (e) { console.error(e); }
  };

  if (loading) return <div className="min-h-screen bg-[#282929] flex items-center justify-center text-white text-[10px] tracking-[0.35em] font-['Poppins']">CARGANDO...</div>;

  return (
    <div className="min-h-screen bg-[#282929] text-white font-['Open_Sans'] antialiased">
      <Hero categories={categories} activeTab={activeTab} setActiveTab={setActiveTab} />
      <CourseSection 
        courses={courses} 
        completed={completed} 
        activeTab={activeTab}
        onOpenCourse={(c) => {
          setQuizMode(false); setCurrentQuestion(0); setScore(0); setShowResult(false);
          setActiveCourse(c);
        }} 
      />
      {activeCourse && (
        <QuizModal 
          course={activeCourse} quizMode={quizMode} setQuizMode={setQuizMode} currentQuestion={currentQuestion}
          handleAnswer={(i) => {
            if (i === activeCourse.questions[currentQuestion].correct) setScore(score + 1);
            if (currentQuestion + 1 < activeCourse.questions.length) setCurrentQuestion(currentQuestion + 1);
            else setShowResult(true);
          }}
          showResult={showResult} score={score}
          handleSaveProgress={activeCourse.isRequiredForPro ? handleUpgradeToPro : async () => {
            const user = auth.currentUser;
            await updateDoc(doc(db, "professionals", user.uid), { completedCourses: arrayUnion(activeCourse.id), academyPoints: increment(activeCourse.points) });
            setCompleted([...completed, activeCourse.id]); setActiveCourse(null);
          }}
          onClose={() => setActiveCourse(null)}
        />
      )}
    </div>
  );
}
