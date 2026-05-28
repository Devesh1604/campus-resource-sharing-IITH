import React, { useEffect, useState } from 'react';

function SparkleCursor() {
  const [sparkles, setSparkles] = useState([]);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let sparkleId = 0;

    // Track mouse movement
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
      
      // Create a new sparkle at mouse position
      const newSparkle = {
        id: sparkleId++,
        x: e.clientX,
        y: e.clientY,
        size: Math.random() * 12 + 4,
        createdAt: Date.now()
      };
      
      setSparkles(prev => [...prev, newSparkle]);
      
      // Remove sparkle after animation
      setTimeout(() => {
        setSparkles(prev => prev.filter(s => s.id !== newSparkle.id));
      }, 600);
    };

    // Clean up old sparkles periodically
    const cleanupInterval = setInterval(() => {
      const now = Date.now();
      setSparkles(prev => prev.filter(s => now - s.createdAt < 600));
    }, 200);

    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearInterval(cleanupInterval);
    };
  }, []);

  return (
    <>
      {sparkles.map((sparkle) => (
        <div
          key={sparkle.id}
          style={{
            position: 'fixed',
            left: sparkle.x - sparkle.size / 2,
            top: sparkle.y - sparkle.size / 2,
            width: `${sparkle.size}px`,
            height: `${sparkle.size}px`,
            pointerEvents: 'none',
            zIndex: 9999,
            animation: 'sparkleAnim 0.5s ease-out forwards',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              background: `radial-gradient(circle, 
                rgba(0, 255, 255, 1) 0%, 
                rgba(0, 200, 255, 0.8) 30%, 
                rgba(0, 150, 255, 0.4) 60%,
                transparent 100%)`,
              borderRadius: '50%',
              animation: 'sparkleInner 0.5s ease-out forwards',
            }}
          />
        </div>
      ))}
      
      {/* Custom Cursor Dot - Cyan */}
      <div
        style={{
          position: 'fixed',
          left: mousePos.x - 6,
          top: mousePos.y - 6,
          width: '12px',
          height: '12px',
          background: 'radial-gradient(circle, #00ffff, #00bfff)',
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 9998,
          boxShadow: '0 0 20px rgba(0, 255, 255, 0.8), 0 0 5px rgba(0, 255, 255, 0.5)',
          transition: 'all 0.05s ease',
        }}
      />
      
      {/* Outer Glow Ring */}
      <div
        style={{
          position: 'fixed',
          left: mousePos.x - 15,
          top: mousePos.y - 15,
          width: '30px',
          height: '30px',
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 9997,
          border: '2px solid rgba(0, 255, 255, 0.4)',
          animation: 'pulseRing 1s ease-out infinite',
        }}
      />
      
      <style>
        {`
          @keyframes sparkleAnim {
            0% {
              opacity: 1;
              transform: scale(0) rotate(0deg);
            }
            50% {
              opacity: 0.9;
              transform: scale(1.3) rotate(180deg);
            }
            100% {
              opacity: 0;
              transform: scale(0.6) rotate(360deg);
            }
          }
          
          @keyframes sparkleInner {
            0% {
              transform: scale(0);
              opacity: 1;
            }
            50% {
              transform: scale(1);
              opacity: 0.9;
            }
            100% {
              transform: scale(0.4);
              opacity: 0;
            }
          }
          
          @keyframes pulseRing {
            0% {
              transform: scale(0.8);
              opacity: 0.6;
            }
            50% {
              transform: scale(1.2);
              opacity: 0.2;
            }
            100% {
              transform: scale(0.8);
              opacity: 0.6;
            }
          }
          
          /* Hide default cursor on all pages */
          * {
            cursor: none;
          }
        `}
      </style>
    </>
  );
}

export default SparkleCursor;