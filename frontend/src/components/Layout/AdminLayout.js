import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const AdminLayout = ({ children, user, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-gradient-to-r from-blue-700 to-blue-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-8">
              <Link to="/admin" className="text-xl font-bold">
                <span className="bg-white text-blue-900 px-3 py-1 rounded">Admin</span> Portal
              </Link>
              <div className="flex space-x-6 text-sm">
                <Link to="/admin" className="hover:text-blue-200 transition">
                  Chat Rooms
                </Link>
                <Link to="/admin/users" className="hover:text-blue-200 transition">
                  Manage Users
                </Link>
              </div>
            </div>

            <div className="flex items-center space-x-4 text-sm">
              <span className="bg-blue-800 px-3 py-1 rounded">
                {user?.name || user?.email || 'Admin'}
              </span>
              <a href="/" className="hover:text-blue-200 transition">Home Portal</a>
              <button
                onClick={handleLogout}
                className="bg-white text-blue-900 px-4 py-1.5 rounded hover:bg-gray-100 transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white text-center py-6 mt-12">
        <p className="text-sm">Admin Portal &copy; 2026 | Manage customer support efficiently</p>
      </footer>
    </div>
  );
};

export default AdminLayout;
