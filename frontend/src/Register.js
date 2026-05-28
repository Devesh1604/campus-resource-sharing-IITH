import React, { useState } from 'react';
import axios from 'axios';
import SparkleCursor from './components/SparkleCursor';
import SolarSystem3D from './components/SolarSystem3D';

function Register({ onSwitchToLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (password !== confirmPassword) {
      setError('Passwords do not match!');
      return;
    }
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    
    setLoading(true);
    
    try {
      const response = await axios.post('http://localhost:5000/api/register', {
        name,
        email,
        password
      });
      
      if (response.data.message) {
        setSuccess('Registration successful! Please login.');
        setName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setTimeout(() => {
          onSwitchToLogin();
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Star Background */}
      <SolarSystem3D />
      
      {/* Glassmorphic Card Overlay */}
      <div style={{
        position: 'relative',
        zIndex: 10,
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backdropFilter: 'blur(3px)',
        padding: '20px'
      }}>
        
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          style={{
            perspective: '1000px',
            transformStyle: 'preserve-3d',
            width: '100%',
            maxWidth: '480px',
            margin: '0 auto'
          }}
        >
          <div style={{
            background: 'rgba(15, 15, 35, 0.65)',
            backdropFilter: 'blur(15px)',
            borderRadius: '30px',
            padding: '35px 40px',
            boxShadow: isHovered 
              ? '0 30px 50px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255,255,255,0.2) inset'
              : '0 20px 40px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255,255,255,0.1) inset',
            transform: isHovered ? 'translateY(-5px) rotateX(2deg)' : 'translateY(0) rotateX(0)',
            transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            border: '1px solid rgba(255,255,255,0.12)',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            
            {/* Logo Animation */}
            <div style={{
              textAlign: 'center',
              marginBottom: '22px',
              animation: 'bounce 2s ease-in-out infinite'
            }}>
              <div style={{
                width: '65px',
                height: '65px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
                fontSize: '35px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.3)'
              }}>
                🎓
              </div>
            </div>
            
            <h2 style={{
              textAlign: 'center',
              marginBottom: '8px',
              color: '#ffffff',
              fontSize: '24px',
              fontWeight: '700',
              textShadow: '0 2px 10px rgba(0,0,0,0.3)',
              letterSpacing: '1px'
            }}>
              Create Account
            </h2>
            <p style={{
              textAlign: 'center',
              marginBottom: '25px',
              color: 'rgba(255,255,255,0.7)',
              fontSize: '13px'
            }}>
              Join the Campus Resource Sharing Community
            </p>
            
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  color: 'rgba(255,255,255,0.8)',
                  fontWeight: '500',
                  fontSize: '12px',
                  letterSpacing: '0.5px'
                }}>
                  👤 Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '14px',
                    fontSize: '14px',
                    transition: 'all 0.3s ease',
                    outline: 'none',
                    background: 'rgba(255,255,255,0.08)',
                    color: 'white'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea';
                    e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.2)';
                    e.target.style.background = 'rgba(255,255,255,0.15)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(255,255,255,0.2)';
                    e.target.style.boxShadow = 'none';
                    e.target.style.background = 'rgba(255,255,255,0.08)';
                  }}
                  placeholder="Enter your full name"
                />
              </div>
              
              <div style={{ marginBottom: '14px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  color: 'rgba(255,255,255,0.8)',
                  fontWeight: '500',
                  fontSize: '12px',
                  letterSpacing: '0.5px'
                }}>
                  📧 Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '14px',
                    fontSize: '14px',
                    transition: 'all 0.3s ease',
                    outline: 'none',
                    background: 'rgba(255,255,255,0.08)',
                    color: 'white'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea';
                    e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.2)';
                    e.target.style.background = 'rgba(255,255,255,0.15)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(255,255,255,0.2)';
                    e.target.style.boxShadow = 'none';
                    e.target.style.background = 'rgba(255,255,255,0.08)';
                  }}
                  placeholder="Enter your email"
                />
              </div>
              
              <div style={{ marginBottom: '14px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  color: 'rgba(255,255,255,0.8)',
                  fontWeight: '500',
                  fontSize: '12px',
                  letterSpacing: '0.5px'
                }}>
                  🔒 Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '14px',
                    fontSize: '14px',
                    transition: 'all 0.3s ease',
                    outline: 'none',
                    background: 'rgba(255,255,255,0.08)',
                    color: 'white'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea';
                    e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.2)';
                    e.target.style.background = 'rgba(255,255,255,0.15)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(255,255,255,0.2)';
                    e.target.style.boxShadow = 'none';
                    e.target.style.background = 'rgba(255,255,255,0.08)';
                  }}
                  placeholder="Min. 6 characters"
                />
              </div>
              
              <div style={{ marginBottom: '18px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '6px',
                  color: 'rgba(255,255,255,0.8)',
                  fontWeight: '500',
                  fontSize: '12px',
                  letterSpacing: '0.5px'
                }}>
                  ✓ Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '14px',
                    fontSize: '14px',
                    transition: 'all 0.3s ease',
                    outline: 'none',
                    background: 'rgba(255,255,255,0.08)',
                    color: 'white'
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = '#667eea';
                    e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.2)';
                    e.target.style.background = 'rgba(255,255,255,0.15)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(255,255,255,0.2)';
                    e.target.style.boxShadow = 'none';
                    e.target.style.background = 'rgba(255,255,255,0.08)';
                  }}
                  placeholder="Re-enter your password"
                />
              </div>
              
              {error && (
                <div style={{
                  background: 'rgba(244,67,54,0.2)',
                  color: '#ff6b6b',
                  padding: '10px 12px',
                  borderRadius: '12px',
                  marginBottom: '18px',
                  textAlign: 'center',
                  fontSize: '12px',
                  animation: 'shake 0.5s ease',
                  border: '1px solid rgba(244,67,54,0.3)'
                }}>
                  ❌ {error}
                </div>
              )}
              
              {success && (
                <div style={{
                  background: 'rgba(76,175,80,0.2)',
                  color: '#81c784',
                  padding: '10px 12px',
                  borderRadius: '12px',
                  marginBottom: '18px',
                  textAlign: 'center',
                  fontSize: '12px',
                  animation: 'fadeIn 0.5s ease',
                  border: '1px solid rgba(76,175,80,0.3)'
                }}>
                  ✅ {success}
                </div>
              )}
              
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '13px',
                  background: loading 
                    ? 'rgba(255,255,255,0.15)' 
                    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '14px',
                  fontSize: '15px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  transform: 'translateY(0)',
                  boxShadow: '0 8px 25px rgba(102, 126, 234, 0.35)',
                  letterSpacing: '0.5px'
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 12px 30px rgba(102, 126, 234, 0.5)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.35)';
                  }
                }}
              >
                {loading ? '🔄 Creating Account...' : '✨ Register'}
              </button>
              
              <button
                type="button"
                onClick={onSwitchToLogin}
                style={{
                  width: '100%',
                  padding: '11px',
                  background: 'transparent',
                  color: '#aabbff',
                  border: '1.5px solid rgba(102, 126, 234, 0.6)',
                  borderRadius: '14px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  marginTop: '14px',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(102, 126, 234, 0.2)';
                  e.currentTarget.style.color = 'white';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.borderColor = '#667eea';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = '#aabbff';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = 'rgba(102, 126, 234, 0.6)';
                }}
              >
                🔐 Already have an account? Login
              </button>
            </form>
          </div>
        </div>
      </div>
      
      <SparkleCursor />
      
      <style>
        {`
          @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-6px); }
          }
          
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-4px); }
            75% { transform: translateX(4px); }
          }
          
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-5px); }
            to { opacity: 1; transform: translateY(0); }
          }

          /* Custom Scrollbar */
          div::-webkit-scrollbar {
            width: 4px;
          }
          
          div::-webkit-scrollbar-track {
            background: rgba(255,255,255,0.1);
            border-radius: 10px;
          }
          
          div::-webkit-scrollbar-thumb {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 10px;
          }
        `}
      </style>
    </>
  );
}

export default Register;