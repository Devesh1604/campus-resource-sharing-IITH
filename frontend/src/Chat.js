import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import axios from 'axios';

function Chat({ user }) {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const userId = localStorage.getItem('userId');
  const userName = localStorage.getItem('userName');

  // Fetch all users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/users');
      const otherUsers = response.data.filter(u => u._id !== userId);
      setAllUsers(otherUsers);
      console.log('Users loaded:', otherUsers.length);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load messages from localStorage for specific chat
  const loadMessages = (otherUserId) => {
    const savedMessages = localStorage.getItem(`chat_${userId}_${otherUserId}`);
    if (savedMessages) {
      return JSON.parse(savedMessages);
    }
    return [];
  };

  // Save messages to localStorage
  const saveMessages = (otherUserId, newMessages) => {
    localStorage.setItem(`chat_${userId}_${otherUserId}`, JSON.stringify(newMessages));
  };

  // Update messages when selected user changes
  useEffect(() => {
    if (selectedUser) {
      const saved = loadMessages(selectedUser);
      setMessages(saved);
    } else {
      setMessages([]);
    }
  }, [selectedUser]);

  useEffect(() => {
    fetchUsers();
    
    // Connect to socket
    const newSocket = io('http://localhost:5000', {
      transports: ['websocket', 'polling']
    });
    setSocket(newSocket);
    
    newSocket.on('connect', () => {
      console.log('Socket connected:', newSocket.id);
      newSocket.emit('user-joined', userId);
    });
    
    newSocket.on('online-users', (users) => {
      console.log('Online users:', users);
      setOnlineUsers(users);
    });
    
    newSocket.on('new-message', (message) => {
      console.log('New message received:', message);
      
      // Add message to current chat if it's from selected user
      if (selectedUser === message.from) {
        setMessages(prev => {
          const updated = [...prev, message];
          saveMessages(selectedUser, updated);
          return updated;
        });
      } else {
        // Message from another user - we'll show notification later
        console.log(`Message from ${message.fromName} (not current chat)`);
      }
    });
    
    newSocket.on('message-sent', (data) => {
      console.log('Message sent confirmation:', data);
    });
    
    newSocket.on('message-error', (data) => {
      console.error('Message error:', data);
      alert('User is offline. Message not delivered.');
    });
    
    return () => {
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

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
    
    console.log('Sending message:', messageData);
    socket.emit('send-message', messageData);
    
    // Add to local messages
    setMessages(prev => {
      const updated = [...prev, messageData];
      saveMessages(selectedUser, updated);
      return updated;
    });
    
    setNewMessage('');
  };

  const isUserOnline = (userId) => {
    return onlineUsers.includes(userId);
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: 'calc(100vh - 100px)' 
      }}>
        <p style={{ color: 'white' }}>Loading chats...</p>
      </div>
    );
  }

  return (
    <div style={{ 
      display: 'flex', 
      height: 'calc(100vh - 100px)', 
      maxWidth: '1200px', 
      margin: '0 auto',
      background: 'rgba(20, 20, 50, 0.6)',
      backdropFilter: 'blur(15px)',
      borderRadius: '20px',
      overflow: 'hidden',
      border: '1px solid rgba(255,255,255,0.1)'
    }}>
      
      {/* Users List Sidebar */}
      <div style={{
        width: '300px',
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        borderRight: '1px solid rgba(255,255,255,0.1)',
        overflowY: 'auto'
      }}>
        <div style={{ 
          padding: '20px', 
          borderBottom: '1px solid rgba(255,255,255,0.1)', 
          backgroundColor: 'rgba(0, 0, 0, 0.2)'
        }}>
          <h3 style={{ margin: 0, color: 'white' }}>💬 Messages</h3>
          <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: 'rgba(255,255,255,0.6)' }}>
            {onlineUsers.length} online now
          </p>
        </div>
        
        {allUsers.length === 0 ? (
          <div style={{ padding: '40px 20px', textAlign: 'center', color: 'rgba(255,255,255,0.5)' }}>
            <p>No other users found</p>
            <p style={{ fontSize: '12px', marginTop: '10px' }}>Register another account to start chatting</p>
          </div>
        ) : (
          allUsers.map((otherUser) => {
            const isOnline = isUserOnline(otherUser._id);
            return (
              <div
                key={otherUser._id}
                onClick={() => setSelectedUser(otherUser._id)}
                style={{
                  padding: '15px 20px',
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                  cursor: 'pointer',
                  backgroundColor: selectedUser === otherUser._id ? 'rgba(102, 126, 234, 0.3)' : 'transparent',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  if (selectedUser !== otherUser._id) {
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedUser !== otherUser._id) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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
                      {otherUser.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <strong style={{ color: 'white' }}>{otherUser.name}</strong>
                    </div>
                  </div>
                  <div style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: isOnline ? '#4CAF50' : '#666',
                    boxShadow: isOnline ? '0 0 5px #4CAF50' : 'none'
                  }} />
                </div>
              </div>
            );
          })
        )}
      </div>
      
      {/* Chat Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'rgba(0, 0, 0, 0.2)' }}>
        {selectedUser ? (
          <>
            {/* Chat Header */}
            <div style={{
              padding: '15px 20px',
              borderBottom: '1px solid rgba(255,255,255,0.1)',
              backgroundColor: 'rgba(0, 0, 0, 0.3)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '45px',
                  height: '45px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  color: 'white'
                }}>
                  {allUsers.find(u => u._id === selectedUser)?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 style={{ margin: 0, color: 'white' }}>
                    {allUsers.find(u => u._id === selectedUser)?.name}
                  </h3>
                  <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: isUserOnline(selectedUser) ? '#4CAF50' : 'rgba(255,255,255,0.5)' }}>
                    {isUserOnline(selectedUser) ? '🟢 Online' : '⚫ Offline'}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Messages Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {messages.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)', marginTop: '50px' }}>
                  <p>No messages yet</p>
                  <p style={{ fontSize: '12px' }}>Say hello to start the conversation!</p>
                </div>
              ) : (
                messages.map((msg, index) => {
                  const isOwnMessage = msg.from === userId;
                  return (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        justifyContent: isOwnMessage ? 'flex-end' : 'flex-start',
                        animation: 'fadeIn 0.3s ease'
                      }}
                    >
                      <div style={{
                        maxWidth: '70%',
                        padding: '10px 15px',
                        borderRadius: '18px',
                        background: isOwnMessage 
                          ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                          : 'rgba(255, 255, 255, 0.1)',
                        color: 'white',
                        wordWrap: 'break-word'
                      }}>
                        {!isOwnMessage && (
                          <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '4px', color: '#aaa' }}>
                            {msg.fromName}
                          </div>
                        )}
                        <div>{msg.message}</div>
                        <div style={{
                          fontSize: '10px',
                          marginTop: '5px',
                          opacity: 0.6,
                          textAlign: 'right'
                        }}>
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
              backgroundColor: 'rgba(0, 0, 0, 0.3)'
            }}>
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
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
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.2)'}
              />
              <button
                type="submit"
                style={{
                  padding: '12px 24px',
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
            {allUsers.length === 0 && (
              <p style={{ fontSize: '12px', marginTop: '10px' }}>
                👉 Register another account to see users here
              </p>
            )}
          </div>
        )}
      </div>
      
      <style>
        {`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          div::-webkit-scrollbar {
            width: 6px;
          }
          
          div::-webkit-scrollbar-track {
            background: rgba(255,255,255,0.05);
            border-radius: 10px;
          }
          
          div::-webkit-scrollbar-thumb {
            background: rgba(102, 126, 234, 0.5);
            borderRadius: 10px;
          }
        `}
      </style>
    </div>
  );
}

export default Chat;