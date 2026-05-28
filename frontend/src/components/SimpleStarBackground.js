import React from 'react';

function SimpleStarBackground() {
  // Generate stars
  const stars = [];
  for (let i = 0; i < 300; i++) {
    stars.push({
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: Math.random() * 3 + 1,
      delay: Math.random() * 5,
      duration: Math.random() * 3 + 2,
      opacity: Math.random() * 0.5 + 0.3
    });
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 0,
      background: 'linear-gradient(135deg, #0a0a2a 0%, #0a0a1a 50%, #000010 100%)',
      overflow: 'hidden'
    }}>
      {/* Stars */}
      {stars.map((star, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            backgroundColor: `rgba(255, 255, 255, ${star.opacity})`,
            borderRadius: '50%',
            animation: `twinkle ${star.duration}s ease-in-out infinite`,
            animationDelay: `${star.delay}s`,
            boxShadow: `0 0 ${star.size * 2}px rgba(255,255,255,0.5)`
          }}
        />
      ))}
      
      {/* Shooting stars */}
      {[...Array(3)].map((_, i) => (
        <div
          key={`shoot-${i}`}
          style={{
            position: 'absolute',
            top: `${Math.random() * 30}%`,
            left: `${Math.random() * 70}%`,
            width: '100px',
            height: '2px',
            background: 'linear-gradient(90deg, white, transparent)',
            borderRadius: '50%',
            animation: `shoot ${Math.random() * 3 + 2}s linear infinite`,
            animationDelay: `${Math.random() * 10}s`,
            opacity: 0.8
          }}
        />
      ))}
      
      <style>
        {`
          @keyframes twinkle {
            0%, 100% { opacity: 0.2; transform: scale(1); }
            50% { opacity: 1; transform: scale(1.2); }
          }
          
          @keyframes shoot {
            0% {
              transform: translateX(0) translateY(0) rotate(25deg);
              opacity: 1;
            }
            100% {
              transform: translateX(-400px) translateY(150px) rotate(25deg);
              opacity: 0;
            }
          }
        `}
      </style>
    </div>
  );
}

export default SimpleStarBackground;