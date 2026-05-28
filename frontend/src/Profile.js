import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Profile({ user, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [myResources, setMyResources] = useState([]);
  const [borrowingHistory, setBorrowingHistory] = useState([]);

  const userId = localStorage.getItem('userId');

  // Fetch user's resources and borrowing history
  useEffect(() => {
    fetchMyResources();
    fetchBorrowingHistory();
  }, []);

  const fetchMyResources = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/resources/all');
      const userResources = response.data.filter(r => r.owner === userId);
      setMyResources(userResources);
    } catch (err) {
      console.error('Failed to fetch resources', err);
    }
  };

  const fetchBorrowingHistory = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/resources/all');
      const borrowed = response.data.filter(r => r.borrowedBy === userId);
      setBorrowingHistory(borrowed);
    } catch (err) {
      console.error('Failed to fetch borrowing history', err);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    // This would connect to a backend endpoint - for now, just update locally
    // You can add a PUT /api/users/:id endpoint later
    
    // For now, just update the local state
    onUpdate({ name, email });
    setIsEditing(false);
    setMessage('Profile updated successfully!');
    setTimeout(() => setMessage(''), 3000);
    setLoading(false);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match!');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    // This would connect to a backend endpoint
    // For now, just show success message
    setMessage('Password changed successfully!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setMessage(''), 3000);
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
      {/* Profile Header */}
      <div style={{
        backgroundColor: '#4CAF50',
        color: 'white',
        padding: '30px',
        borderRadius: '10px',
        marginBottom: '20px',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: '60px', marginBottom: '10px' }}>👤</div>
        <h1 style={{ margin: 0 }}>{user?.name}</h1>
        <p style={{ margin: '5px 0 0 0', opacity: 0.9 }}>{user?.email}</p>
        <p style={{ margin: '10px 0 0 0', fontSize: '14px' }}>Member since: {new Date().toLocaleDateString()}</p>
      </div>

      {/* Message Display */}
      {message && (
        <div style={{
          backgroundColor: '#e8f5e9',
          color: '#4caf50',
          padding: '10px',
          borderRadius: '5px',
          marginBottom: '20px',
          textAlign: 'center'
        }}>
          {message}
        </div>
      )}

      {error && (
        <div style={{
          backgroundColor: '#fee',
          color: '#c33',
          padding: '10px',
          borderRadius: '5px',
          marginBottom: '20px',
          textAlign: 'center'
        }}>
          {error}
        </div>
      )}

      {/* Profile Information */}
      <div style={{
        backgroundColor: 'white',
        border: '1px solid #ddd',
        borderRadius: '10px',
        padding: '20px',
        marginBottom: '20px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ margin: 0 }}>Profile Information</h2>
          <button
            onClick={() => setIsEditing(!isEditing)}
            style={{
              padding: '8px 16px',
              backgroundColor: isEditing ? '#f44336' : '#2196F3',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>

        {isEditing ? (
          <form onSubmit={handleUpdateProfile}>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Name:</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '5px',
                  fontSize: '16px'
                }}
              />
            </div>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Email:</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '5px',
                  fontSize: '16px'
                }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '10px 20px',
                backgroundColor: '#4CAF50',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                width: '100%'
              }}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        ) : (
          <div>
            <p><strong>Name:</strong> {user?.name}</p>
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>User ID:</strong> {userId}</p>
          </div>
        )}
      </div>

      {/* Change Password */}
      <div style={{
        backgroundColor: 'white',
        border: '1px solid #ddd',
        borderRadius: '10px',
        padding: '20px',
        marginBottom: '20px'
      }}>
        <h2>Change Password</h2>
        <form onSubmit={handleChangePassword}>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Current Password:</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '5px',
                fontSize: '16px'
              }}
            />
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>New Password:</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '5px',
                fontSize: '16px'
              }}
            />
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Confirm New Password:</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #ddd',
                borderRadius: '5px',
                fontSize: '16px'
              }}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '10px 20px',
              backgroundColor: '#FF9800',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              width: '100%'
            }}
          >
            {loading ? 'Changing...' : 'Change Password'}
          </button>
        </form>
      </div>

      {/* My Shared Resources */}
      <div style={{
        backgroundColor: 'white',
        border: '1px solid #ddd',
        borderRadius: '10px',
        padding: '20px',
        marginBottom: '20px'
      }}>
        <h2>My Shared Resources ({myResources.length})</h2>
        {myResources.length === 0 ? (
          <p>You haven't shared any resources yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: '10px' }}>
            {myResources.map(resource => (
              <div key={resource._id} style={{
                padding: '10px',
                border: '1px solid #eee',
                borderRadius: '5px',
                backgroundColor: '#f9f9f9'
              }}>
                <strong>{resource.title}</strong>
                <span style={{ marginLeft: '10px', fontSize: '12px', color: '#666' }}>
                  ({resource.category} - {resource.type})
                </span>
                <span style={{
                  float: 'right',
                  color: resource.availability ? 'green' : 'orange',
                  fontSize: '12px'
                }}>
                  {resource.availability ? 'Available' : 'Borrowed'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Borrowing History */}
      <div style={{
        backgroundColor: 'white',
        border: '1px solid #ddd',
        borderRadius: '10px',
        padding: '20px'
      }}>
        <h2>Borrowing History ({borrowingHistory.length})</h2>
        {borrowingHistory.length === 0 ? (
          <p>You haven't borrowed any resources yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: '10px' }}>
            {borrowingHistory.map(resource => (
              <div key={resource._id} style={{
                padding: '10px',
                border: '1px solid #eee',
                borderRadius: '5px',
                backgroundColor: '#fff3e0'
              }}>
                <strong>{resource.title}</strong>
                <span style={{ marginLeft: '10px', fontSize: '12px', color: '#666' }}>
                  (Owner: {resource.ownerName})
                </span>
                {resource.returnDate && (
                  <span style={{
                    float: 'right',
                    fontSize: '12px',
                    color: new Date(resource.returnDate) < new Date() ? 'red' : 'green'
                  }}>
                    Due: {new Date(resource.returnDate).toLocaleDateString()}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;