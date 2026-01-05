// src/ClientProfile.jsx
import React, { useState, useEffect } from 'react';
import { db, auth } from './firebase';
import { doc, getDoc, setDoc, collection, getDocs } from 'firebase/firestore'; 
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, Briefcase, User, Heart, ArrowRight, Trophy } from 'lucide-react';

export default function ClientProfile() {
  const [profile, setProfile] = useState({ name: '', location: '', interests: '' });
  const [favorites, setFavorites] = useState([]); 
  const [isPro, setIsPro] = useState(false); 
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const gradientStyle = { background: 'linear-gradient(45deg, #8A2BE2, #4B0082)', border: 'none' };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // 1. Datos Cliente
          const clientSnap = await getDoc(doc(db, "clients", user.uid));
          if (clientSnap.exists()) setProfile(clientSnap.data());

          // 2. Chequeo Pro (Buscamos en la colección de profesionales)
          const proSnap = await getDoc(doc(db, "professionals", user.uid));
          if (proSnap.exists()) {
            setIsPro(true);
          } else {
            setIsPro(false); // Forzamos el estado para que se vea la invitación
          }

          // 3. Cargar FAVORITOS
          const favSnap = await getDocs(collection(db, "users", user.uid, "favorites"));
          const favs = favSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setFavorites(favs);

        } catch (error) { console.error("Error:", error); } 
        finally { setLoading(false); }
      } else { navigate('/'); }
    });
    return () => unsubscribe();
  }, [navigate]);

  const handleSave = async () => {
    const user = auth.currentUser;
    if (user) {
      await setDoc(doc(db, "clients", user.uid), profile);
      alert("¡Perfil de cliente actualizado!");
    }
  };

  const handleLogout = async () => { await signOut(auth); navigate('/'); };

  if (loading) return <div className="min-h-screen bg-[#282929] flex items-center justify-center text-white font-['Poppins'] tracking-[0.35em] text-[10px]">CARGANDO...</div>;

  const inputStyle = "w-full bg-transparent border-b border-white/10 py-4 text-[13px] font-light outline-none focus:border-white transition-all text-white placeholder:text-gray-600 uppercase tracking-widest font-['Open_Sans']";

  return (
    <div className="min-h-screen bg-[#282929] text-white font-['Open_Sans'] antialiased p-8 md:p-12">
      <div className="max-w-xl mx-auto space-y-12">
        
        {/* HEADER */}
        <header className="flex flex-col md:flex-row justify-between items-center border-b border-white/5 pb-6 gap-6">
          <div className="text-center md:text-left">
            <div className="text-[16px] tracking-[0.35em] uppercase font-['Poppins'] font-normal text-white leading-none">CLASSCODE</div>
            <p className="text-blue-400 text-[9px] uppercase tracking-[0.3em] font-bold mt-2">Modo Cliente</p>
          </div>
          
          <div className="flex items-center gap-4">
            {isPro && (
              <button onClick={() => navigate('/dashboard')} className="bg-white/5 hover:bg-white/10 px-4 py-2 rounded-full text-[9px] tracking-[0.2em] uppercase text-gray-300 transition-all flex items-center gap-2 border border-white/10">
                <Briefcase size={12}/> MODO PROFESIONAL
              </button>
            )}
            <button onClick={() => navigate('/home')} className="text-[9px] tracking-[0.35em] uppercase text-gray-400 hover:text-white transition-all flex items-center gap-2 font-light">
              <ArrowLeft size={12}/> VOLVER
            </button>
          </div>
        </header>

        <div className="space-y-12">
          {/* DATOS */}
          <div className="space-y-6">
             <div className="flex items-center gap-2 text-gray-500 mb-2 font-['Poppins']"><User size={14}/> <span className="text-[10px] uppercase tracking-[0.3em]">Mis Datos</span></div>
             <input placeholder="TU NOMBRE" className={inputStyle} value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} />
             <input placeholder="CIUDAD / ZONA" className={inputStyle} value={profile.location} onChange={e => setProfile({...profile, location: e.target.value})} />
             <input placeholder="EJ: FOTOGRAFÍA, MODA..." className={inputStyle} value={profile.interests} onChange={e => setProfile({...profile, interests: e.target.value})} />
          </div>

          {/* MIS FAVORITOS */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-gray-500 mb-4 border-t border-white/5 pt-8 font-['Poppins']">
              <Heart size={14} className="text-purple-500"/> 
              <span className="text-[10px] uppercase tracking-[0.3em]">Mis Favoritos ({favorites.length})</span>
            </div>

            {favorites.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-white/10 rounded-2xl">
                <p className="text-gray-600 text-[10px] uppercase tracking-widest">Aún no tienes favoritos.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {favorites.map(fav => (
                  <div key={fav.id} onClick={() => navigate(`/profile/${fav.id}`)} className="bg-[#1e1e1e] p-4 rounded-xl border border-white/5 flex items-center gap-4 hover:border-purple-500/50 transition-all cursor-pointer group">
                    <img src={fav.photo || "https://via.placeholder.com/50"} className="w-12 h-12 rounded-full object-cover" alt={fav.name}/>
                    <div className="flex-grow">
                      <h4 className="text-white text-[12px] font-bold uppercase tracking-wide">{fav.name}</h4>
                      <p className="text-[9px] text-gray-500 uppercase tracking-widest">{fav.job}</p>
                    </div>
                    <ArrowRight size={14} className="text-gray-600 group-hover:text-purple-400 transition-colors"/>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* LA BARRERA DE PRESTIGIO: Solo si NO es profesional */}
          {!isPro && (
            <div className="bg-gradient-to-br from-purple-900/30 to-[#1e1e1e] border border-purple-500/40 p-10 rounded-[2.5rem] text-center space-y-6 shadow-2xl shadow-purple-900/20">
              <div className="inline-block p-4 bg-purple-500/10 rounded-full mb-2">
                <Trophy size={30} className="text-purple-400" />
              </div>
              <h3 className="text-white font-['Poppins'] tracking-[0.35em] text-[12px] uppercase font-normal">¿Sos un talento oculto?</h3>
              <p className="text-gray-400 text-[10px] font-light leading-relaxed max-w-xs mx-auto uppercase tracking-widest">
                Activa tu perfil profesional para aparecer en las búsquedas y empezar a cobrar. 
                Requiere certificación CAP.
              </p>
              <button 
                onClick={() => navigate('/academy')}
                className="px-10 py-4 bg-purple-600 text-white text-[10px] font-bold uppercase tracking-[0.4em] rounded-full hover:bg-purple-500 transition-all shadow-lg shadow-purple-500/30"
              >
                INICIAR PRUEBA DE NIVEL
              </button>
            </div>
          )}

          {/* BOTONES FINALES */}
          <div className="pt-4 space-y-6">
            <button onClick={handleSave} style={gradientStyle} className="w-full py-5 rounded-lg text-white font-normal flex items-center justify-center gap-2 text-[10px] tracking-[0.35em] uppercase hover:opacity-90 transition-opacity">GUARDAR DATOS</button>
            <button onClick={handleLogout} className="w-full py-2 text-[9px] tracking-[0.35em] uppercase text-gray-600 hover:text-red-400 transition-colors flex items-center justify-center gap-2 font-light"><LogOut size={12}/> CERRAR SESIÓN</button>
          </div>
        </div>
      </div>
    </div>
  );
}
