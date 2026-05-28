import React, { useState } from 'react';
import axios from 'axios';

function ReviewModal({ resource, onClose, onReviewAdded }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const userId = localStorage.getItem('userId');
  const userName = localStorage.getItem('userName');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const response = await axios.post(`http://localhost:5000/api/resources/${resource._id}/reviews`, {
        rating,
        comment,
        userId,
        userName
      });
      alert(response.data.message);
      onReviewAdded();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '8px',
        width: '90%',
        maxWidth: '500px'
      }}>
        <h2>Review: {resource.title}</h2>
        
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '15px' }}>
            <label>Rating:</label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              style={{ width: '100%', padding: '8px', marginTop: '5px' }}
            >
              <option value={5}>⭐⭐⭐⭐⭐ - Excellent</option>
              <option value={4}>⭐⭐⭐⭐ - Good</option>
              <option value={3}>⭐⭐⭐ - Average</option>
              <option value={2}>⭐⭐ - Poor</option>
              <option value={1}>⭐ - Very Poor</option>
            </select>
          </div>
          
          <div style={{ marginBottom: '15px' }}>
            <label>Comment:</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
              rows="4"
              style={{ width: '100%', padding: '8px', marginTop: '5px' }}
              placeholder="Share your experience with this resource..."
            />
          </div>
          
          {error && <p style={{ color: 'red' }}>{error}</p>}
          
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '10px 20px',
                backgroundColor: '#ccc',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '10px 20px',
                backgroundColor: '#4CAF50',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: submitting ? 'not-allowed' : 'pointer'
              }}
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReviewModal;