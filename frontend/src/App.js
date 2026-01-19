import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './components/Layout/AdminLayout';
import Dashboard from './pages/Dashboard';
import ChatRoom from './pages/ChatRoom';
import UserManagement from './pages/UserManagement';
import Login from './pages/Login';
import Home from './pages/Home';

function App() {
  // Initialize auth state from localStorage immediately to prevent redirect on refresh
  const [isAuthenticated, setIsAuthenticated] = React.useState(() => {
    return !!localStorage.getItem('token');
  });
  const [user, setUser] = React.useState(() => {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  });
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    // Verify token on mount
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      setUser(userData);
    }
    setLoading(false);
  }, []);

  const handleLogin = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setIsAuthenticated(true);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <Router>
      <Routes>
        {/* Public Home Portal */}
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        
        {/* Admin Login */}
        <Route 
          path="/login" 
          element={
            isAuthenticated ? <Navigate to="/admin" replace /> : <Login onLogin={handleLogin} />
          } 
        />

        {/* Protected Admin Routes */}
        {isAuthenticated ? (
          <Route path="/admin/*" element={
            <AdminLayout user={user} onLogout={handleLogout}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/room/:uuid" element={<ChatRoom />} />
                <Route path="/users" element={<UserManagement />} />
              </Routes>
            </AdminLayout>
          } />
        ) : (
          <Route path="/admin/*" element={<Navigate to="/login" replace />} />
        )}

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
