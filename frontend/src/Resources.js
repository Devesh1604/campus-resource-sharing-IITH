import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ReviewModal from './ReviewModal';
import ImageUpload from './ImageUpload';
import FileUpload from './FileUpload';
import SparkleCursor from './components/SparkleCursor';

function Resources() {
  const [resources, setResources] = useState([]);
  const [allResources, setAllResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [myBorrowed, setMyBorrowed] = useState([]);
  const [showMyBorrowed, setShowMyBorrowed] = useState(false);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedResource, setSelectedResource] = useState(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Books');
  const [type, setType] = useState('Physical');
  const [imageUrl, setImageUrl] = useState('');
  const [fileData, setFileData] = useState(null);
  const [expectedReturnDate, setExpectedReturnDate] = useState('');
  const [showForm, setShowForm] = useState(false);

  const userId = localStorage.getItem('userId');
  const userName = localStorage.getItem('userName');

  const fetchResources = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/resources');
      setAllResources(response.data);
      setResources(response.data);
      setError('');
    } catch (err) {
      setError('Failed to load resources');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyBorrowed = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/resources/all');
      const borrowed = response.data.filter(r => r.borrowedBy === userId);
      setMyBorrowed(borrowed);
    } catch (err) {
      console.error('Failed to load borrowed items', err);
    }
  };

  useEffect(() => {
    fetchResources();
    fetchMyBorrowed();
  }, []);

  useEffect(() => {
    let filtered = [...allResources];
    
    if (searchTerm) {
      filtered = filtered.filter(resource =>
        resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        resource.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(resource => resource.category === selectedCategory);
    }
    
    setResources(filtered);
  }, [searchTerm, selectedCategory, allResources]);

  const handleCreateResource = async (e) => {
    e.preventDefault();
    try {
      const resourceData = {
        title,
        description,
        category,
        type,
        ownerId: userId,
        ownerName: userName,
        imageUrl: imageUrl || null,
        expectedReturnDate: type === 'Physical' ? expectedReturnDate : null,
        fileUrl: type === 'Digital' && fileData ? fileData.fileUrl : null,
        fileName: type === 'Digital' && fileData ? fileData.fileName : null,
        fileType: type === 'Digital' && fileData ? fileData.fileType : null
      };
      
      const response = await axios.post('http://localhost:5000/api/resources', resourceData);
      alert(response.data.message);
      setTitle('');
      setDescription('');
      setCategory('Books');
      setType('Physical');
      setImageUrl('');
      setFileData(null);
      setExpectedReturnDate('');
      setShowForm(false);
      fetchResources();
    } catch (err) {
      alert('Error: ' + (err.response?.data?.error || 'Failed to create resource'));
    }
  };

  const handleBorrowOrDownload = async (resourceId) => {
    let returnDate = null;
    const resource = allResources.find(r => r._id === resourceId);
    
    if (resource.type === 'Physical') {
      returnDate = prompt('Enter expected return date (YYYY-MM-DD) or leave blank for 14 days from now:');
    }
    
    try {
      const response = await axios.put(`http://localhost:5000/api/resources/borrow/${resourceId}`, {
        userId: userId,
        userName: userName,
        expectedReturnDate: returnDate || null
      });
      
      if (response.data.isDigital && response.data.fileUrl) {
        window.open(response.data.fileUrl, '_blank');
        alert('Download started!');
      } else {
        alert(response.data.message);
      }
      fetchResources();
      fetchMyBorrowed();
    } catch (err) {
      alert('Error: ' + (err.response?.data?.error || 'Failed to process request'));
    }
  };

  const handleReturn = async (resourceId) => {
    if (window.confirm('Are you sure you want to return this resource?')) {
      try {
        const response = await axios.put(`http://localhost:5000/api/resources/return/${resourceId}`);
        alert(response.data.message);
        fetchResources();
        fetchMyBorrowed();
      } catch (err) {
        alert('Error: ' + (err.response?.data?.error || 'Failed to return resource'));
      }
    }
  };

  const handleDelete = async (resourceId) => {
    if (window.confirm('Are you sure you want to delete this resource? This cannot be undone.')) {
      try {
        const response = await axios.delete(`http://localhost:5000/api/resources/${resourceId}`);
        alert(response.data.message);
        fetchResources();
        fetchMyBorrowed();
      } catch (err) {
        alert('Error: ' + (err.response?.data?.error || 'Failed to delete resource'));
      }
    }
  };

  const openReviewModal = (resource) => {
    setSelectedResource(resource);
    setShowReviewModal(true);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
  };

  const renderStars = (rating) => {
    const fullStars = Math.round(rating);
    return '⭐'.repeat(fullStars) + '☆'.repeat(5 - fullStars);
  };

  const getDueDateStatus = (returnDate) => {
    if (!returnDate) return null;
    const today = new Date();
    const due = new Date(returnDate);
    const daysLeft = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    
    if (daysLeft < 0) {
      return { text: 'OVERDUE!', color: '#f44336', icon: '🔴' };
    } else if (daysLeft <= 3) {
      return { text: `Due in ${daysLeft} days`, color: '#FF9800', icon: '⚠️' };
    } else {
      return { text: `Due in ${daysLeft} days`, color: '#4CAF50', icon: '✅' };
    }
  };

  // Separate resources into Physical and Digital
  const physicalResources = resources.filter(r => r.type === 'Physical');
  const digitalResources = resources.filter(r => r.type === 'Digital');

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
        <p style={{ color: '#667eea' }}>Loading resources...</p>
      </div>
    );
  }

  return (
    <div className="page-transition" style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
      
      {/* Tab Buttons */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '30px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button
          onClick={() => setShowMyBorrowed(false)}
          style={{
            padding: '12px 30px',
            background: !showMyBorrowed 
              ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
              : 'rgba(255,255,255,0.15)',
            color: !showMyBorrowed ? 'white' : 'rgba(255,255,255,0.7)',
            border: 'none',
            borderRadius: '50px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '16px'
          }}
        >
          📚 Available Resources ({resources.length})
        </button>
        <button
          onClick={() => setShowMyBorrowed(true)}
          style={{
            padding: '12px 30px',
            background: showMyBorrowed 
              ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
              : 'rgba(255,255,255,0.15)',
            color: showMyBorrowed ? 'white' : 'rgba(255,255,255,0.7)',
            border: 'none',
            borderRadius: '50px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '16px'
          }}
        >
          📦 My Borrowed ({myBorrowed.length})
        </button>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            padding: '12px 30px',
            background: 'linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '50px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '16px'
          }}
        >
          {showForm ? '✖ Cancel' : '+ Share a Resource'}
        </button>
      </div>

      {/* Add Resource Form */}
      {showForm && (
        <div style={{
          background: 'rgba(20, 20, 50, 0.8)',
          backdropFilter: 'blur(15px)',
          borderRadius: '20px',
          padding: '25px',
          marginBottom: '30px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <h3 style={{ margin: '0 0 20px 0', color: 'white' }}>✨ Share a New Resource</h3>
          <form onSubmit={handleCreateResource}>
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={{ width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.1)', color: 'white' }}
            />
            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows="3"
              style={{ width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.1)', color: 'white' }}
            />
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ 
                  padding: '12px', 
                  borderRadius: '10px', 
                  border: '1px solid rgba(255,255,255,0.2)', 
                  background: '#1a1a3a', 
                  color: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="Books" style={{ background: '#1a1a3a', color: 'white' }}>📚 Books</option>
                <option value="Electronics" style={{ background: '#1a1a3a', color: 'white' }}>💻 Electronics</option>
                <option value="Lab Equipment" style={{ background: '#1a1a3a', color: 'white' }}>🔬 Lab Equipment</option>
                <option value="Study Notes" style={{ background: '#1a1a3a', color: 'white' }}>📝 Study Notes</option>
                <option value="Articles" style={{ background: '#1a1a3a', color: 'white' }}>📰 Articles</option>
                <option value="Other" style={{ background: '#1a1a3a', color: 'white' }}>📦 Other</option>
              </select>
              
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                style={{ 
                  padding: '12px', 
                  borderRadius: '10px', 
                  border: '1px solid rgba(255,255,255,0.2)', 
                  background: '#1a1a3a', 
                  color: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="Physical" style={{ background: '#1a1a3a', color: 'white' }}>📦 Physical</option>
                <option value="Digital" style={{ background: '#1a1a3a', color: 'white' }}>💾 Digital</option>
              </select>
            </div>
            
            <ImageUpload onImageUploaded={setImageUrl} currentImage={imageUrl} />
            
            {type === 'Digital' && (
              <FileUpload onFileUploaded={setFileData} />
            )}
            
            {type === 'Physical' && (
              <div style={{ marginBottom: '15px' }}>
                <label style={{ color: 'white', display: 'block', marginBottom: '5px' }}>📅 Expected Return Date (optional):</label>
                <input
                  type="date"
                  value={expectedReturnDate}
                  onChange={(e) => setExpectedReturnDate(e.target.value)}
                  style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.1)', color: 'white' }}
                />
                <small style={{ color: 'rgba(255,255,255,0.6)' }}>Leave blank for 14 days default</small>
              </div>
            )}
            
            <button type="submit" style={{
              width: '100%',
              padding: '12px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              marginTop: '15px'
            }}>
              🚀 Submit Resource
            </button>
          </form>
        </div>
      )}

      {/* Search and Filter Section - WITH FIXED CATEGORY DROPDOWN */}
      {!showMyBorrowed && (
        <div style={{
          background: 'rgba(20, 20, 50, 0.8)',
          backdropFilter: 'blur(15px)',
          borderRadius: '20px',
          padding: '25px',
          marginBottom: '30px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <h3 style={{ margin: '0 0 20px 0', color: 'white' }}>🔍 Search & Filter Resources</h3>
          
          <input
            type="text"
            placeholder="🔍 Search by title or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '14px 20px',
              marginBottom: '20px',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '50px',
              fontSize: '16px',
              transition: 'all 0.3s ease',
              backgroundColor: 'rgba(255,255,255,0.1)',
              color: 'white',
              outline: 'none'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#667eea';
              e.target.style.backgroundColor = 'rgba(255,255,255,0.15)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'rgba(255,255,255,0.2)';
              e.target.style.backgroundColor = 'rgba(255,255,255,0.1)';
            }}
          />
          
          <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              {/* Category Dropdown - FIXED */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{ 
                  padding: '10px 20px', 
                  borderRadius: '50px', 
                  border: '1px solid rgba(255,255,255,0.2)', 
                  background: '#1a1a3a', 
                  color: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="All" style={{ background: '#1a1a3a', color: 'white' }}>All Categories</option>
                <option value="Books" style={{ background: '#1a1a3a', color: 'white' }}>📚 Books</option>
                <option value="Electronics" style={{ background: '#1a1a3a', color: 'white' }}>💻 Electronics</option>
                <option value="Lab Equipment" style={{ background: '#1a1a3a', color: 'white' }}>🔬 Lab Equipment</option>
                <option value="Study Notes" style={{ background: '#1a1a3a', color: 'white' }}>📝 Study Notes</option>
                <option value="Articles" style={{ background: '#1a1a3a', color: 'white' }}>📰 Articles</option>
                <option value="Other" style={{ background: '#1a1a3a', color: 'white' }}>📦 Other</option>
              </select>
              
              <button
                onClick={clearFilters}
                style={{
                  padding: '10px 20px',
                  background: '#f44336',
                  color: 'white',
                  border: 'none',
                  borderRadius: '50px',
                  cursor: 'pointer'
                }}
              >
                ✖ Clear Filters
              </button>
            </div>
            
            <span style={{
              padding: '8px 20px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              borderRadius: '50px',
              fontSize: '14px'
            }}>
              Found {resources.length} resource(s)
            </span>
          </div>
        </div>
      )}

      {error && <p style={{ color: '#ff6b6b' }}>{error}</p>}

      {/* Available Resources View - Separate Physical and Digital Columns */}
      {!showMyBorrowed && (
        <>
          {resources.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '50px',
              background: 'rgba(20,20,50,0.8)',
              backdropFilter: 'blur(15px)',
              borderRadius: '20px',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <p style={{ color: 'white' }}>No resources match your search criteria. Try adjusting your filters!</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
              
              {/* Physical Resources Column */}
              <div>
                <div style={{
                  background: 'linear-gradient(135deg, rgba(0,0,0,0.6), rgba(0,0,0,0.3))',
                  borderRadius: '15px',
                  padding: '15px',
                  marginBottom: '20px',
                  textAlign: 'center',
                  border: '2px solid rgba(0,0,0,0.5)'
                }}>
                  <h2 style={{ color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                    📦 Physical Resources <span style={{ fontSize: '14px', background: '#333', padding: '2px 10px', borderRadius: '20px', color: 'white' }}>{physicalResources.length}</span>
                  </h2>
                  <p style={{ color: 'rgba(255,255,255,0.7)', margin: '5px 0 0 0', fontSize: '12px' }}>Borrow and return physical items</p>
                </div>
                
                {physicalResources.length === 0 ? (
                  <div style={{
                    textAlign: 'center',
                    padding: '40px',
                    background: 'rgba(20,20,50,0.6)',
                    borderRadius: '15px',
                    border: '1px solid rgba(255,255,255,0.1)'
                  }}>
                    <p style={{ color: 'rgba(255,255,255,0.5)' }}>No physical resources available</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {physicalResources.map((resource) => (
                      <div key={resource._id} style={{
                        background: 'rgba(20, 20, 50, 0.8)',
                        backdropFilter: 'blur(15px)',
                        borderRadius: '20px',
                        padding: '20px',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
                        border: '1px solid rgba(0,0,0,0.3)'
                      }}>
                        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                          {resource.imageUrl && (
                            <img 
                              src={resource.imageUrl} 
                              alt={resource.title} 
                              style={{ 
                                width: '100px', 
                                height: '100px', 
                                objectFit: 'cover',
                                borderRadius: '15px'
                              }} 
                            />
                          )}
                          <div style={{ flex: 1 }}>
                            <h3 style={{ margin: '0 0 10px 0', color: 'white', fontSize: '20px' }}>{resource.title}</h3>
                            <p style={{ margin: '5px 0', color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>{resource.description}</p>
                            
                            {resource.averageRating > 0 && (
                              <div style={{ marginTop: '8px' }}>
                                <span style={{ fontSize: '14px' }}>{renderStars(resource.averageRating)}</span>
                                <span style={{ marginLeft: '5px', color: 'rgba(255,255,255,0.5)', fontSize: '11px' }}>
                                  ({resource.totalReviews})
                                </span>
                              </div>
                            )}
                            
                            <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
                              <span style={{ background: 'rgba(100,100,200,0.3)', padding: '4px 10px', borderRadius: '15px', fontSize: '11px', color: 'white' }}>{resource.category}</span>
                              <span style={{ background: 'rgba(0,0,0,0.3)', padding: '4px 10px', borderRadius: '15px', fontSize: '11px', color: '#aaa' }}>📦 Physical</span>
                              <span style={{ background: 'rgba(255,152,0,0.3)', padding: '4px 10px', borderRadius: '15px', fontSize: '11px', color: 'white' }}>👤 {resource.ownerName}</span>
                              {resource.availability && (
                                <span style={{ background: '#4CAF50', padding: '4px 10px', borderRadius: '15px', fontSize: '11px', color: 'white' }}>✅ Available</span>
                              )}
                            </div>
                            
                            <div style={{ marginTop: '15px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                              {resource.ownerId === userId ? (
                                <button onClick={() => handleDelete(resource._id)} style={{ padding: '8px 20px', background: '#f44336', color: 'white', border: 'none', borderRadius: '25px', cursor: 'pointer', fontSize: '13px' }}>🗑️ Delete</button>
                              ) : (
                                resource.availability ? (
                                  <button onClick={() => handleBorrowOrDownload(resource._id)} style={{ padding: '8px 20px', background: 'linear-gradient(135deg, #FF9800 0%, #FF5722 100%)', color: 'white', border: 'none', borderRadius: '25px', cursor: 'pointer', fontSize: '13px' }}>📖 Borrow</button>
                                ) : (
                                  <button disabled style={{ padding: '8px 20px', background: '#666', color: 'white', border: 'none', borderRadius: '25px', cursor: 'not-allowed', fontSize: '13px' }}>📖 Borrowed</button>
                                )
                              )}
                              <button onClick={() => openReviewModal(resource)} style={{ padding: '8px 20px', background: 'linear-gradient(135deg, #9C27B0 0%, #E91E63 100%)', color: 'white', border: 'none', borderRadius: '25px', cursor: 'pointer', fontSize: '13px' }}>⭐ Write Review</button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Digital Resources Column */}
              <div>
                <div style={{
                  background: 'linear-gradient(135deg, rgba(0,0,0,0.6), rgba(0,0,0,0.3))',
                  borderRadius: '15px',
                  padding: '15px',
                  marginBottom: '20px',
                  textAlign: 'center',
                  border: '2px solid rgba(0,0,0,0.5)'
                }}>
                  <h2 style={{ color: '#ffffff', margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                    📄 Digital Resources <span style={{ fontSize: '14px', background: '#333', padding: '2px 10px', borderRadius: '20px', color: 'white' }}>{digitalResources.length}</span>
                  </h2>
                  <p style={{ color: 'rgba(255,255,255,0.7)', margin: '5px 0 0 0', fontSize: '12px' }}>Download instantly anytime</p>
                </div>
                
                {digitalResources.length === 0 ? (
                  <div style={{
                    textAlign: 'center',
                    padding: '40px',
                    background: 'rgba(20,20,50,0.6)',
                    borderRadius: '15px',
                    border: '1px solid rgba(255,255,255,0.1)'
                  }}>
                    <p style={{ color: 'rgba(255,255,255,0.5)' }}>No digital resources available</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {digitalResources.map((resource) => (
                      <div key={resource._id} style={{
                        background: 'rgba(20, 20, 50, 0.8)',
                        backdropFilter: 'blur(15px)',
                        borderRadius: '20px',
                        padding: '20px',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
                        border: '1px solid rgba(0,0,0,0.3)'
                      }}>
                        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                          {resource.imageUrl && (
                            <img 
                              src={resource.imageUrl} 
                              alt={resource.title} 
                              style={{ 
                                width: '100px', 
                                height: '100px', 
                                objectFit: 'cover',
                                borderRadius: '15px'
                              }} 
                            />
                          )}
                          <div style={{ flex: 1 }}>
                            <h3 style={{ margin: '0 0 10px 0', color: 'white', fontSize: '20px' }}>{resource.title}</h3>
                            <p style={{ margin: '5px 0', color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>{resource.description}</p>
                            
                            {resource.averageRating > 0 && (
                              <div style={{ marginTop: '8px' }}>
                                <span style={{ fontSize: '14px' }}>{renderStars(resource.averageRating)}</span>
                                <span style={{ marginLeft: '5px', color: 'rgba(255,255,255,0.5)', fontSize: '11px' }}>
                                  ({resource.totalReviews})
                                </span>
                              </div>
                            )}
                            
                            <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
                              <span style={{ background: 'rgba(100,100,200,0.3)', padding: '4px 10px', borderRadius: '15px', fontSize: '11px', color: 'white' }}>{resource.category}</span>
                              <span style={{ background: 'rgba(0,0,0,0.3)', padding: '4px 10px', borderRadius: '15px', fontSize: '11px', color: '#aaa' }}>📄 PDF/Digital</span>
                              <span style={{ background: 'rgba(255,152,0,0.3)', padding: '4px 10px', borderRadius: '15px', fontSize: '11px', color: 'white' }}>👤 {resource.ownerName}</span>
                              {resource.fileUrl && (
                                <span style={{ background: '#333', padding: '4px 10px', borderRadius: '15px', fontSize: '11px', color: 'white' }}>📎 File attached</span>
                              )}
                            </div>
                            
                            <div style={{ marginTop: '15px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                              {resource.ownerId === userId ? (
                                <button onClick={() => handleDelete(resource._id)} style={{ padding: '8px 20px', background: '#f44336', color: 'white', border: 'none', borderRadius: '25px', cursor: 'pointer', fontSize: '13px' }}>🗑️ Delete</button>
                              ) : (
                                <>
                                  {resource.fileUrl && (
                                    <button
                                      onClick={() => window.open(resource.fileUrl, '_blank')}
                                      style={{
                                        padding: '8px 20px',
                                        background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '25px',
                                        cursor: 'pointer',
                                        fontSize: '13px'
                                      }}
                                    >
                                      👁️ Preview
                                    </button>
                                  )}
                                  <button onClick={() => handleBorrowOrDownload(resource._id)} style={{ padding: '8px 20px', background: 'linear-gradient(135deg, #333 0%, #111 100%)', color: 'white', border: 'none', borderRadius: '25px', cursor: 'pointer', fontSize: '13px', boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>💾 Download</button>
                                </>
                              )}
                              <button onClick={() => openReviewModal(resource)} style={{ padding: '8px 20px', background: 'linear-gradient(135deg, #9C27B0 0%, #E91E63 100%)', color: 'white', border: 'none', borderRadius: '25px', cursor: 'pointer', fontSize: '13px' }}>⭐ Write Review</button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* My Borrowed Items View */}
      {showMyBorrowed && (
        <>
          {myBorrowed.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '50px',
              background: 'rgba(20,20,50,0.8)',
              backdropFilter: 'blur(15px)',
              borderRadius: '20px',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <p style={{ color: 'white' }}>You haven't borrowed any resources yet.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '20px' }}>
              {myBorrowed.map((resource) => {
                const dueStatus = getDueDateStatus(resource.expectedReturnDate);
                return (
                  <div key={resource._id} style={{
                    background: dueStatus?.text === 'OVERDUE!' 
                      ? 'rgba(244,67,54,0.3)' 
                      : 'rgba(255,152,0,0.2)',
                    backdropFilter: 'blur(15px)',
                    borderRadius: '20px',
                    padding: '20px',
                    border: '1px solid rgba(255,255,255,0.1)'
                  }}>
                    <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                      {resource.imageUrl && (
                        <img src={resource.imageUrl} alt={resource.title} style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '15px' }} />
                      )}
                      <div style={{ flex: 1 }}>
                        <h3 style={{ margin: '0 0 10px 0', color: 'white' }}>{resource.title}</h3>
                        <p style={{ margin: '5px 0', color: 'rgba(255,255,255,0.7)' }}>{resource.description}</p>
                        
                        <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
                          <span style={{ background: 'rgba(100,100,200,0.3)', padding: '4px 10px', borderRadius: '15px', fontSize: '11px', color: 'white' }}>{resource.category}</span>
                          <span style={{ background: resource.type === 'Physical' ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.3)', padding: '4px 10px', borderRadius: '15px', fontSize: '11px', color: 'white' }}>
                            {resource.type === 'Physical' ? '📦 Physical' : '📄 Digital'}
                          </span>
                        </div>
                        
                        {resource.type === 'Physical' && dueStatus && (
                          <p style={{ marginTop: '12px', fontSize: '13px', color: dueStatus.color }}>
                            {dueStatus.icon} {dueStatus.text}
                          </p>
                        )}
                        
                        <div style={{ marginTop: '15px' }}>
                          {resource.type === 'Physical' && (
                            <button onClick={() => handleReturn(resource._id)} style={{ padding: '8px 20px', background: 'linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%)', color: 'white', border: 'none', borderRadius: '25px', cursor: 'pointer', fontSize: '13px' }}>🔄 Return</button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {showReviewModal && selectedResource && (
        <ReviewModal
          resource={selectedResource}
          onClose={() => setShowReviewModal(false)}
          onReviewAdded={() => {
            fetchResources();
            fetchMyBorrowed();
          }}
        />
      )}
      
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

export default Resources;