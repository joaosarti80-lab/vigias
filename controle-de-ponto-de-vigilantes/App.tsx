
import React, { useState, useCallback } from 'react';
import LoginScreen from './components/LoginScreen';
import AdminDashboard from './components/AdminDashboard';

function App() {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  const handleLogin = useCallback(() => {
    setIsAdminLoggedIn(true);
  }, []);

  const handleLogout = useCallback(() => {
    setIsAdminLoggedIn(false);
  }, []);

  return (
    <div className="min-h-screen">
      {isAdminLoggedIn ? (
        <AdminDashboard onLogout={handleLogout} />
      ) : (
        <LoginScreen onLogin={handleLogin} />
      )}
    </div>
  );
}

export default App;
