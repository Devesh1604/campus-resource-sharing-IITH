import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import axios from 'axios';

function SimpleChat({ user }) {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState({}); // Store messages per user
  const [newMessage, setNewMessage] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const messagesEndRef = useRef(null);

  const userId = localStorage.getItem('userId');
  const userName = localStorage.getItem('userName');

  // Load messages from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(`chat_messages_${userId}`);
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch(e) {}
    }
  }, []);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (Object.keys(messages).length > 0) {
      localStorage.setItem(`chat_messages_${userId}`, JSON.stringify(messages));
    }
  }, [messages]);

  useEffect(() => {
    // Fetch users
    axios.get('http://localhost:5000/api/users')
      .then(res => {
        const otherUsers = res.data.filter(u => u._id !== userId);
        setAllUsers(otherUsers);
        console.log('Users loaded:', otherUsers.length);
      })
      .catch(err => console.error('Error fetching users:', err));

    // Connect to socket
    const newSocket = io('http://localhost:5000', {
      transports: ['websocket', 'polling']
    });
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('✅ Socket connected!', newSocket.id);
      newSocket.emit('user-joined', userId);
    });

    newSocket.on('online-users', (users) => {
      console.log('🟢 Online users:', users);
      setOnlineUsers(users);
    });

    newSocket.on('new-message', (message) => {
      console.log('📨 Message received:', message);
      
      // Determine who the other user is
      const otherUser = message.from === userId ? message.to : message.from;
      
      setMessages(prev => {
        const userMessages = prev[otherUser] || [];
        const updated = {
          ...prev,
          [otherUser]: [...userMessages, message]
        };
        return updated;
      });
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedUser]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    const messageData = {
      to: selectedUser,
      from: userId,
      fromName: userName,
      message: newMessage,
      timestamp: new Date()
    };

    console.log('📤 Sending message:', messageData);
    socket.emit('send-message', messageData);
    
    // Add to local state
    setMessages(prev => {
      const userMessages = prev[selectedUser] || [];
      return {
        ...prev,
        [selectedUser]: [...userMessages, messageData]
      };
    });
    
    setNewMessage('');
  };

  const isUserOnline = (uid) => onlineUsers.includes(uid);

  const currentMessages = selectedUser ? (messages[selectedUser] || []) : [];

  return (
    <div style={{ 
      display: 'flex', 
      height: 'calc(100vh - 200px)', 
      maxWidth: '1200px', 
      margin: '0 auto',
      background: 'rgba(20, 20, 50, 0.8)',
      backdropFilter: 'blur(15px)',
      borderRadius: '20px',
      overflow: 'hidden',
      border: '1px solid rgba(255,255,255,0.1)'
    }}>
      {/* Users List */}
      <div style={{ 
        width: '300px', 
        borderRight: '1px solid rgba(255,255,255,0.1)', 
        padding: '20px',
        overflowY: 'auto'
      }}>
        <h3 style={{ color: 'white', marginBottom: '5px' }}>💬 Messages</h3>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', marginBottom: '15px' }}>
          {onlineUsers.length} user(s) online
        </p>
        {allUsers.length === 0 && (
          <p style={{ color: 'rgba(255,255,255,0.5)', textAlign: 'center', padding: '20px' }}>
            No other users found
          </p>
        )}
        {allUsers.map(u => {
          const lastMessage = (messages[u._id] || []).slice(-1)[0];
          return (
            <div
              key={u._id}
              onClick={() => setSelectedUser(u._id)}
              style={{
                padding: '12px',
                margin: '8px 0',
                background: selectedUser === u._id ? 'rgba(102, 126, 234, 0.4)' : 'rgba(255,255,255,0.05)',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ color: 'white', fontWeight: '500' }}>{u.name}</div>
                  {lastMessage && (
                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>
                      {lastMessage.message?.substring(0, 35)}...
                    </div>
                  )}
                </div>
                <div style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: isUserOnline(u._id) ? '#4CAF50' : '#666',
                  boxShadow: isUserOnline(u._id) ? '0 0 5px #4CAF50' : 'none',
                  marginLeft: '10px'
                }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Chat Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {selectedUser ? (
          <>
            {/* Chat Header */}
            <div style={{ 
              padding: '15px 20px', 
              borderBottom: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(0,0,0,0.2)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                  color: 'white'
                }}>
                  {allUsers.find(u => u._id === selectedUser)?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 style={{ color: 'white', margin: 0 }}>
                    {allUsers.find(u => u._id === selectedUser)?.name}
                  </h3>
                  <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: isUserOnline(selectedUser) ? '#4CAF50' : 'rgba(255,255,255,0.5)' }}>
                    {isUserOnline(selectedUser) ? '🟢 Online' : '⚫ Offline'}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Messages Area */}
            <div style={{ 
              flex: 1, 
              overflowY: 'auto', 
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              {currentMessages.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)', marginTop: '50px' }}>
                  <p>No messages yet</p>
                  <p style={{ fontSize: '12px' }}>Say hello to start the conversation!</p>
                </div>
              ) : (
                currentMessages.map((msg, idx) => {
                  const isOwnMessage = msg.from === userId;
                  return (
                    <div key={idx} style={{
                      display: 'flex',
                      justifyContent: isOwnMessage ? 'flex-end' : 'flex-start'
                    }}>
                      <div style={{
                        maxWidth: '70%',
                        background: isOwnMessage 
                          ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                          : 'rgba(255,255,255,0.1)',
                        color: 'white',
                        padding: '10px 16px',
                        borderRadius: '18px',
                        wordWrap: 'break-word'
                      }}>
                        {!isOwnMessage && (
                          <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '4px', color: '#aaa' }}>
                            {msg.fromName}
                          </div>
                        )}
                        <div>{msg.message}</div>
                        <div style={{ fontSize: '10px', opacity: 0.5, marginTop: '5px', textAlign: 'right' }}>
                          {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>
            
            {/* Message Input */}
            <form onSubmit={sendMessage} style={{ 
              padding: '15px 20px', 
              borderTop: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              gap: '10px',
              background: 'rgba(0,0,0,0.2)'
            }}>
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                autoComplete="off"
                style={{
                  flex: 1,
                  padding: '12px 18px',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '25px',
                  outline: 'none',
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  color: 'white',
                  fontSize: '14px'
                }}
              />
              <button
                type="submit"
                style={{
                  padding: '12px 28px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '25px',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                Send
              </button>
            </form>
          </>
        ) : (
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100%',
            color: 'rgba(255,255,255,0.5)',
            flexDirection: 'column',
            gap: '10px'
          }}>
            <div style={{ fontSize: '50px' }}>💬</div>
            <p>Select a user to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default SimpleChat;