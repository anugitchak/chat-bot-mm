import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    // Refresh every 5 seconds
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const [roomsRes, usersRes] = await Promise.all([
        axios.get('/chat/api/rooms/', config),
        axios.get('/chat/api/users/', config)
      ]);

      setRooms(roomsRes.data);
      setUsers(usersRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const handleDeleteRoom = async (uuid) => {
    if (!window.confirm('Are you sure you want to delete this room?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/chat/api/rooms/${uuid}/delete/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (error) {
      console.error('Error deleting room:', error);
      alert('Failed to delete room');
    }
  };

  const handleJoinRoom = async (uuid) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/chat/api/rooms/${uuid}/join/`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Redirect to room
      window.location.href = `/admin/room/${uuid}`;
    } catch (error) {
      console.error('Error joining room:', error);
      alert('Failed to join room');
    }
  };

  const waitingRooms = rooms.filter(r => r.status === 'waiting').length;
  const activeRooms = rooms.filter(r => r.status === 'active').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div>
      {/* Stats Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
          <p className="text-gray-500 text-xs uppercase tracking-wide mb-2">Total Rooms</p>
          <p className="text-2xl font-bold text-gray-800">{rooms.length}</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
          <p className="text-gray-500 text-xs uppercase tracking-wide mb-2">Waiting</p>
          <p className="text-2xl font-bold text-yellow-600">{waitingRooms}</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
          <p className="text-gray-500 text-xs uppercase tracking-wide mb-2">Active</p>
          <p className="text-2xl font-bold text-green-600">{activeRooms}</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
          <p className="text-gray-500 text-xs uppercase tracking-wide mb-2">Agents</p>
          <p className="text-2xl font-bold text-blue-600">{users.length}</p>
        </div>
      </div>

      {/* Chat Rooms Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-800">Active Chat Rooms</h2>
          <p className="text-xs text-gray-500 mt-1">Monitor and manage customer conversations</p>
        </div>
        <div className="p-6">
          {rooms.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400 text-sm">No active chat rooms</p>
              <p className="text-gray-400 text-xs mt-1">New conversations will appear here automatically</p>
            </div>
          ) : (
            <div className="space-y-4">
              {rooms.map((room) => (
                <div
                  key={room.uuid}
                  className="bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-all p-4 flex items-center justify-between"
                >
                  {/* Left: Client Info */}
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      {/* Status Badge */}
                      <span
                        className={`inline-block px-2 py-1 text-xs font-semibold rounded ${
                          room.status === 'waiting'
                            ? 'bg-yellow-100 text-yellow-800'
                            : room.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {room.status.toUpperCase()}
                      </span>

                      {/* Client Name */}
                      <h3 className="font-semibold text-gray-800">{room.client}</h3>
                    </div>

                    <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                      <span>{new Date(room.created_at).toLocaleString()}</span>
                      <span>•</span>
                      <span>
                        Agent: <span className="font-medium text-gray-700">{room.agent?.name || 'Unassigned'}</span>
                      </span>
                      <span>•</span>
                      <span className="font-mono">{room.uuid.slice(0, 8)}</span>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center space-x-2">
                    {room.status === 'waiting' ? (
                      <button
                        onClick={() => handleJoinRoom(room.uuid)}
                        className="px-4 py-2 text-sm font-medium rounded transition bg-yellow-600 hover:bg-yellow-700 text-white"
                      >
                        Join
                      </button>
                    ) : (
                      <Link
                        to={`/admin/room/${room.uuid}`}
                        className={`px-4 py-2 text-sm font-medium rounded transition ${
                          room.status === 'active'
                            ? 'bg-green-600 hover:bg-green-700 text-white'
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                      >
                        View
                      </Link>
                    )}
                    <button
                      onClick={() => handleDeleteRoom(room.uuid)}
                      className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition"
                      title="Delete room"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
