import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  ResponsiveContainer,
  PieChart, Pie, Cell, Tooltip
} from 'recharts';
import SudokuGame from './components/SudokuGame';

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
  const [activityLog, setActivityLog] = useState([]);
  const [headlines, setHeadlines] = useState([]);
  const [newsLoading, setNewsLoading] = useState(true);

  const userId = localStorage.getItem('userId');
  const COLORS = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#f44336', '#00BCD4', '#E91E63', '#8BC34A'];
  const NEWS_API_KEY = '440685cd0eb5d0777b3710d806c59cec';

  useEffect(() => {
    fetchData();
    fetchHeadlines();
  }, []);

  const fetchHeadlines = async () => {
    try {
      const response = await axios.get(`https://gnews.io/api/v4/top-headlines?category=general&lang=en&country=in&max=5&apikey=${NEWS_API_KEY}`);
      if (response.data && response.data.articles) {
        setHeadlines(response.data.articles);
      } else {
        setHeadlines([
          { title: "BBC News: Latest world news updates", url: "https://www.bbc.com/news" },
          { title: "CNN: Breaking news from around the world", url: "https://edition.cnn.com" },
          { title: "The Guardian: Top stories today", url: "https://www.theguardian.com/international" },
          { title: "Reuters: Global news coverage", url: "https://www.reuters.com" },
          { title: "Al Jazeera: News from Asia and beyond", url: "https://www.aljazeera.com" }
        ]);
      }
    } catch (error) {
      setHeadlines([
        { title: "BBC News: World headlines", url: "https://www.bbc.com/news" },
        { title: "CNN International: Breaking news", url: "https://edition.cnn.com" },
        { title: "The Guardian: Latest stories", url: "https://www.theguardian.com/international" },
        { title: "Reuters: Global coverage", url: "https://www.reuters.com" },
        { title: "Al Jazeera: News today", url: "https://www.aljazeera.com" }
      ]);
    } finally {
      setNewsLoading(false);
    }
  };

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
      
      // Show ALL recent activities (no limit)
      const recent = [...resources]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map(r => ({
          ...r,
          timeAgo: getTimeAgo(new Date(r.createdAt)),
          type: r.type
        }));
      
      const borrowedItems = resources.filter(r => r.borrowedBy === userId && r.expectedReturnDate);
      const urgentItems = borrowedItems.filter(item => {
        const daysLeft = Math.ceil((new Date(item.expectedReturnDate) - new Date()) / (1000 * 60 * 60 * 24));
        return daysLeft <= 3;
      }).map(item => ({
        ...item,
        daysLeft: Math.ceil((new Date(item.expectedReturnDate) - new Date()) / (1000 * 60 * 60 * 24))
      }));
      setDueItems(urgentItems);
      
      setStats({
        totalResources: resources.length,
        availableResources: available,
        borrowedResources: borrowed,
        myResources: myResourcesCount,
        myBorrowed: myBorrowedCount,
        categories: categoryCount,
        recentActivity: recent
      });
      
      setActivityLog(recent);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000);
    if (seconds < 60) return `${seconds} seconds ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} minutes ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    return `${days} days ago`;
  };

  const navigateToNews = () => {
    const buttons = document.querySelectorAll('button');
    for (let btn of buttons) {
      if (btn.textContent.includes('📰 News')) {
        btn.click();
        break;
      }
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <div className="loader" style={{
          width: '50px',
          height: '50px',
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #667eea',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
      </div>
    );
  }

  const categoryData = Object.entries(stats.categories).map(([name, value]) => ({ name, value }));

  return (
    <div className="page-transition" style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
      
      {/* Welcome Header */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '24px',
        padding: '30px',
        marginBottom: '25px',
        color: 'white',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '700' }}>
            Welcome back, {user?.name}! 👋
          </h1>
          <p style={{ margin: '10px 0 0 0', opacity: 0.9 }}>
            Here's your platform overview and analytics
          </p>
        </div>
        <div style={{ position: 'absolute', top: -50, right: -50, width: '200px', height: '200px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: -30, left: -30, width: '150px', height: '150px', background: 'rgba(255,255,255,0.08)', borderRadius: '50%' }} />
      </div>

      {/* Due Soon Alerts */}
      {dueItems.length > 0 && (
        <div style={{
          background: 'linear-gradient(135deg, #FF9800 0%, #f44336 100%)',
          borderRadius: '16px',
          padding: '15px 20px',
          marginBottom: '25px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '24px' }}>⚠️</span>
            <span style={{ color: 'white', fontWeight: '500' }}>You have {dueItems.length} item(s) due within 3 days!</span>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            {dueItems.slice(0, 2).map(item => (
              <span key={item._id} style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', color: 'white' }}>
                {item.title} - {item.daysLeft} day{item.daysLeft !== 1 ? 's' : ''} left
              </span>
            ))}
            {dueItems.length > 2 && (
              <span style={{ background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', color: 'white' }}>
                +{dueItems.length - 2} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Stats Cards Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        <div className="dashboard-card" style={{ background: '#1a1a3a', borderRadius: '20px', padding: '20px', textAlign: 'center', transition: 'all 0.3s ease', boxShadow: '0 4px 20px rgba(0,0,0,0.3)', borderTop: '4px solid #667eea', border: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: '40px', marginBottom: '10px' }}>📚</div>
          <div style={{ fontSize: '36px', fontWeight: '800', background: 'linear-gradient(135deg, #667eea, #667eeadd)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: '5px 0' }}>{stats.totalResources}</div>
          <div style={{ color: 'rgba(255,255,255,0.7)', fontWeight: '500', fontSize: '14px' }}>Total Resources</div>
        </div>
        <div className="dashboard-card" style={{ background: '#1a1a3a', borderRadius: '20px', padding: '20px', textAlign: 'center', transition: 'all 0.3s ease', boxShadow: '0 4px 20px rgba(0,0,0,0.3)', borderTop: '4px solid #4CAF50', border: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: '40px', marginBottom: '10px' }}>✅</div>
          <div style={{ fontSize: '36px', fontWeight: '800', background: 'linear-gradient(135deg, #4CAF50, #4CAF50dd)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: '5px 0' }}>{stats.availableResources}</div>
          <div style={{ color: 'rgba(255,255,255,0.7)', fontWeight: '500', fontSize: '14px' }}>Available Now</div>
        </div>
        <div className="dashboard-card" style={{ background: '#1a1a3a', borderRadius: '20px', padding: '20px', textAlign: 'center', transition: 'all 0.3s ease', boxShadow: '0 4px 20px rgba(0,0,0,0.3)', borderTop: '4px solid #FF9800', border: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: '40px', marginBottom: '10px' }}>📖</div>
          <div style={{ fontSize: '36px', fontWeight: '800', background: 'linear-gradient(135deg, #FF9800, #FF9800dd)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: '5px 0' }}>{stats.borrowedResources}</div>
          <div style={{ color: 'rgba(255,255,255,0.7)', fontWeight: '500', fontSize: '14px' }}>Currently Borrowed</div>
        </div>
        <div className="dashboard-card" style={{ background: '#1a1a3a', borderRadius: '20px', padding: '20px', textAlign: 'center', transition: 'all 0.3s ease', boxShadow: '0 4px 20px rgba(0,0,0,0.3)', borderTop: '4px solid #9C27B0', border: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: '40px', marginBottom: '10px' }}>👤</div>
          <div style={{ fontSize: '36px', fontWeight: '800', background: 'linear-gradient(135deg, #9C27B0, #9C27B0dd)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: '5px 0' }}>{stats.myResources}</div>
          <div style={{ color: 'rgba(255,255,255,0.7)', fontWeight: '500', fontSize: '14px' }}>Your Resources</div>
        </div>
        <div className="dashboard-card" style={{ background: '#1a1a3a', borderRadius: '20px', padding: '20px', textAlign: 'center', transition: 'all 0.3s ease', boxShadow: '0 4px 20px rgba(0,0,0,0.3)', borderTop: '4px solid #E91E63', border: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: '40px', marginBottom: '10px' }}>📦</div>
          <div style={{ fontSize: '36px', fontWeight: '800', background: 'linear-gradient(135deg, #E91E63, #E91E63dd)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: '5px 0' }}>{stats.myBorrowed}</div>
          <div style={{ color: 'rgba(255,255,255,0.7)', fontWeight: '500', fontSize: '14px' }}>You've Borrowed</div>
        </div>
      </div>

      {/* Pie Chart with Legend */}
      <div style={{
        background: '#1a1a3a',
        borderRadius: '20px',
        padding: '20px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
        border: '1px solid rgba(255,255,255,0.1)',
        marginBottom: '30px'
      }}>
        <h3 style={{ margin: '0 0 20px 0', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>📊</span> Resources by Category
        </h3>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center' }}>
          <div style={{ flex: '1', minWidth: '200px' }}>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="#1a1a3a" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1a1a3a', border: 'none', color: 'white', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div style={{ flex: '1', minWidth: '180px' }}>
            <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '15px', border: '1px solid rgba(255,255,255,0.08)' }}>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '12px', marginBottom: '12px', fontWeight: '500' }}>📋 Category Breakdown</p>
              {categoryData.map((entry, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', padding: '5px 8px', borderRadius: '8px', background: 'rgba(255,255,255,0.02)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '16px', height: '16px', backgroundColor: COLORS[index % COLORS.length], borderRadius: '4px' }} />
                    <span style={{ color: 'white', fontSize: '13px', fontWeight: '500' }}>{entry.name}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <span style={{ color: '#667eea', fontSize: '16px', fontWeight: '700' }}>{entry.value}</span>
                    <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>({((entry.value / stats.totalResources) * 100).toFixed(0)}%)</span>
                  </div>
                </div>
              ))}
              <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12px', fontWeight: '500' }}>📊 Total Resources</span>
                <span style={{ color: '#4CAF50', fontSize: '18px', fontWeight: '700' }}>{stats.totalResources}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Headlines Widget */}
      <div style={{
        background: 'linear-gradient(135deg, #1a1a3a 0%, #16213e 100%)',
        borderRadius: '20px',
        padding: '20px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
        border: '1px solid rgba(102,126,234,0.3)',
        marginBottom: '30px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 style={{ margin: 0, color: 'white', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '18px' }}>
              <span style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '8px', borderRadius: '12px' }}>📰</span>
              Today's Top Headlines
            </h3>
            <p style={{ margin: '5px 0 0 0', color: 'rgba(255,255,255,0.5)', fontSize: '11px' }}>Latest news from around the world</p>
          </div>
          <button onClick={navigateToNews} style={{ padding: '8px 24px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: '50px', cursor: 'pointer', fontSize: '13px', fontWeight: '500' }}>📖 Read More News →</button>
        </div>
        
        <div style={{ flex: 1 }}>
          {headlines.map((headline, idx) => (
            <div key={idx} style={{ padding: '12px 12px', marginBottom: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s ease', border: '1px solid transparent' }}
              onClick={() => window.open(headline.url, '_blank')}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(102,126,234,0.1)'; e.currentTarget.style.borderColor = 'rgba(102,126,234,0.3)'; e.currentTarget.style.transform = 'translateX(5px)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.transform = 'translateX(0)'; }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{ minWidth: '28px', height: '28px', background: `linear-gradient(135deg, ${idx === 0 ? '#FFD700' : idx === 1 ? '#C0C0C0' : idx === 2 ? '#CD7F32' : '#667eea'}, ${idx === 0 ? '#FFA500' : idx === 1 ? '#A9A9A9' : idx === 2 ? '#8B6914' : '#764ba2'})`, borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold', color: idx < 3 ? '#1a1a3a' : 'white' }}>{idx + 1}</div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, color: 'white', fontSize: '13px', lineHeight: '1.45', fontWeight: idx < 3 ? '500' : '400' }}>{headline.title.length > 90 ? headline.title.substring(0, 90) + '...' : headline.title}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                    <span style={{ fontSize: '10px', color: '#667eea' }}>🔗 Click to read</span>
                    <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>•</span>
                    <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>{idx === 0 ? 'Trending' : idx === 1 ? 'Popular' : 'Latest'}</span>
                  </div>
                </div>
                <div style={{ fontSize: '20px', opacity: 0.4 }}>↗</div>
              </div>
            </div>
          ))}
        </div>
        
        <div style={{ marginTop: '15px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '10px' }}>📡 Live feed • Updated daily</span>
          <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '10px' }}>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </div>

      {/* Recent Activity & Sudoku - Full height matching */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '25px', marginBottom: '30px', alignItems: 'stretch' }}>
        
        {/* Recent Activity - Full height */}
        <div style={{
          background: '#1a1a3a',
          borderRadius: '20px',
          padding: '20px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
          border: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          flexDirection: 'column',
          height: '100%'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
            <h3 style={{ margin: 0, color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span>🕐</span> Recent Activity
            </h3>
            <button
              onClick={() => {
                const buttons = document.querySelectorAll('button');
                for (let btn of buttons) {
                  if (btn.textContent.includes('📚 Resources')) {
                    btn.click();
                    break;
                  }
                }
              }}
              style={{
                padding: '6px 16px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '20px',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: '500',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              📚 View All Resources →
            </button>
          </div>
          
          {activityLog.length === 0 ? (
            <p style={{ color: 'rgba(255,255,255,0.6)', textAlign: 'center', padding: '40px' }}>No recent activity</p>
          ) : (
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {activityLog.map((activity, idx) => {
                const isPhysical = activity.type === 'Physical';
                const showStatus = isPhysical;
                
                return (
                  <div key={idx} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 0',
                    borderBottom: idx < activityLog.length - 1 ? '1px solid rgba(255,255,255,0.1)' : 'none'
                  }}>
                    <div style={{
                      width: '40px',
                      height: '40px',
                      background: isPhysical ? 'rgba(76,175,80,0.2)' : 'rgba(33,150,243,0.2)',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '20px'
                    }}>
                      {isPhysical ? '📦' : '💾'}
                    </div>
                    
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '500', color: 'white' }}>{activity.title}</div>
                      <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>
                        {activity.availability ? 'Added by ' : 'Borrowed by '} {activity.ownerName} • {activity.timeAgo}
                      </div>
                    </div>
                    
                    {showStatus ? (
                      <div style={{
                        background: activity.availability ? '#4CAF50' : '#FF9800',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '11px',
                        color: 'white'
                      }}>
                        {activity.availability ? 'Available' : 'Borrowed'}
                      </div>
                    ) : (
                      <div style={{
                        background: '#2196F3',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '11px',
                        color: 'white'
                      }}>
                        Digital
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <SudokuGame />
      </div>

      {/* Quick Insights */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
        <div style={{ background: '#1a1a3a', borderRadius: '16px', padding: '20px', border: '1px solid rgba(102,126,234,0.3)' }}>
          <div style={{ fontSize: '28px', marginBottom: '10px' }}>📊</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#667eea' }}>{((stats.availableResources / stats.totalResources) * 100).toFixed(1)}%</div>
          <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px' }}>Resources Available Rate</div>
        </div>
        <div style={{ background: '#1a1a3a', borderRadius: '16px', padding: '20px', border: '1px solid rgba(76,175,80,0.3)' }}>
          <div style={{ fontSize: '28px', marginBottom: '10px' }}>👥</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#4CAF50' }}>{stats.totalResources > 0 ? Math.round((stats.myResources / stats.totalResources) * 100) : 0}%</div>
          <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px' }}>Your Contribution Share</div>
        </div>
        <div style={{ background: '#1a1a3a', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,152,0,0.3)' }}>
          <div style={{ fontSize: '28px', marginBottom: '10px' }}>⚡</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#FF9800' }}>{stats.borrowedResources}</div>
          <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px' }}>Active Borrowings</div>
        </div>
        <div style={{ background: '#1a1a3a', borderRadius: '16px', padding: '20px', border: '1px solid rgba(156,39,176,0.3)' }}>
          <div style={{ fontSize: '28px', marginBottom: '10px' }}>🏆</div>
          <div style={{ fontSize: '24px', fontWeight: '700', color: '#9C27B0' }}>{stats.categories ? Object.keys(stats.categories).length : 0}</div>
          <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px' }}>Active Categories</div>
        </div>
      </div>

      <style>
        {`
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
          .dashboard-card { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
          .dashboard-card:hover { transform: translateY(-5px); box-shadow: 0 12px 30px rgba(0,0,0,0.3); }
        `}
      </style>
    </div>
  );
}

export default Dashboard;