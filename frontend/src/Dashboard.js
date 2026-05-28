import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Dashboard({ user }) {
  const [stats, setStats] = useState({
    totalResources: 0,
    availableResources: 0,
    borrowedResources: 0,
    myResources: 0,
    myBorrowed: 0,
    categories: {},
    recentActivity: []
  });
  const [dueItems, setDueItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const userId = localStorage.getItem('userId');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const resourcesRes = await axios.get('http://localhost:5000/api/resources/all');
      const resources = resourcesRes.data;
      
      const available = resources.filter(r => r.availability === true).length;
      const borrowed = resources.filter(r => r.availability === false).length;
      const myResourcesCount = resources.filter(r => r.owner === userId).length;
      const myBorrowedCount = resources.filter(r => r.borrowedBy === userId).length;
      
      const categoryCount = {};
      resources.forEach(resource => {
        const cat = resource.category;
        categoryCount[cat] = (categoryCount[cat] || 0) + 1;
      });
      
      const recentActivity = [...resources]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
      
      setStats({
        totalResources: resources.length,
        availableResources: available,
        borrowedResources: borrowed,
        myResources: myResourcesCount,
        myBorrowed: myBorrowedCount,
        categories: categoryCount,
        recentActivity: recentActivity
      });

      // Calculate due items
      const borrowedItems = resources.filter(r => r.borrowedBy === userId);
      const urgentItems = borrowedItems.filter(item => {
        if (!item.returnDate) return false;
        const daysLeft = Math.ceil((new Date(item.returnDate) - new Date()) / (1000 * 60 * 60 * 24));
        return daysLeft <= 3;
      });
      setDueItems(urgentItems);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDueDateStatus = (returnDate) => {
    if (!returnDate) return null;
    const today = new Date();
    const due = new Date(returnDate);
    const daysLeft = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    return daysLeft;
  };

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div className="loader" style={{
          width: '50px',
          height: '50px',
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #667eea',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          margin: '0 auto 20px auto'
        }} />
        <p style={{ color: '#667eea' }}>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="page-transition" style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      {/* Welcome Section with Gradient */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '30px',
        borderRadius: '20px',
        marginBottom: '30px',
        color: 'white',
        textAlign: 'center'
      }}>
        <h1 style={{ margin: 0, fontSize: '28px' }}>Welcome back, {user?.name}! 🎉</h1>
        <p style={{ margin: '10px 0 0 0', opacity: 0.9 }}>Here's what's happening on Campus Resource Sharing Platform</p>
      </div>

      {/* Due Soon Reminders */}
      {dueItems.length > 0 && (
        <div style={{
          background: 'linear-gradient(135deg, #FF9800 0%, #F44336 100%)',
          borderRadius: '20px',
          padding: '20px',
          marginBottom: '30px',
          color: 'white'
        }}>
          <h3 style={{ margin: '0 0 15px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span>⚠️</span> Due Soon Reminders
          </h3>
          {dueItems.map(item => {
            const daysLeft = getDueDateStatus(item.returnDate);
            return (
              <div key={item._id} style={{
                padding: '10px',
                backgroundColor: 'rgba(255,255,255,0.2)',
                borderRadius: '10px',
                marginBottom: '10px'
              }}>
                <strong>{item.title}</strong> - Due in {daysLeft} day{daysLeft !== 1 ? 's' : ''}
              </div>
            );
          })}
        </div>
      )}
      
      {/* Statistics Cards - Modern Design */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        <div className="dashboard-card" style={{
          background: 'white',
          borderRadius: '20px',
          padding: '25px',
          textAlign: 'center',
          transition: 'all 0.3s ease',
          cursor: 'pointer',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '45px', marginBottom: '10px' }}>📚</div>
          <div style={{
            fontSize: '42px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: '10px 0'
          }}>{stats.totalResources}</div>
          <div style={{ color: '#666', fontWeight: '500' }}>Total Resources</div>
        </div>
        
        <div className="dashboard-card" style={{
          background: 'white',
          borderRadius: '20px',
          padding: '25px',
          textAlign: 'center',
          transition: 'all 0.3s ease',
          cursor: 'pointer',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '45px', marginBottom: '10px' }}>✅</div>
          <div style={{
            fontSize: '42px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: '10px 0'
          }}>{stats.availableResources}</div>
          <div style={{ color: '#666', fontWeight: '500' }}>Available Now</div>
        </div>
        
        <div className="dashboard-card" style={{
          background: 'white',
          borderRadius: '20px',
          padding: '25px',
          textAlign: 'center',
          transition: 'all 0.3s ease',
          cursor: 'pointer',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '45px', marginBottom: '10px' }}>📖</div>
          <div style={{
            fontSize: '42px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #FF9800 0%, #FF5722 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: '10px 0'
          }}>{stats.borrowedResources}</div>
          <div style={{ color: '#666', fontWeight: '500' }}>Currently Borrowed</div>
        </div>
        
        <div className="dashboard-card" style={{
          background: 'white',
          borderRadius: '20px',
          padding: '25px',
          textAlign: 'center',
          transition: 'all 0.3s ease',
          cursor: 'pointer',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '45px', marginBottom: '10px' }}>👤</div>
          <div style={{
            fontSize: '42px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #9C27B0 0%, #E91E63 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: '10px 0'
          }}>{stats.myResources}</div>
          <div style={{ color: '#666', fontWeight: '500' }}>Your Resources</div>
        </div>
        
        <div className="dashboard-card" style={{
          background: 'white',
          borderRadius: '20px',
          padding: '25px',
          textAlign: 'center',
          transition: 'all 0.3s ease',
          cursor: 'pointer',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '45px', marginBottom: '10px' }}>📦</div>
          <div style={{
            fontSize: '42px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #00BCD4 0%, #2196F3 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            margin: '10px 0'
          }}>{stats.myBorrowed}</div>
          <div style={{ color: '#666', fontWeight: '500' }}>You've Borrowed</div>
        </div>
      </div>
      
      {/* Categories Section - Modern Design */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '25px',
        marginBottom: '30px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ margin: '0 0 20px 0', color: '#333', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>📊</span> Resources by Category
        </h3>
        {Object.keys(stats.categories).length === 0 ? (
          <p>No categories yet</p>
        ) : (
          <div>
            {Object.entries(stats.categories).map(([category, count]) => (
              <div key={category} style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontWeight: '500' }}>{category}</span>
                  <span style={{ fontWeight: 'bold', color: '#667eea' }}>{count}</span>
                </div>
                <div style={{
                  backgroundColor: '#f0f0f0',
                  borderRadius: '10px',
                  height: '12px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                    width: `${(count / stats.totalResources) * 100}%`,
                    height: '100%',
                    borderRadius: '10px',
                    transition: 'width 0.5s ease'
                  }}></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Recent Activity */}
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '25px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ margin: '0 0 20px 0', color: '#333', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>🕐</span> Recent Activity
        </h3>
        {stats.recentActivity.length === 0 ? (
          <p>No recent activity</p>
        ) : (
          <div>
            {stats.recentActivity.map((resource) => (
              <div key={resource._id} style={{
                padding: '12px',
                borderBottom: '1px solid #eee',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                transition: 'background 0.3s ease',
                borderRadius: '10px'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9f9f9'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <div>
                  <strong>{resource.title}</strong>
                  <span style={{ marginLeft: '10px', fontSize: '12px', color: '#666' }}>
                    ({resource.category})
                  </span>
                </div>
                <div>
                  <span style={{
                    background: resource.availability ? '#e8f5e9' : '#fff3e0',
                    color: resource.availability ? '#4CAF50' : '#FF9800',
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: '500'
                  }}>
                    {resource.availability ? 'Available' : 'Borrowed'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add keyframe animation for loader */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}

export default Dashboard;