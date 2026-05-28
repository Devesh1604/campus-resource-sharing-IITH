import React from 'react';

function Navbar({ currentPage, setCurrentPage, user, onLogout }) {
  const navItems = [
    { id: 'dashboard', label: '📊 Dashboard' },
    { id: 'resources', label: '📚 Resources' },
    { id: 'leaderboard', label: '🏆 Leaderboard' },
    { id: 'profile', label: '👤 Profile' },
    { id: 'chat', label: '💬 Chat' }
  ];

  if (user?.email === 'devesh@gmail.com') {
    navItems.push({ id: 'admin', label: '👑 Admin' });
  }

  return (
    <nav style={{
      backgroundColor: '#4CAF50',
      padding: '15px 20px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '10px'
    }}>
      <h2 style={{ margin: 0, color: 'white', cursor: 'pointer' }} onClick={() => setCurrentPage('dashboard')}>
        🎓 Campus Resource Sharing
      </h2>
      
      <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id)}
            style={{
              padding: '8px 16px',
              backgroundColor: currentPage === item.id ? '#fff' : 'transparent',
              color: currentPage === item.id ? '#4CAF50' : 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            {item.label}
          </button>
        ))}
        
        <span style={{ color: 'white', marginLeft: '10px' }}>
          Welcome, {user?.name}!
        </span>
        
        <button
          onClick={onLogout}
          style={{
            padding: '8px 16px',
            backgroundColor: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;