import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Chat from './pages/Chat';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Route for Login Page */}
        <Route path="/" element={<Login />} />
        
        {/* Route for Chat Dashboard */}
        <Route path="/chat" element={<Chat />} />
        
        {/* Fallback route - redirect to Login */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
