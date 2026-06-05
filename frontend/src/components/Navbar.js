import React from 'react';

function Navbar({ currentPage, setCurrentPage, user, onLogout }) {
  const navItems = [
    { id: 'dashboard', label: '📊 Dashboard' },
    { id: 'resources', label: '📚 Resources' },
    { id: 'leaderboard', label: '🏆 Leaderboard' },
    { id: 'profile', label: '👤 Profile' },
    { id: 'chat', label: '💬 Chat' },
    { id: 'news', label: '📰 News' }
  ];

  if (user?.email === 'devesh@gmail.com') {
    navItems.push({ id: 'admin', label: '👑 Admin' });
  }

  return (
    <nav style={{
      background: 'rgba(15, 15, 35, 0.8)',
      backdropFilter: 'blur(15px)',
      padding: '15px 25px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '15px',
      borderBottom: '1px solid rgba(255,255,255,0.1)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => setCurrentPage('dashboard')}>
        <div style={{
          width: '40px',
          height: '40px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '22px'
        }}>
          🎓
        </div>
        <h2 style={{ margin: 0, color: 'white', fontSize: '20px' }}>
          Campus Share
        </h2>
      </div>
      
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id)}
            style={{
              padding: '8px 18px',
              background: currentPage === item.id 
                ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                : 'transparent',
              color: currentPage === item.id ? 'white' : 'rgba(255,255,255,0.8)',
              border: 'none',
              borderRadius: '50px',
              cursor: 'pointer',
              fontWeight: '500',
              fontSize: '14px',
              transition: 'all 0.3s ease'
            }}
          >
            {item.label}
          </button>
        ))}
        
        <span style={{ color: 'white', marginLeft: '10px', fontSize: '14px' }}>
          👋 {user?.name}
        </span>
        
        <button
          onClick={onLogout}
          style={{
            padding: '8px 18px',
            background: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '50px',
            cursor: 'pointer',
            fontWeight: '500',
            fontSize: '14px'
          }}
        >
          🚪 Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;