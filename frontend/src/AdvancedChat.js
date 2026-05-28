import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import axios from 'axios';

function AdvancedChat({ user }) {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState({});
  const [newMessage, setNewMessage] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [typing, setTyping] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [unreadCounts, setUnreadCounts] = useState({});
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const userId = localStorage.getItem('userId');
  const userName = localStorage.getItem('userName');

  // Emoji list
  const emojis = ['😊', '😂', '❤️', '👍', '🎉', '🔥', '✨', '💯', '😎', '🥳', '🤔', '😢', '🙏', '💪', '👋', '💀', '🥺', '😭', '😍', '🤣'];

  // Load messages from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(`chat_messages_${userId}`);
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch(e) {}
    }
    const savedUnread = localStorage.getItem(`chat_unread_${userId}`);
    if (savedUnread) {
      try {
        setUnreadCounts(JSON.parse(savedUnread));
      } catch(e) {}
    }
  }, []);

  // Save messages to localStorage
  useEffect(() => {
    if (Object.keys(messages).length > 0) {
      localStorage.setItem(`chat_messages_${userId}`, JSON.stringify(messages));
    }
  }, [messages]);

  // Save unread counts
  useEffect(() => {
    localStorage.setItem(`chat_unread_${userId}`, JSON.stringify(unreadCounts));
  }, [unreadCounts]);

  // Clear unread when selecting a user
  useEffect(() => {
    if (selectedUser) {
      setUnreadCounts(prev => ({ ...prev, [selectedUser]: 0 }));
    }
  }, [selectedUser]);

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
      console.log('✅ Socket connected!');
      newSocket.emit('user-joined', userId);
    });

    newSocket.on('online-users', (users) => {
      console.log('Online users:', users);
      setOnlineUsers(users);
    });

    newSocket.on('new-message', (message) => {
      console.log('New message received:', message);
      const otherUser = message.from === userId ? message.to : message.from;
      
      // Add to messages
      setMessages(prev => {
        const userMessages = prev[otherUser] || [];
        return {
          ...prev,
          [otherUser]: [...userMessages, message]
        };
      });
      
      // Increment unread count if not currently selected
      if (selectedUser !== otherUser) {
        setUnreadCounts(prev => ({
          ...prev,
          [otherUser]: (prev[otherUser] || 0) + 1
        }));
      }
    });

    newSocket.on('user-typing', (data) => {
      if (data.from === selectedUser) {
        setTypingUser(data.fromName);
        setTimeout(() => setTypingUser(null), 1500);
      }
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, selectedUser]);

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    
    if (!typing && socket && selectedUser) {
      setTyping(true);
      socket.emit('typing', { to: selectedUser, from: userId, fromName: userName });
    }
    
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setTyping(false);
    }, 1000);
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
    
    setMessages(prev => {
      const userMessages = prev[selectedUser] || [];
      return {
        ...prev,
        [selectedUser]: [...userMessages, messageData]
      };
    });
    
    setNewMessage('');
    setTyping(false);
  };

  const addEmoji = (emoji) => {
    setNewMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const isUserOnline = (uid) => onlineUsers.includes(uid);

  const currentMessages = selectedUser ? (messages[selectedUser] || []) : [];
  
  // Filter users by search
  const filteredUsers = allUsers.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTime = (date) => {
    const msgDate = new Date(date);
    const now = new Date();
    const isToday = msgDate.toDateString() === now.toDateString();
    
    if (isToday) {
      return msgDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return msgDate.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      height: 'calc(100vh - 100px)', 
      maxWidth: '1300px', 
      margin: '0 auto',
      background: 'rgba(15, 15, 35, 0.7)',
      backdropFilter: 'blur(20px)',
      borderRadius: '24px',
      overflow: 'hidden',
      border: '1px solid rgba(255,255,255,0.1)',
      boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
    }}>
      
      {/* Users Sidebar */}
      <div style={{ 
        width: '320px', 
        borderRight: '1px solid rgba(255,255,255,0.1)', 
        display: 'flex',
        flexDirection: 'column',
        background: 'rgba(0,0,0,0.3)'
      }}>
        {/* Sidebar Header */}
        <div style={{ 
          padding: '20px', 
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(0,0,0,0.2)'
        }}>
          <h2 style={{ color: 'white', margin: '0 0 5px 0', fontSize: '20px' }}>💬 Messages</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', margin: 0 }}>
            {onlineUsers.length} online · {allUsers.length} total
          </p>
        </div>
        
        {/* Search Bar */}
        <div style={{ padding: '15px 20px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '12px',
            padding: '8px 15px',
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
            <span style={{ color: 'rgba(255,255,255,0.5)', marginRight: '10px' }}>🔍</span>
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'white',
                fontSize: '14px'
              }}
            />
          </div>
        </div>
        
        {/* Users List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 12px 12px 12px' }}>
          {filteredUsers.length === 0 && (
            <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)', padding: '40px 20px' }}>
              <p>No users found</p>
            </div>
          )}
          {filteredUsers.map(u => {
            const lastMessage = (messages[u._id] || []).slice(-1)[0];
            const unreadCount = unreadCounts[u._id] || 0;
            const isOnline = isUserOnline(u._id);
            
            return (
              <div
                key={u._id}
                onClick={() => setSelectedUser(u._id)}
                style={{
                  padding: '12px',
                  margin: '6px 0',
                  background: selectedUser === u._id ? 'rgba(102, 126, 234, 0.3)' : 'rgba(255,255,255,0.03)',
                  borderRadius: '16px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  border: selectedUser === u._id ? '1px solid rgba(102, 126, 234, 0.5)' : '1px solid transparent'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {/* Avatar */}
                  <div style={{
                    width: '48px',
                    height: '48px',
                    background: `linear-gradient(135deg, ${isOnline ? '#4CAF50' : '#666'}, ${isOnline ? '#2E7D32' : '#444'})`,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    color: 'white',
                    position: 'relative'
                  }}>
                    {u.name?.charAt(0).toUpperCase()}
                    {isOnline && (
                      <div style={{
                        position: 'absolute',
                        bottom: '2px',
                        right: '2px',
                        width: '12px',
                        height: '12px',
                        background: '#4CAF50',
                        borderRadius: '50%',
                        border: '2px solid #1a1a3a'
                      }} />
                    )}
                  </div>
                  
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <div style={{ color: 'white', fontWeight: selectedUser === u._id ? '600' : '500', fontSize: '15px' }}>
                        {u.name}
                      </div>
                      {lastMessage && (
                        <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>
                          {formatTime(lastMessage.timestamp)}
                        </div>
                      )}
                    </div>
                    {lastMessage && (
                      <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {lastMessage.from === userId ? 'You: ' : ''}{lastMessage.message}
                      </div>
                    )}
                  </div>
                  
                  {unreadCount > 0 && (
                    <div style={{
                      background: '#f44336',
                      color: 'white',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      borderRadius: '12px',
                      padding: '2px 8px',
                      minWidth: '20px',
                      textAlign: 'center'
                    }}>
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chat Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {selectedUser ? (
          <>
            {/* Chat Header */}
            <div style={{ 
              padding: '15px 25px', 
              borderBottom: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(0,0,0,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{
                  width: '50px',
                  height: '50px',
                  background: `linear-gradient(135deg, ${isUserOnline(selectedUser) ? '#4CAF50' : '#666'}, ${isUserOnline(selectedUser) ? '#2E7D32' : '#444'})`,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '22px',
                  color: 'white'
                }}>
                  {allUsers.find(u => u._id === selectedUser)?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 style={{ color: 'white', margin: 0, fontSize: '18px' }}>
                    {allUsers.find(u => u._id === selectedUser)?.name}
                  </h3>
                  <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: isUserOnline(selectedUser) ? '#4CAF50' : 'rgba(255,255,255,0.5)' }}>
                    {isUserOnline(selectedUser) ? '🟢 Online' : '⚫ Offline'}
                  </p>
                </div>
              </div>
              
              {/* Typing indicator in header */}
              {typingUser && (
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12px', fontStyle: 'italic' }}>
                  {typingUser} is typing...
                </div>
              )}
            </div>
            
            {/* Messages Area */}
            <div style={{ 
              flex: 1, 
              overflowY: 'auto', 
              padding: '20px 25px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              background: 'rgba(0,0,0,0.1)'
            }}>
              {currentMessages.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.5)', marginTop: '50px' }}>
                  <div style={{ fontSize: '60px', marginBottom: '15px' }}>💬</div>
                  <p>No messages yet</p>
                  <p style={{ fontSize: '12px' }}>Say hello to start the conversation!</p>
                </div>
              ) : (
                currentMessages.map((msg, idx) => {
                  const isOwnMessage = msg.from === userId;
                  const showAvatar = !isOwnMessage && (idx === 0 || currentMessages[idx-1]?.from !== msg.from);
                  
                  return (
                    <div key={idx} style={{
                      display: 'flex',
                      justifyContent: isOwnMessage ? 'flex-end' : 'flex-start',
                      alignItems: 'flex-end',
                      gap: '8px'
                    }}>
                      {!isOwnMessage && showAvatar && (
                        <div style={{
                          width: '32px',
                          height: '32px',
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '14px',
                          color: 'white',
                          flexShrink: 0
                        }}>
                          {msg.fromName?.charAt(0).toUpperCase()}
                        </div>
                      )}
                      {!isOwnMessage && !showAvatar && <div style={{ width: '32px', flexShrink: 0 }} />}
                      
                      <div style={{
                        maxWidth: '65%',
                        background: isOwnMessage 
                          ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                          : 'rgba(255,255,255,0.1)',
                        color: 'white',
                        padding: '10px 16px',
                        borderRadius: isOwnMessage ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                        wordWrap: 'break-word',
                        boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                      }}>
                        {!isOwnMessage && showAvatar && (
                          <div style={{ fontSize: '11px', fontWeight: 'bold', marginBottom: '4px', color: '#aaa' }}>
                            {msg.fromName}
                          </div>
                        )}
                        <div style={{ fontSize: '14px', lineHeight: '1.4' }}>{msg.message}</div>
                        <div style={{ fontSize: '10px', opacity: 0.5, marginTop: '5px', textAlign: 'right' }}>
                          {formatTime(msg.timestamp)}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              {typingUser && !currentMessages.length && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    color: 'white'
                  }}>
                    {allUsers.find(u => u._id === selectedUser)?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div style={{
                    background: 'rgba(255,255,255,0.1)',
                    padding: '10px 16px',
                    borderRadius: '20px',
                    color: 'rgba(255,255,255,0.6)',
                    fontSize: '13px'
                  }}>
                    {typingUser} is typing...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
            
            {/* Message Input */}
            <form onSubmit={sendMessage} style={{ 
              padding: '15px 25px', 
              borderTop: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              gap: '12px',
              background: 'rgba(0,0,0,0.2)',
              alignItems: 'center'
            }}>
              {/* Emoji Button */}
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '40px',
                    height: '40px',
                    cursor: 'pointer',
                    fontSize: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  😊
                </button>
                {showEmojiPicker && (
                  <div style={{
                    position: 'absolute',
                    bottom: '50px',
                    left: 0,
                    background: '#1a1a3a',
                    borderRadius: '16px',
                    padding: '10px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(8, 1fr)',
                    gap: '8px',
                    border: '1px solid rgba(255,255,255,0.1)',
                    zIndex: 100
                  }}>
                    {emojis.map(emoji => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => addEmoji(emoji)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          fontSize: '24px',
                          cursor: 'pointer',
                          padding: '5px',
                          borderRadius: '8px',
                          transition: 'background 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <input
                type="text"
                value={newMessage}
                onChange={handleTyping}
                placeholder="Type a message..."
                autoComplete="off"
                style={{
                  flex: 1,
                  padding: '12px 18px',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '28px',
                  outline: 'none',
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  color: 'white',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
              />
              
              <button
                type="submit"
                style={{
                  padding: '12px 28px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '28px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '14px',
                  transition: 'transform 0.1s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                Send ✈️
              </button>
            </form>
          </>
        ) : (
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100%',
            color: 'rgba(255,255,255,0.4)',
            flexDirection: 'column',
            gap: '15px'
          }}>
            <div style={{ fontSize: '80px', opacity: 0.6 }}>💬</div>
            <p style={{ fontSize: '16px' }}>Select a user to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdvancedChat;