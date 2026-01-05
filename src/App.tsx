import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// --- IMPORTAMOS TODAS LAS PIEZAS ---
import Auth from './Auth';             
import Onboarding from './Onboarding'; 
import Home from './Home';             
import Results from './Results';       
import Dashboard from './Dashboard';   
import ProfileP from './ProfileP';     
import ClientProfile from './ClientProfile'; 
import Academy from './Academy';       
import Terms from './Terms';           
import Plans from './Plans';  // <--- ¡ESTO ES LO QUE TE FALTA!

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 1. Entrada y Registro */}
        <Route path="/" element={<Auth />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/terms" element={<Terms />} />

        {/* 2. Rutas Privadas (Paneles) */}
        <Route path="/dashboard" element={<Dashboard />} />       
        <Route path="/client-profile" element={<ClientProfile />} /> 

        {/* 3. Rutas Públicas */}
        <Route path="/home" element={<Home />} />
        <Route path="/results" element={<Results />} />
        
        {/* 4. Rutas Dinámicas y Educación */}
        <Route path="/profile/:id" element={<ProfileP />} /> 
        <Route path="/academy" element={<Academy />} />      
        
        {/* 5. NUEVA RUTA DE PLANES (Si falta esto, sale gris) */}
        <Route path="/plans" element={<Plans />} />
      </Routes>
    </BrowserRouter>
  );
}