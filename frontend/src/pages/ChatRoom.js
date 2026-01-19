import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const ChatRoom = () => {
  const { uuid } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState('');
  const [ws, setWs] = useState(null);
  const messagesEndRef = useRef(null);
  const wsRef = useRef(null);

  useEffect(() => {
    console.log('🔄 Component mounted or UUID changed:', uuid);
    fetchRoomData();
    
    return () => {
      // Clean up WebSocket on unmount
      console.log('🧹 Cleaning up component');
      if (wsRef.current) {
        console.log('Closing WebSocket connection');
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [uuid]);

  useEffect(() => {
    if (room && !ws) {
      console.log('🔌 Connecting WebSocket for room:', room.uuid);
      connectWebSocket();
    }
  }, [room, ws]);

  useEffect(() => {
    scrollToBottom();
    console.log('📝 Current messages in state:', messages.length);
  }, [messages]);

  const fetchRoomData = async () => {
    try {
      const response = await axios.get(`http://127.0.0.1:8000/chat/api/rooms/${uuid}/`);
      console.log('✅ Room data loaded:', response.data);
      console.log('📩 Messages count:', response.data.messages?.length || 0);
      setRoom(response.data);
      
      // Set messages from API response
      const loadedMessages = response.data.messages || [];
      console.log('Setting messages:', loadedMessages);
      setMessages(loadedMessages);
    } catch (error) {
      console.error('❌ Error fetching room:', error);
      // Don't navigate away, just show a basic room structure
      setRoom({ uuid: uuid, client: 'Guest', status: 'active' });
      // Keep existing messages if any, don't reset to empty
      console.log('Using fallback room structure, keeping existing messages');
    }
  };

  const connectWebSocket = () => {
    try {
      // Connect to Django backend WebSocket (port 8000)
      const wsUrl = `ws://127.0.0.1:8000/ws/${uuid}/`;
      console.log('🔌 Connecting to WebSocket:', wsUrl);
      
      const websocket = new WebSocket(wsUrl);

      websocket.onopen = () => {
        console.log('✅ WebSocket connected successfully');
      };

      websocket.onmessage = (e) => {
        console.log('📨 Received message:', e.data);
        const data = JSON.parse(e.data);
        
        // Handle different message types
        if (data.type === 'chat_message' || data.type === 'message') {
          setMessages((prev) => [...prev, {
            body: data.message || data.body,
            sent_by: data.name || data.sent_by,
            created_at: new Date().toISOString(),
            message_type: 'text'
          }]);
        }
      };

      websocket.onerror = (e) => {
        console.error('❌ WebSocket error:', e);
      };

      websocket.onclose = () => {
        console.log('🔌 WebSocket closed');
        wsRef.current = null;
        setWs(null);
      };

      wsRef.current = websocket;
      setWs(websocket);
    } catch (error) {
      console.error('❌ Failed to connect WebSocket:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim()) {
      return;
    }

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    // Check if WebSocket is ready
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      console.warn('WebSocket not ready, using REST API fallback');
      // Fallback to REST API
      sendMessageViaAPI(messageInput, user);
      return;
    }

    try {
      const message = {
        type: 'message',
        message: messageInput,
        name: user.name || user.email,
        agent: user.id ? user.id.toString() : ''
      };

      console.log('Sending message:', message);
      ws.send(JSON.stringify(message));
      
      // Clear input immediately but don't add to messages
      // WebSocket will receive the message back and add it
      setMessageInput('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    }
  };

  const sendMessageViaAPI = async (messageText, user) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`/chat/api/rooms/${uuid}/send-message/`, {
        message: messageText,
        sent_by: user.name || user.email
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        // Add message to UI
        setMessages((prev) => [...prev, response.data.message]);
        setMessageInput('');
      }
    } catch (error) {
      console.error('Error sending message via API:', error);
      alert('Failed to send message. Please try again.');
    }
  };

  if (!room) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading room...</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-[calc(100vh-12rem)]">
      {/* Room Header */}
      <div className="border-b border-gray-200 px-6 py-4 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Chat with {room.client}</h2>
          <p className="text-xs text-gray-500 mt-1">
            Status: <span className={`font-semibold ${room.status === 'active' ? 'text-green-600' : 'text-yellow-600'}`}>
              {room.status.toUpperCase()}
            </span>
          </p>
        </div>
        <button
          onClick={() => navigate('/admin')}
          className="px-4 py-2 text-sm bg-gray-200 hover:bg-gray-300 rounded transition"
        >
          Back to Dashboard
        </button>
      </div>

      {/* Messages */}
      <div className="p-6 h-[calc(100%-10rem)] overflow-y-auto">
        <div className="space-y-4">
          {messages && messages.length > 0 ? (
            messages.map((msg, index) => {
              const user = JSON.parse(localStorage.getItem('user') || '{}');
              const isOwnMessage = msg.sent_by === user.name || msg.sent_by === user.email;
              
              return (
                <div
                  key={index}
                  className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-md px-4 py-2 rounded-lg ${
                      isOwnMessage
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-800'
                    }`}
                  >
                    <p className="text-xs font-semibold mb-1">{msg.sent_by}</p>
                    <p>{msg.body || msg.message}</p>
                    {msg.created_at && (
                      <p className="text-xs mt-1 opacity-75">
                        {new Date(msg.created_at).toLocaleTimeString()}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center text-gray-400 py-8">
              No messages yet. Start the conversation!
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Message Input */}
      <div className="border-t border-gray-200 px-6 py-4">
        <form onSubmit={handleSendMessage} className="flex space-x-2">
          <input
            type="text"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatRoom;
