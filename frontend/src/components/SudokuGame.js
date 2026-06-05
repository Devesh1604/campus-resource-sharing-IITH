import React, { useState, useEffect } from 'react';

const SudokuGame = () => {
  const [board, setBoard] = useState([]);
  const [originalBoard, setOriginalBoard] = useState([]);
  const [difficulty, setDifficulty] = useState('medium');
  const [selectedCell, setSelectedCell] = useState(null);
  const [message, setMessage] = useState('');
  const [gameComplete, setGameComplete] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const generatePuzzle = (diff) => {
    setMessage('');
    setGameComplete(false);
    setTimer(0);
    setIsRunning(false);
    
    const puzzles = {
      easy: [
        [5, 3, 0, 0, 7, 0, 0, 0, 0],
        [6, 0, 0, 1, 9, 5, 0, 0, 0],
        [0, 9, 8, 0, 0, 0, 0, 6, 0],
        [8, 0, 0, 0, 6, 0, 0, 0, 3],
        [4, 0, 0, 8, 0, 3, 0, 0, 1],
        [7, 0, 0, 0, 2, 0, 0, 0, 6],
        [0, 6, 0, 0, 0, 0, 2, 8, 0],
        [0, 0, 0, 4, 1, 9, 0, 0, 5],
        [0, 0, 0, 0, 8, 0, 0, 7, 9]
      ],
      medium: [
        [0, 0, 0, 6, 0, 2, 0, 0, 5],
        [0, 0, 7, 0, 0, 0, 0, 3, 4],
        [2, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 1, 0, 7, 0, 0, 0],
        [0, 2, 0, 0, 0, 0, 0, 6, 0],
        [0, 0, 0, 9, 0, 3, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0, 0, 8],
        [7, 6, 0, 0, 0, 0, 4, 0, 0],
        [3, 0, 0, 5, 0, 9, 0, 0, 0]
      ],
      hard: [
        [0, 0, 0, 0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 3, 0, 8, 5],
        [0, 0, 1, 0, 2, 0, 0, 0, 0],
        [0, 0, 0, 5, 0, 7, 0, 0, 0],
        [0, 0, 4, 0, 0, 0, 1, 0, 0],
        [0, 9, 0, 0, 0, 0, 0, 0, 0],
        [5, 0, 0, 0, 0, 0, 0, 7, 3],
        [0, 0, 2, 0, 1, 0, 0, 0, 0],
        [0, 0, 0, 0, 4, 0, 0, 0, 9]
      ]
    };
    
    let puzzle = puzzles[diff];
    setBoard(JSON.parse(JSON.stringify(puzzle)));
    setOriginalBoard(JSON.parse(JSON.stringify(puzzle)));
  };

  useEffect(() => {
    generatePuzzle('medium');
  }, []);

  useEffect(() => {
    let interval;
    if (isRunning && !gameComplete) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, gameComplete]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startTimer = () => {
    setIsRunning(true);
  };

  const stopTimer = () => {
    setIsRunning(false);
  };

  const resetTimer = () => {
    setTimer(0);
    setIsRunning(false);
  };

  const handleCellClick = (row, col) => {
    if (originalBoard[row][col] !== 0) return;
    setSelectedCell({ row, col });
  };

  const handleNumberInput = (num) => {
    if (!selectedCell || gameComplete) return;
    const { row, col } = selectedCell;
    if (originalBoard[row][col] !== 0) return;
    
    const newBoard = [...board];
    newBoard[row][col] = num;
    setBoard(newBoard);
    
    checkCompletion(newBoard);
  };

  const checkCompletion = (currentBoard) => {
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (currentBoard[i][j] === 0) return;
      }
    }
    setGameComplete(true);
    setIsRunning(false);
    setMessage('🎉 Congratulations! You solved the puzzle! 🎉');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleClear = () => {
    if (!selectedCell || gameComplete) return;
    const { row, col } = selectedCell;
    if (originalBoard[row][col] !== 0) return;
    const newBoard = [...board];
    newBoard[row][col] = 0;
    setBoard(newBoard);
  };

  const handleNewGame = () => {
    generatePuzzle(difficulty);
    setSelectedCell(null);
  };

  const handleDifficultyChange = (newDifficulty) => {
    setDifficulty(newDifficulty);
    generatePuzzle(newDifficulty);
    setSelectedCell(null);
  };

  const isCellValid = (row, col, value) => {
    if (value === 0) return true;
    for (let i = 0; i < 9; i++) {
      if (i !== col && board[row][i] === value) return false;
    }
    for (let i = 0; i < 9; i++) {
      if (i !== row && board[i][col] === value) return false;
    }
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    for (let i = boxRow; i < boxRow + 3; i++) {
      for (let j = boxCol; j < boxCol + 3; j++) {
        if (i !== row && j !== col && board[i][j] === value) return false;
      }
    }
    return true;
  };

  return (
    <div style={{
      background: '#1a1a3a',
      borderRadius: '16px',
      padding: '20px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
      border: '1px solid rgba(255,255,255,0.1)'
    }}>
      
      {/* Timer and Controls - Large and Readable */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '20px',
        flexWrap: 'wrap',
        gap: '15px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <span style={{ fontSize: '28px' }}>🧩</span>
          <span style={{ color: 'white', fontSize: '20px', fontWeight: '700' }}>Sudoku</span>
        </div>
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{
            background: '#0f0f2a',
            padding: '8px 16px',
            borderRadius: '12px',
            border: '1px solid rgba(102,126,234,0.3)'
          }}>
            <span style={{ color: '#667eea', fontSize: '20px', fontWeight: '700', fontFamily: 'monospace' }}>
              ⏱️ {formatTime(timer)}
            </span>
          </div>
          {!isRunning && timer === 0 && (
            <button onClick={startTimer} style={{ padding: '8px 20px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '16px', fontWeight: '600' }}>▶ Start</button>
          )}
          {isRunning && (
            <button onClick={stopTimer} style={{ padding: '8px 20px', background: '#FF9800', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '16px', fontWeight: '600' }}>⏸ Pause</button>
          )}
          {timer > 0 && !isRunning && !gameComplete && (
            <button onClick={startTimer} style={{ padding: '8px 20px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '16px', fontWeight: '600' }}>▶ Resume</button>
          )}
          <button onClick={resetTimer} style={{ padding: '8px 20px', background: '#f44336', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '16px', fontWeight: '600' }}>🔄 Reset</button>
          <button onClick={handleNewGame} style={{ padding: '8px 20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontSize: '16px', fontWeight: '600' }}>🎲 New Game</button>
        </div>
      </div>

      {/* Difficulty Buttons - Large and Readable */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', justifyContent: 'center' }}>
        {['easy', 'medium', 'hard'].map(level => (
          <button
            key={level}
            onClick={() => handleDifficultyChange(level)}
            style={{
              padding: '8px 25px',
              background: difficulty === level ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'rgba(255,255,255,0.1)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              cursor: 'pointer',
              fontSize: '16px',
              textTransform: 'capitalize',
              fontWeight: '600',
              minWidth: '100px'
            }}
          >
            {level.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Sudoku Grid - Smaller boxes with perfect fit numbers */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(9, 35px)',
        justifyContent: 'center',
        backgroundColor: '#0f0f2a',
        borderRadius: '8px',
        overflow: 'hidden',
        marginBottom: '20px',
        width: 'fit-content',
        margin: '0 auto 20px auto'
      }}>
        {board.map((row, rowIndex) => 
          row.map((cell, colIndex) => {
            const isOriginal = originalBoard[rowIndex]?.[colIndex] !== 0;
            const isSelected = selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
            const isValid = !isOriginal && cell !== 0 && !isCellValid(rowIndex, colIndex, cell);
            
            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                onClick={() => handleCellClick(rowIndex, colIndex)}
                style={{
                  width: '35px',
                  height: '35px',
                  borderRight: (colIndex + 1) % 3 === 0 && colIndex !== 8 ? '2px solid #667eea' : '0.5px solid rgba(255,255,255,0.1)',
                  borderBottom: (rowIndex + 1) % 3 === 0 && rowIndex !== 8 ? '2px solid #667eea' : '0.5px solid rgba(255,255,255,0.1)',
                  backgroundColor: isSelected ? 'rgba(102,126,234,0.4)' : isValid ? 'rgba(244,67,54,0.2)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  fontWeight: isOriginal ? '700' : '600',
                  color: isOriginal ? '#4CAF50' : isValid ? '#f44336' : 'white',
                  cursor: isOriginal ? 'default' : 'pointer'
                }}
              >
                {cell !== 0 ? cell : ''}
              </div>
            );
          })
        )}
      </div>

      {/* Message */}
      {message && (
        <div style={{
          textAlign: 'center',
          marginBottom: '15px',
          padding: '10px',
          background: 'rgba(102,126,234,0.2)',
          borderRadius: '10px',
          color: '#667eea',
          fontSize: '14px',
          fontWeight: '500'
        }}>
          {message}
        </div>
      )}

      {/* Number Pad - Big buttons */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(5, 1fr)',
        gap: '12px',
        marginTop: '10px'
      }}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
          <button
            key={num}
            onClick={() => handleNumberInput(num)}
            style={{
              padding: '12px',
              background: 'rgba(102,126,234,0.2)',
              color: 'white',
              border: '2px solid rgba(102,126,234,0.3)',
              borderRadius: '12px',
              cursor: 'pointer',
              fontSize: '22px',
              fontWeight: '700',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(102,126,234,0.4)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(102,126,234,0.2)'}
          >
            {num}
          </button>
        ))}
        <button
          onClick={handleClear}
          style={{
            padding: '12px',
            background: 'rgba(244,67,54,0.2)',
            color: '#f44336',
            border: '2px solid rgba(244,67,54,0.3)',
            borderRadius: '12px',
            cursor: 'pointer',
            fontSize: '18px',
            fontWeight: '700'
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(244,67,54,0.4)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(244,67,54,0.2)'}
        >
          🗑️ Clear
        </button>
      </div>

      {/* Instruction */}
      <div style={{
        textAlign: 'center',
        marginTop: '15px',
        padding: '8px',
        background: 'rgba(255,255,255,0.03)',
        borderRadius: '8px'
      }}>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', margin: 0 }}>
          💡 Click any empty cell, then select a number
        </p>
      </div>
    </div>
  );
};

export default SudokuGame;