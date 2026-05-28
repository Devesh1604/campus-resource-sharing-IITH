import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Admin({ user }) {
  const [users, setUsers] = useState([]);
  const [resources, setResources] = useState([]);
  const [activeTab, setActiveTab] = useState('users');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const userId = localStorage.getItem('userId');
  
  // Check if user is admin (you can set admin emails here)
  const isAdmin = user?.email === 'devesh@gmail.com' || user?.email === 'admin@campus.edu';

  useEffect(() => {
    if (isAdmin) {
      fetchData();
    }
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, resourcesRes] = await Promise.all([
        axios.get('http://localhost:5000/api/users'),
        axios.get('http://localhost:5000/api/resources/all')
      ]);
      setUsers(usersRes.data);
      setResources(resourcesRes.data);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This will also delete all their resources.')) {
      try {
        await axios.delete(`http://localhost:5000/api/admin/users/${userId}`);
        setMessage('User deleted successfully!');
        fetchData();
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        setMessage('Error deleting user');
        console.error(error);
      }
    }
  };

  const deleteResource = async (resourceId) => {
    if (window.confirm('Are you sure you want to delete this resource?')) {
      try {
        await axios.delete(`http://localhost:5000/api/resources/${resourceId}`);
        setMessage('Resource deleted successfully!');
        fetchData();
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        setMessage('Error deleting resource');
        console.error(error);
      }
    }
  };

  const makeAdmin = async (userId) => {
    try {
      await axios.put(`http://localhost:5000/api/admin/make-admin/${userId}`);
      setMessage('User promoted to admin!');
      fetchData();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error promoting user');
      console.error(error);
    }
  };

  if (!isAdmin) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <h2>⛔ Access Denied</h2>
        <p>You don't have permission to access the admin panel.</p>
        <p>Only administrators can access this page.</p>
      </div>
    );
  }

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Loading admin panel...</div>;
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <h1 style={{ marginBottom: '10px', color: '#333' }}>👑 Admin Panel</h1>
      <p style={{ marginBottom: '20px', color: '#666' }}>Manage users and resources</p>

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

      {/* Admin Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
          textAlign: 'center',
          borderTop: '4px solid #2196F3'
        }}>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#2196F3' }}>{users.length}</div>
          <div style={{ color: '#666' }}>Total Users</div>
        </div>
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
          textAlign: 'center',
          borderTop: '4px solid #4CAF50'
        }}>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#4CAF50' }}>{resources.length}</div>
          <div style={{ color: '#666' }}>Total Resources</div>
        </div>
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
          textAlign: 'center',
          borderTop: '4px solid #FF9800'
        }}>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#FF9800' }}>
            {resources.filter(r => !r.availability).length}
          </div>
          <div style={{ color: '#666' }}>Borrowed Items</div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', borderBottom: '1px solid #ddd' }}>
        <button
          onClick={() => setActiveTab('users')}
          style={{
            padding: '10px 20px',
            backgroundColor: activeTab === 'users' ? '#4CAF50' : 'transparent',
            color: activeTab === 'users' ? 'white' : '#333',
            border: 'none',
            cursor: 'pointer',
            borderRadius: '5px 5px 0 0'
          }}
        >
          👥 Manage Users ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('resources')}
          style={{
            padding: '10px 20px',
            backgroundColor: activeTab === 'resources' ? '#4CAF50' : 'transparent',
            color: activeTab === 'resources' ? 'white' : '#333',
            border: 'none',
            cursor: 'pointer',
            borderRadius: '5px 5px 0 0'
          }}
        >
          📚 Manage Resources ({resources.length})
        </button>
      </div>

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div style={{
          backgroundColor: 'white',
          borderRadius: '10px',
          overflow: 'hidden',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f5f5f5' }}>
              <tr>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Name</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Email</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>User ID</th>
                <th style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #ddd' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '12px' }}>{u.name}</td>
                  <td style={{ padding: '12px' }}>{u.email}</td>
                  <td style={{ padding: '12px', fontSize: '12px', color: '#666' }}>{u._id}</td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    {u.email !== 'devesh@gmail.com' && (
                      <>
                        <button
                          onClick={() => makeAdmin(u._id)}
                          style={{
                            padding: '5px 10px',
                            backgroundColor: '#FF9800',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            marginRight: '5px'
                          }}
                        >
                          Make Admin
                        </button>
                        <button
                          onClick={() => deleteUser(u._id)}
                          style={{
                            padding: '5px 10px',
                            backgroundColor: '#f44336',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Delete
                        </button>
                      </>
                    )}
                    {u.email === 'devesh@gmail.com' && (
                      <span style={{ color: '#4CAF50', fontSize: '12px' }}>👑 Super Admin</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Resources Tab */}
      {activeTab === 'resources' && (
        <div style={{
          backgroundColor: 'white',
          borderRadius: '10px',
          overflow: 'hidden',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f5f5f5' }}>
              <tr>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Title</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Category</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #ddd' }}>Owner</th>
                <th style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #ddd' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #ddd' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {resources.map((r) => (
                <tr key={r._id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '12px' }}>{r.title}</td>
                  <td style={{ padding: '12px' }}>{r.category}</td>
                  <td style={{ padding: '12px' }}>{r.ownerName}</td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <span style={{
                      backgroundColor: r.availability ? '#e8f5e9' : '#fff3e0',
                      color: r.availability ? '#4CAF50' : '#FF9800',
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '12px'
                    }}>
                      {r.availability ? 'Available' : 'Borrowed'}
                    </span>
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <button
                      onClick={() => deleteResource(r._id)}
                      style={{
                        padding: '5px 10px',
                        backgroundColor: '#f44336',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Admin;