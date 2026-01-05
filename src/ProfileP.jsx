import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db, auth } from './firebase';
import { doc, getDoc, addDoc, collection, serverTimestamp, setDoc, deleteDoc } from 'firebase/firestore';
import { ArrowLeft, MapPin, User, Search, X, Send, Heart, PlayCircle } from 'lucide-react';

export default function ProfileP() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const docRef = doc(db, "professionals", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setUser(docSnap.data());
          setTimeout(() => setIsVisible(true), 100); 
        }
        const currentUser = auth.currentUser;
        if (currentUser) {
          const favRef = doc(db, "users", currentUser.uid, "favorites", id);
          const favSnap = await getDoc(favRef);
          if (favSnap.exists()) setIsFavorite(true);
        }
      } catch (error) { console.error(error); }
    };
    fetchData();
  }, [id]);

  const handleToggleFavorite = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return alert("Inicia sesión para guardar favoritos.");
    const favRef = doc(db, "users", currentUser.uid, "favorites", id);
    try {
      if (isFavorite) {
        await deleteDoc(favRef);
        setIsFavorite(false);
      } else {
        await setDoc(favRef, { name: user.name, job: user.job, photo: user.photos?.[0] || '', savedAt: serverTimestamp() });
        setIsFavorite(true);
      }
    } catch (error) { console.error(error); }
  };

  const handleSendMessage = async () => {
    if (!auth.currentUser) return navigate('/');
    if (!message.trim()) return;
    setSending(true);
    try {
      await addDoc(collection(db, "messages"), { toId: id, toName: user.name, fromId: auth.currentUser.uid, fromEmail: auth.currentUser.email, content: message, createdAt: serverTimestamp(), read: false });
      alert("¡Mensaje enviado!");
      setShowModal(false);
      setMessage('');
    } catch (error) { alert("No se pudo enviar."); } 
    finally { setSending(false); }
  };

  if (!user) return <div className="min-h-screen bg-[#282929] flex items-center justify-center text-white text-[10px] tracking-[0.35em]">CARGANDO...</div>;

  return (
    <div className={`min-h-screen bg-[#282929] text-white font-['Open_Sans'] antialiased transition-opacity duration-1000 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
      <nav className="p-10 max-w-7xl mx-auto flex justify-between items-center sticky top-0 z-40 bg-[#282929]/90 backdrop-blur-sm">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-white flex items-center gap-2 text-[9px] uppercase tracking-[0.35em] font-['Poppins']"><ArrowLeft size={12}/> VOLVER</button>
        <div className="text-[14px] tracking-[0.35em] uppercase font-['Poppins'] absolute left-1/2 -translate-x-1/2">CLASSCODE</div>
        <button onClick={() => navigate('/home')} className="text-gray-400 p-2"><Search size={18} /></button>
      </nav>

      <main className="max-w-6xl mx-auto px-10 py-10 grid md:grid-cols-12 gap-20">
        <div className="md:col-span-4 space-y-12">
          <div className="aspect-square w-full bg-[#1e1e1e] rounded-[2.5rem] overflow-hidden border border-white/5 relative">
            {user.photos?.[0] ? <img src={user.photos[0]} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-800"><User size={50}/></div>}
            <button onClick={handleToggleFavorite} className="absolute top-4 right-4 bg-black/50 p-3 rounded-full border border-white/10"><Heart size={20} className={isFavorite ? 'fill-purple-500 text-purple-500' : 'text-white'}/></button>
          </div>
          <div className="space-y-6">
            <h1 className="text-2xl font-bold uppercase font-['Poppins']">{user.name}</h1>
            <p className="text-purple-400 tracking-[0.35em] uppercase text-[9px] font-bold">{user.job}</p>
            <div className="flex items-center gap-2 text-gray-500 text-[11px]"><MapPin size={12}/> {user.location}</div>
            <button onClick={() => setShowModal(true)} className="w-full py-4 rounded-lg bg-gradient-to-r from-[#8A2BE2] to-[#4B0082] text-white font-bold text-[10px] tracking-widest uppercase mt-4">CONTACTAR</button>
          </div>
        </div>

        <div className="md:col-span-8 space-y-24">
          <section className="space-y-6">
            <h3 className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Biografía</h3>
            <p className="text-gray-300 leading-relaxed font-light text-base max-w-xl">{user.bio}</p>
          </section>

          {user.videoLink && (
            <section className="space-y-6">
              <h3 className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Showreel</h3>
              <div className="aspect-video bg-black rounded-[2.5rem] overflow-hidden border border-white/5 shadow-2xl">
                <video src={user.videoLink} controls className="w-full h-full object-cover" />
              </div>
            </section>
          )}

          <section className="space-y-12">
            <h3 className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Portfolio</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {user.photos?.map((url, i) => (
                <div key={i} className="aspect-[4/5] bg-[#1e1e1e] rounded-[2.5rem] overflow-hidden border border-white/5 shadow-lg">
                  <img src={url} className="w-full h-full object-cover hover:scale-105 transition-transform duration-1000" />
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
      
      {/* EL MODAL DE MENSAJE SE MANTIENE IGUAL QUE LO TENÍAS */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#1e1e1e] w-full max-w-md p-8 rounded-[2rem] border border-white/10 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-[12px] uppercase tracking-widest font-bold font-['Poppins']">Mensaje para {user.name}</h3>
              <button onClick={() => setShowModal(false)}><X className="text-gray-500"/></button>
            </div>
            <textarea className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-sm text-white focus:border-purple-500 outline-none h-40 mb-4" placeholder="Hola, me interesa tu servicio..." value={message} onChange={(e) => setMessage(e.target.value)}/>
            <button onClick={handleSendMessage} disabled={sending} className="w-full py-4 rounded-lg bg-gradient-to-r from-[#8A2BE2] to-[#4B0082] text-white font-bold text-[10px] tracking-widest uppercase">{sending ? 'ENVIANDO...' : 'ENVIAR MENSAJE'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
