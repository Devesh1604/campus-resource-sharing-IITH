import React, { useState } from 'react';
import Login from './Login';
import Register from './Register';
import Resources from './Resources';
import Profile from './Profile';
import Dashboard from './Dashboard';
import AdvancedChat from './AdvancedChat';
import Leaderboard from './Leaderboard';
import Admin from './Admin';
import Navbar from './components/Navbar';
import AnimatedBackground from './components/AnimatedBackground';
import SparkleCursor from './components/SparkleCursor';
import './App.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showRegister, setShowRegister] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');

  const handleLogin = (user) => {
    setCurrentUser(user);
    setIsLoggedIn(true);
    setShowRegister(false);
    localStorage.setItem('userId', user.id);
    localStorage.setItem('userName', user.name);
    localStorage.setItem('userEmail', user.email);
  };

  const handleUpdateUser = (updatedUser) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('userName', updatedUser.name);
    localStorage.setItem('userEmail', updatedUser.email);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsLoggedIn(false);
    setShowRegister(false);
    setCurrentPage('dashboard');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
  };

  const handleSwitchToRegister = () => {
    setShowRegister(true);
  };

  const handleSwitchToLogin = () => {
    setShowRegister(false);
  };

  if (!isLoggedIn) {
    return showRegister ? (
      <Register onSwitchToLogin={handleSwitchToLogin} />
    ) : (
      <Login onLogin={handleLogin} onSwitchToRegister={handleSwitchToRegister} />
    );
  }

  return (
    <div className="App">
      <AnimatedBackground />
      <Navbar 
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        user={currentUser}
        onLogout={handleLogout}
      />
      
      <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
        {currentPage === 'dashboard' && <Dashboard user={currentUser} />}
        {currentPage === 'resources' && <Resources />}
        {currentPage === 'leaderboard' && <Leaderboard />}
        {currentPage === 'profile' && <Profile user={currentUser} onUpdate={handleUpdateUser} />}
        {currentPage === 'chat' && <AdvancedChat user={currentUser} />}
        {currentPage === 'admin' && <Admin user={currentUser} />}
      </div>
      
      <SparkleCursor />
    </div>
  );
}

export default App;