import React, { useState, useEffect } from 'react';
import { db, auth } from './firebase'; 
import { doc, getDoc, setDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, LogOut, Mail, User, ChevronDown, Trophy, Zap, GraduationCap, Upload, PlayCircle } from 'lucide-react';

export default function Dashboard() {
  const [profile, setProfile] = useState({
    name: '', job: '', location: '', bio: '', instagram: '', videoLink: '', 
    photo1: '', photo2: '', photo3: '', photo4: '',
    academyPoints: 0
  });
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingStatus, setUploadingStatus] = useState({
    photo1: false, photo2: false, photo3: false, photo4: false, video: false
  });
  
  const navigate = useNavigate();

  const CLOUD_NAME = "dsyfitywd";
  const UPLOAD_PRESET = "CLASSCODE"; 

  const categories = [
    'Fotografía', 'Planners', 'Música / Shows', 'Make up / Estilismo', 
    'Diseñadores', 'Catering', 'Audiovisual', 'Deco / Iluminación',
    'Modelos', 'Actores', 'Presencias', 'Influencers'
  ];

  const gradientStyle = { background: 'linear-gradient(45deg, #8A2BE2, #4B0082)', border: 'none' };

  const calculateTotalScore = () => {
    let score = 0;
    if (profile.name) score += 10;
    if (profile.job) score += 10;
    if (profile.location) score += 5;
    if (profile.bio) score += 5;
    if (profile.photo1) score += 10;
    if (profile.photo2) score += 5;
    if (profile.photo3) score += 5;
    if (profile.photo4) score += 5;
    if (profile.videoLink) score += 5;
    return score + (profile.academyPoints || 0);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // Verificamos primero si es profesional en la tabla de usuarios
          const userSnap = await getDoc(doc(db, "users", user.uid));
          if (userSnap.exists() && userSnap.data().role !== 'professional') {
             navigate('/home'); // Si no es profesional, no puede estar acá
             return;
          }

          const docSnap = await getDoc(doc(db, "professionals", user.uid));
          if (docSnap.exists()) {
            const data = docSnap.data();
            setProfile({ 
              ...data, 
              academyPoints: data.academyPoints || 0, 
              photo1: data.photos?.[0] || '', 
              photo2: data.photos?.[1] || '', 
              photo3: data.photos?.[2] || '', 
              photo4: data.photos?.[3] || '' 
            });
          }

          const q = query(collection(db, "messages"), where("toId", "==", user.uid));
          const msgSnap = await getDocs(q);
          if (!msgSnap.empty) {
            setMessages(msgSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
          }
        } catch (error) { console.error(error); } 
        finally { setLoading(false); }
      } else { navigate('/'); }
    });
    return () => unsubscribe();
  }, [navigate]);

  const handleImageUpload = async (e, photoField) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingStatus(prev => ({ ...prev, [photoField]: true }));
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);
    try {
      const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method: 'POST', body: formData });
      const data = await response.json();
      if (data.secure_url) {
        setProfile(prev => ({ ...prev, [photoField]: data.secure_url }));
      }
    } catch (error) { console.error(error); } 
    finally { setUploadingStatus(prev => ({ ...prev, [photoField]: false })); }
  };

  const handleVideoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) return alert("El archivo supera los 20MB permitidos.");

    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = async () => {
      window.URL.revokeObjectURL(video.src);
      if (video.duration > 61) return alert("El video supera los 60 segundos permitidos.");

      setUploadingStatus(prev => ({ ...prev, video: true }));
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', UPLOAD_PRESET);
      formData.append('resource_type', 'video');

      try {
        const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`, { method: 'POST', body: formData });
        const data = await response.json();
        if (data.secure_url) {
          setProfile(prev => ({ ...prev, videoLink: data.secure_url }));
          alert("¡Video subido con éxito!");
        }
      } catch (error) { alert("Error al subir video"); } 
      finally { setUploadingStatus(prev => ({ ...prev, video: false })); }
    };
    video.src = URL.createObjectURL(file);
  };

  const handleSave = async () => {
    const user = auth.currentUser;
    if (user) {
      if (!profile.job) return alert("Seleccioná categoría.");
      try {
        const finalData = { 
          ...profile,
          score: calculateTotalScore(), 
          photos: [profile.photo1, profile.photo2, profile.photo3, profile.photo4].filter(p => p !== '') 
        };
        await setDoc(doc(db, "professionals", user.uid), finalData);
        alert("¡Perfil guardado con éxito!");
      } catch (e) { alert("Error al guardar: " + e.message); }
    }
  };

  const handleLogout = async () => { await signOut(auth); navigate('/'); };

  if (loading) return <div className="min-h-screen bg-[#282929] flex items-center justify-center text-white font-['Poppins'] tracking-[0.35em] text-[10px]">VERIFICANDO PERFIL...</div>;

  const inputStyle = "w-full bg-transparent border-b border-white/10 py-4 text-[13px] font-light outline-none focus:border-white transition-all text-white placeholder:text-gray-600 uppercase tracking-widest font-['Open_Sans']";
  const headerBtnStyle = "px-4 py-2 rounded-full text-[9px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 border";

  return (
    <div className="min-h-screen bg-[#282929] text-white font-['Open_Sans'] p-8 md:p-12">
      <div className="max-w-2xl mx-auto space-y-16">
        
        <header className="flex flex-col md:flex-row justify-between items-center border-b border-white/5 pb-6 gap-6">
          <div onClick={() => navigate('/home')} className="text-center md:text-left cursor-pointer">
            <div className="text-[16px] tracking-[0.35em] uppercase font-['Poppins']">CLASSCODE</div>
            <p className="text-purple-400 text-[9px] uppercase font-bold mt-1">Modo Profesional</p>
          </div>
          
          <div className="flex flex-wrap gap-3 justify-center">
            <button onClick={() => navigate('/plans')} className={`${headerBtnStyle} bg-gradient-to-r from-yellow-400 to-orange-500 text-black border-none hover:scale-105 shadow-lg shadow-orange-500/20`}>
              <Trophy size={14}/> PRO
            </button>
            <button onClick={() => navigate('/academy')} className={`${headerBtnStyle} bg-purple-500/10 text-purple-300 border-purple-500/20 hover:bg-purple-500/20`}>
              <GraduationCap size={14}/> ACADEMY
            </button>
            <button onClick={() => navigate(`/profile/${auth.currentUser?.uid}`)} className="text-[9px] font-bold uppercase tracking-widest text-gray-400 hover:text-white flex items-center gap-2 transition-all">
              VER PERFIL <ArrowRight size={12}/>
            </button>
          </div>
        </header>

        <div className="space-y-6">
           <div className="flex justify-between items-end">
             <h3 className="text-[10px] text-gray-500 uppercase tracking-widest">Showreel (Máx 60s / 20MB)</h3>
             {uploadingStatus.video && <span className="text-[9px] text-purple-400 animate-pulse font-bold">SUBIENDO...</span>}
           </div>
           
           <div className="aspect-video bg-black rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl relative flex items-center justify-center group cursor-pointer">
             {profile.videoLink ? (
               <video key={profile.videoLink} src={profile.videoLink} controls className="w-full h-full object-cover" />
             ) : (
               <div className="text-center space-y-4">
                 <PlayCircle size={40} className="text-white/10 mx-auto group-hover:text-purple-500 transition-colors"/>
                 <p className="text-[10px] text-gray-600 tracking-[0.35em]">CLICK PARA SUBIR VIDEO</p>
               </div>
             )}
             {!profile.videoLink && (
               <input type="file" accept="video/*" onChange={handleVideoUpload} className="absolute inset-0 opacity-0 cursor-pointer" disabled={uploadingStatus.video} />
             )}
           </div>
           {profile.videoLink && (
             <button onClick={() => setProfile({...profile, videoLink: ''})} className="text-[9px] text-red-500 uppercase tracking-widest font-bold hover:underline">Eliminar y subir otro</button>
           )}
        </div>

        <div className="space-y-6">
           <input placeholder="NOMBRE COMPLETO" className={inputStyle} value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} />
           <div className="relative">
             <select className={`${inputStyle} appearance-none cursor-pointer`} value={profile.job} onChange={e => setProfile({...profile, job: e.target.value})}>
               <option value="" className="bg-[#282929]">SELECCIONAR CATEGORÍA</option>
               {categories.map(cat => <option key={cat} value={cat} className="bg-[#282929]">{cat.toUpperCase()}</option>)}
             </select>
             <ChevronDown size={14} className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"/>
           </div>
           <input placeholder="UBICACIÓN" className={inputStyle} value={profile.location} onChange={e => setProfile({...profile, location: e.target.value})} />
           <textarea placeholder="BIOGRAFÍA..." className={`${inputStyle} h-32 resize-none`} value={profile.bio} onChange={e => setProfile({...profile, bio: e.target.value})} />
           <input placeholder="USUARIO DE INSTAGRAM" className={inputStyle} value={profile.instagram} onChange={e => setProfile({...profile, instagram: e.target.value})} />
        </div>

        <div className="grid grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(num => (
            <div key={num} className="bg-[#1e1e1e] p-6 rounded-[2rem] border border-white/5 flex flex-col items-center gap-4 relative">
              <span className="text-[8px] text-gray-600 uppercase">FOTO {num}</span>
              {profile[`photo${num}`] ? <img src={profile[`photo${num}`]} className="w-16 h-16 object-cover rounded-xl" /> : <Upload size={16} className="text-gray-600"/>}
              <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, `photo${num}`)} className="absolute inset-0 opacity-0 cursor-pointer" />
              {uploadingStatus[`photo${num}`] && <span className="text-[8px] text-purple-400 animate-pulse font-bold">SUBIENDO...</span>}
            </div>
          ))}
        </div>

        <div className="pt-8 space-y-6">
          <button 
            onClick={handleSave} 
            style={gradientStyle} 
            disabled={uploadingStatus.video}
            className={`w-full py-5 text-[10px] tracking-widest uppercase rounded-lg text-white font-bold hover:opacity-90 transition-all ${uploadingStatus.video ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {uploadingStatus.video ? 'ESPERANDO VIDEO...' : 'GUARDAR CAMBIOS'}
          </button>
          <button onClick={handleLogout} className="w-full py-2 text-[9px] tracking-widest uppercase text-gray-600 hover:text-red-400 flex items-center justify-center gap-2 font-bold transition-colors"><LogOut size={12}/> CERRAR SESIÓN</button>
        </div>
      </div>
    </div>
  );
}
