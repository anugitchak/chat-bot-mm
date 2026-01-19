import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [userName, setUserName] = useState('');
  const [showNameForm, setShowNameForm] = useState(true);
  const [roomUuid, setRoomUuid] = useState(null);
  const [ws, setWs] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (roomUuid && !ws) {
      connectWebSocket();
    }
    return () => {
      if (ws) {
        ws.close();
        setWs(null);
      }
    };
  }, [roomUuid]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const generateUuid = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  };

  const handleStartChat = async (e) => {
    e.preventDefault();
    if (!userName.trim()) return;

    const uuid = generateUuid();
    setShowNameForm(false);

    // Create room via API first
    try {
      const formData = new FormData();
      formData.append('name', userName);
      formData.append('url', window.location.href);

      const response = await fetch(`http://127.0.0.1:8000/chat/api/create-room/${uuid}/`, {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        console.log('✅ Room created successfully:', uuid);
        // Only set roomUuid after room is created successfully
        setRoomUuid(uuid);
      } else {
        console.error('❌ Failed to create room:', response.status);
        setMessages([{ 
          body: 'Failed to start chat. Please try again.', 
          sent_by: 'System', 
          system: true 
        }]);
      }
    } catch (error) {
      console.error('❌ Error creating room:', error);
      setMessages([{ 
        body: 'Connection error. Please refresh and try again.', 
        sent_by: 'System', 
        system: true 
      }]);
    }
  };

  const connectWebSocket = () => {
    try {
      const wsUrl = `ws://127.0.0.1:8000/ws/${roomUuid}/`;
      console.log('Connecting to WebSocket:', wsUrl);
      
      const websocket = new WebSocket(wsUrl);

      websocket.onopen = () => {
        console.log('✅ WebSocket connected successfully');
        setMessages([{ body: 'Connected! An agent will be with you shortly.', sent_by: 'System', system: true }]);
      };

      websocket.onmessage = (e) => {
        const data = JSON.parse(e.data);
        console.log('Received:', data);
        
        if (data.type === 'chat_message' || data.type === 'message') {
          setMessages(prev => [...prev, {
            body: data.message || data.body,
            sent_by: data.name || data.sent_by,
            created_at: new Date().toISOString()
          }]);
        }
      };

      websocket.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        setMessages(prev => [...prev, { 
          body: 'Connection error. Please try again.', 
          sent_by: 'System', 
          system: true 
        }]);
      };

      websocket.onclose = (e) => {
        console.log('WebSocket closed:', e.code, e.reason);
      };

      setWs(websocket);
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim()) return;
    
    if (!ws) {
      console.error('❌ WebSocket not initialized');
      alert('Chat connection not ready. Please wait...');
      return;
    }
    
    if (ws.readyState !== WebSocket.OPEN) {
      console.error('❌ WebSocket not open. State:', ws.readyState);
      alert('Connection lost. Please refresh and try again.');
      return;
    }

    const message = {
      type: 'message',
      message: messageInput,
      name: userName,
      agent: ''
    };

    console.log('📤 Sending message:', message);
    ws.send(JSON.stringify(message));
    setMessageInput('');
  };

  const handleCloseChat = () => {
    if (ws) ws.close();
    setChatOpen(false);
    setShowNameForm(true);
    setMessages([]);
    setRoomUuid(null);
    setWs(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      {/* Navigation */}
      <nav className="bg-rose-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-8">
              <button onClick={() => navigate('/')} className="text-2xl font-bold cursor-pointer hover:text-rose-200 transition">Anu</button>
              <div className="flex space-x-6 text-sm">
                <button onClick={() => navigate('/')} className="hover:text-rose-200 transition cursor-pointer">Home</button>
                <button onClick={() => navigate('/about')} className="hover:text-rose-200 transition cursor-pointer">About</button>
              </div>
            </div>
            <div className="flex items-center space-x-4 text-sm">
              <button onClick={() => navigate('/login')} className="hover:text-rose-200 transition cursor-pointer">Staff Login</button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl shadow-xl p-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-4">
                Welcome to Customer Support
              </h1>
              <p className="text-lg text-gray-600 mb-6">
                Need help? Click the chat icon in the bottom right to start a conversation with our support team. We're here to assist you 24/7!
              </p>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <span className="text-rose-600 text-xl">✓</span>
                  <p className="text-gray-700">Instant responses from our team</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-rose-600 text-xl">✓</span>
                  <p className="text-gray-700">Share files and screenshots</p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-rose-600 text-xl">✓</span>
                  <p className="text-gray-700">Get real-time assistance</p>
                </div>
              </div>
            </div>
            <div className="flex justify-center">
              <div className="w-64 h-64 bg-gradient-to-br from-rose-400 to-pink-500 rounded-full flex items-center justify-center text-white text-6xl">
                💬
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="text-lg font-semibold mb-2">Fast Response</h3>
            <p className="text-sm text-gray-600">Get answers to your questions within minutes</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-4xl mb-4">🔒</div>
            <h3 className="text-lg font-semibold mb-2">Secure & Private</h3>
            <p className="text-sm text-gray-600">Your conversations are encrypted and confidential</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <div className="text-4xl mb-4">👥</div>
            <h3 className="text-lg font-semibold mb-2">Expert Team</h3>
            <p className="text-sm text-gray-600">Trained professionals ready to help</p>
          </div>
        </div>
      </div>

      {/* Chat Widget Button */}
      {!chatOpen && (
        <button
          onClick={() => setChatOpen(true)}
          className="fixed bottom-6 right-6 bg-rose-600 hover:bg-rose-700 text-white rounded-full w-16 h-16 flex items-center justify-center shadow-2xl transition-all transform hover:scale-110"
          title="Start chat"
        >
          <span className="text-3xl">💬</span>
        </button>
      )}

      {/* Chat Window */}
      {chatOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[500px] bg-white rounded-lg shadow-2xl flex flex-col">
          {/* Chat Header */}
          <div className="bg-rose-600 text-white px-4 py-3 rounded-t-lg flex justify-between items-center">
            <h3 className="font-semibold">Customer Support</h3>
            <button onClick={handleCloseChat} className="text-white hover:text-gray-200 text-xl">
              ×
            </button>
          </div>

          {/* Name Form */}
          {showNameForm ? (
            <div className="flex-1 flex items-center justify-center p-6">
              <form onSubmit={handleStartChat} className="w-full">
                <h4 className="text-lg font-semibold mb-4 text-center">Start a conversation</h4>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-4 py-2 border border-gray-300 rounded mb-4 focus:outline-none focus:border-rose-500"
                  required
                />
                <button
                  type="submit"
                  className="w-full bg-rose-600 hover:bg-rose-700 text-white py-2 rounded transition"
                >
                  Start Chat
                </button>
              </form>
            </div>
          ) : (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                {messages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${msg.sent_by === userName ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] px-4 py-2 rounded-lg ${
                        msg.system
                          ? 'bg-blue-100 text-blue-800 text-sm text-center'
                          : msg.sent_by === userName
                          ? 'bg-rose-600 text-white'
                          : 'bg-white text-gray-800 shadow'
                      }`}
                    >
                      {!msg.system && (
                        <p className="text-xs font-semibold mb-1 opacity-75">
                          {msg.sent_by}
                        </p>
                      )}
                      <p className="text-sm">{msg.body}</p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="border-t border-gray-200 p-3">
                <form onSubmit={handleSendMessage} className="flex space-x-2">
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-rose-500"
                  />
                  <button
                    type="submit"
                    className="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded text-sm transition"
                  >
                    Send
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      )}

      {/* Footer */}
      <footer className="bg-gray-800 text-white text-center py-6 mt-12">
        <p className="text-sm">Customer Support Portal &copy; 2026 | We're here to help!</p>
      </footer>
    </div>
  );
};

export default Home;
