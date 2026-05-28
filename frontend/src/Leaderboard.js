import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Leaderboard() {
  const [topContributors, setTopContributors] = useState([]);
  const [mostBorrowed, setMostBorrowed] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [activeTab, setActiveTab] = useState('contributors');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboardData();
  }, []);

  const fetchLeaderboardData = async () => {
    setLoading(true);
    try {
      const [contributorsRes, borrowedRes, ratedRes] = await Promise.all([
        axios.get('http://localhost:5000/api/leaderboard/contributors'),
        axios.get('http://localhost:5000/api/leaderboard/most-borrowed'),
        axios.get('http://localhost:5000/api/leaderboard/top-rated')
      ]);
      setTopContributors(contributorsRes.data);
      setMostBorrowed(borrowedRes.data);
      setTopRated(ratedRes.data);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating) => {
    const fullStars = Math.round(rating);
    return '⭐'.repeat(fullStars) + '☆'.repeat(5 - fullStars);
  };

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Loading leaderboard...</div>;
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
      <h1 style={{ marginBottom: '20px', color: '#333' }}>🏆 Leaderboard</h1>
      
      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', borderBottom: '1px solid #ddd', flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveTab('contributors')}
          style={{
            padding: '10px 20px',
            backgroundColor: activeTab === 'contributors' ? '#4CAF50' : 'transparent',
            color: activeTab === 'contributors' ? 'white' : '#333',
            border: 'none',
            cursor: 'pointer',
            borderRadius: '5px 5px 0 0'
          }}
        >
          👑 Top Contributors
        </button>
        <button
          onClick={() => setActiveTab('borrowed')}
          style={{
            padding: '10px 20px',
            backgroundColor: activeTab === 'borrowed' ? '#4CAF50' : 'transparent',
            color: activeTab === 'borrowed' ? 'white' : '#333',
            border: 'none',
            cursor: 'pointer',
            borderRadius: '5px 5px 0 0'
          }}
        >
          📚 Most Borrowed
        </button>
        <button
          onClick={() => setActiveTab('rated')}
          style={{
            padding: '10px 20px',
            backgroundColor: activeTab === 'rated' ? '#4CAF50' : 'transparent',
            color: activeTab === 'rated' ? 'white' : '#333',
            border: 'none',
            cursor: 'pointer',
            borderRadius: '5px 5px 0 0'
          }}
        >
          ⭐ Top Rated
        </button>
      </div>

      {/* Top Contributors Tab */}
      {activeTab === 'contributors' && (
        <div>
          {topContributors.length === 0 ? (
            <p>No contributors yet. Share resources to get on the leaderboard!</p>
          ) : (
            <div>
              {topContributors.map((contributor, index) => (
                <div key={contributor.userId} style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '15px',
                  marginBottom: '10px',
                  backgroundColor: index < 3 ? '#fff3e0' : 'white',
                  borderRadius: '10px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  borderLeft: index === 0 ? '4px solid gold' : index === 1 ? '4px solid silver' : index === 2 ? '4px solid #cd7f32' : '4px solid #4CAF50'
                }}>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', width: '50px', textAlign: 'center' }}>
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}`}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 'bold', fontSize: '18px' }}>{contributor.name}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{contributor.email}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4CAF50' }}>{contributor.resourcesShared}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>resources shared</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Most Borrowed Tab */}
      {activeTab === 'borrowed' && (
        <div>
          {mostBorrowed.length === 0 ? (
            <p>No resources have been borrowed yet.</p>
          ) : (
            <div>
              {mostBorrowed.map((resource, index) => (
                <div key={resource.id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '15px',
                  marginBottom: '10px',
                  backgroundColor: 'white',
                  borderRadius: '10px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', width: '50px', textAlign: 'center' }}>#{index + 1}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 'bold', fontSize: '16px' }}>{resource.title}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{resource.category} • by {resource.ownerName}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#FF9800' }}>{resource.borrowCount}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>borrows</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Top Rated Tab */}
      {activeTab === 'rated' && (
        <div>
          {topRated.length === 0 ? (
            <p>No resources have been rated yet. Be the first to leave a review!</p>
          ) : (
            <div>
              {topRated.map((resource, index) => (
                <div key={resource._id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '15px',
                  marginBottom: '10px',
                  backgroundColor: 'white',
                  borderRadius: '10px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', width: '50px', textAlign: 'center' }}>#{index + 1}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 'bold', fontSize: '16px' }}>{resource.title}</div>
                    <div style={{ fontSize: '14px' }}>{renderStars(resource.averageRating)}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>{resource.totalReviews} review{resource.totalReviews !== 1 ? 's' : ''}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#9C27B0' }}>{resource.averageRating.toFixed(1)}</div>
                    <div style={{ fontSize: '12px', color: '#666' }}>⭐ average</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Leaderboard;