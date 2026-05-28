import React, { useState } from 'react';
import axios from 'axios';
import SparkleCursor from './components/SparkleCursor';
import SolarSystem3D from './components/SolarSystem3D';

function Login({ onLogin, onSwitchToRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post('http://localhost:5000/api/login', {
        email,
        password
      });
      
      if (response.data.user) {
        onLogin(response.data.user);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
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
        backdropFilter: 'blur(3px)'
      }}>
        
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          style={{
            perspective: '1000px',
            transformStyle: 'preserve-3d',
            width: '100%',
            maxWidth: '450px',
            margin: '20px'
          }}
        >
          <div style={{
            background: 'rgba(15, 15, 35, 0.65)',
            backdropFilter: 'blur(15px)',
            borderRadius: '30px',
            padding: '45px 40px',
            boxShadow: isHovered 
              ? '0 30px 50px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255,255,255,0.2) inset'
              : '0 20px 40px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255,255,255,0.1) inset',
            transform: isHovered ? 'translateY(-8px) rotateX(3deg)' : 'translateY(0) rotateX(0)',
            transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            border: '1px solid rgba(255,255,255,0.12)'
          }}>
            
            {/* Logo Animation */}
            <div style={{
              textAlign: 'center',
              marginBottom: '30px',
              animation: 'bounce 2s ease-in-out infinite'
            }}>
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '25px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
                fontSize: '45px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
              }}>
                🎓
              </div>
            </div>
            
            <h2 style={{
              textAlign: 'center',
              marginBottom: '10px',
              color: '#ffffff',
              fontSize: '28px',
              fontWeight: '700',
              textShadow: '0 2px 10px rgba(0,0,0,0.3)',
              letterSpacing: '1px'
            }}>
              Welcome Back
            </h2>
            <p style={{
              textAlign: 'center',
              marginBottom: '35px',
              color: 'rgba(255,255,255,0.7)',
              fontSize: '14px'
            }}>
              Login to access your account
            </p>
            
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '22px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: 'rgba(255,255,255,0.8)',
                  fontWeight: '500',
                  fontSize: '14px',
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
                    padding: '14px 16px',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '16px',
                    fontSize: '15px',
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
              
              <div style={{ marginBottom: '28px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: 'rgba(255,255,255,0.8)',
                  fontWeight: '500',
                  fontSize: '14px',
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
                    padding: '14px 16px',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '16px',
                    fontSize: '15px',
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
                  placeholder="Enter your password"
                />
              </div>
              
              {error && (
                <div style={{
                  background: 'rgba(244,67,54,0.2)',
                  color: '#ff6b6b',
                  padding: '12px',
                  borderRadius: '12px',
                  marginBottom: '22px',
                  textAlign: 'center',
                  fontSize: '13px',
                  animation: 'shake 0.5s ease',
                  border: '1px solid rgba(244,67,54,0.3)'
                }}>
                  ❌ {error}
                </div>
              )}
              
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '15px',
                  background: loading 
                    ? 'rgba(255,255,255,0.15)' 
                    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '16px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  transform: 'translateY(0)',
                  boxShadow: '0 8px 25px rgba(102, 126, 234, 0.35)',
                  letterSpacing: '0.5px'
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateY(-3px)';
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
                {loading ? '🔄 Logging in...' : '✨ Login'}
              </button>
              
              <button
                type="button"
                onClick={onSwitchToRegister}
                style={{
                  width: '100%',
                  padding: '13px',
                  background: 'transparent',
                  color: '#aabbff',
                  border: '1.5px solid rgba(102, 126, 234, 0.6)',
                  borderRadius: '16px',
                  fontSize: '15px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  marginTop: '16px',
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
                ✨ Create New Account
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
            50% { transform: translateY(-8px); }
          }
          
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
          }
        `}
      </style>
    </>
  );
}

export default Login;