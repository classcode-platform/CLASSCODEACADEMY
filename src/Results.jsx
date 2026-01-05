import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from './firebase'; 
import { collection, getDocs } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth'; 
import { MapPin, ArrowRight, User } from 'lucide-react';

export default function Results() {
  const navigate = useNavigate();
  const [professionals, setProfessionals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        navigate('/');
      } else {
        fetchDocs();
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  const fetchDocs = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "professionals"));
      const allDocs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      const params = new URLSearchParams(window.location.search);
      const cat = params.get('category');
      const q = params.get('q'); 
      const loc = params.get('location');

      let filtered = allDocs;

      // Filtro por Categoría (Exacto)
      if (cat) {
        filtered = filtered.filter(p => p.job?.toLowerCase() === cat.toLowerCase());
      }
      
      // Filtro por Término de búsqueda (Nombre o Profesión)
      if (q) {
        filtered = filtered.filter(p => 
          p.name?.toLowerCase().includes(q.toLowerCase()) || 
          p.job?.toLowerCase().includes(q.toLowerCase())
        );
      }

      // Filtro por Ubicación
      if (loc) {
        filtered = filtered.filter(p => p.location?.toLowerCase().includes(loc.toLowerCase()));
      }

      // Ordenar por Score (Los más Pro arriba)
      filtered.sort((a, b) => (b.score || 0) - (a.score || 0));

      setProfessionals(filtered);
    } catch (error) {
      console.error("Error cargando resultados:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-[#282929] flex items-center justify-center text-white font-['Poppins'] tracking-[0.35em] text-[10px]">CARGANDO RESULTADOS...</div>;

  return (
    <div className="min-h-screen bg-[#282929] text-white font-['Open_Sans'] font-light antialiased">
      
      {/* HEADER ORIGINAL LIMPIO */}
      <nav className="p-6 border-b border-white/5 flex justify-between items-center bg-[#171717]">
        <div 
          onClick={() => navigate('/home')} 
          className="text-[16px] tracking-[0.35em] font-['Poppins'] font-normal cursor-pointer uppercase text-white"
        >
          CLASSCODE
        </div>
        <div className="flex gap-6 items-center">
            <div className="text-[10px] text-gray-500 uppercase tracking-widest font-normal">{professionals.length} Talentos</div>
            <button onClick={() => navigate('/client-profile')} className="text-gray-400 hover:text-white transition-colors">
              <User size={18}/>
            </button>
        </div>
      </nav>

      {/* GRILLA DE RESULTADOS ORIGINAL */}
      <main className="max-w-7xl mx-auto p-10">
        
        {professionals.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 uppercase tracking-widest text-xs font-light">No se encontraron profesionales con esos criterios.</p>
            <button onClick={() => navigate('/home')} className="mt-6 text-purple-400 text-[10px] uppercase tracking-widest hover:text-white transition-all border border-purple-400/20 px-6 py-2 rounded-full font-bold">VOLVER AL BUSCADOR</button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
            {professionals.map((pro) => (
              <div 
                key={pro.id} 
                onClick={() => navigate(`/profile/${pro.id}`)} 
                className="bg-[#171717] rounded-[2rem] border border-white/5 overflow-hidden hover:border-purple-500/50 transition-all cursor-pointer group shadow-2xl flex flex-col h-full"
              >
                {/* FOTO */}
                <div className="aspect-video bg-[#222] overflow-hidden relative">
                  {pro.photos?.[0] ? (
                    <img src={pro.photos[0]} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={pro.name} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-700 text-[10px] uppercase tracking-widest bg-[#1a1a1a]">Sin portfolio</div>
                  )}
                  
                  {/* TAG DE NIVEL SUTIL */}
                  <div className="absolute top-4 left-4 bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-[8px] tracking-[0.2em] font-bold">
                    NIVEL {Math.floor((pro.score || 0) / 10)}
                  </div>
                </div>

                {/* INFO */}
                <div className="p-8 space-y-4 flex flex-col flex-grow">
                  <div>
                    <h3 className="text-[17px] font-normal uppercase tracking-wider text-white font-['Poppins']">{pro.name}</h3>
                    <p className="text-purple-400 text-[10px] uppercase tracking-[0.3em] font-bold mt-1">{pro.job}</p>
                  </div>
                  
                  <div className="flex items-center gap-2 text-gray-500 text-[11px] font-light">
                    <MapPin size={12} className="text-gray-600"/> {pro.location || "Consultar"}
                  </div>

                  <p className="text-gray-500 text-[12px] line-clamp-2 font-light leading-relaxed flex-grow italic">
                    {pro.bio ? `"${pro.bio}"` : "Sin descripción disponible."}
                  </p>

                  <div className="pt-6 border-t border-white/5 flex justify-between items-center">
                    <span className="text-[8px] text-gray-600 uppercase tracking-widest">CLASSCODE TALENT</span>
                    <div className="text-purple-400 text-[9px] tracking-[0.2em] font-bold group-hover:text-white transition-colors flex items-center gap-2">
                      EXPLORAR <ArrowRight size={12}/>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
