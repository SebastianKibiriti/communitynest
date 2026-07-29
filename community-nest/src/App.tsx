import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage, RegisterPage } from './components/auth';
import { DemoPage } from './components/DemoPage';
import './App.css';

function App() {
  const handleAuthSuccess = () => {
    console.log('Authentication successful!');
    // In a real app, this would redirect to the dashboard
  };

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route 
            path="/demo" 
            element={<DemoPage />} 
          />
          <Route 
            path="/login" 
            element={<LoginPage onLoginSuccess={handleAuthSuccess} />} 
          />
          <Route 
            path="/register" 
            element={<RegisterPage onRegistrationSuccess={handleAuthSuccess} />} 
          />
          <Route 
            path="/" 
            element={<Navigate to="/demo" replace />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
