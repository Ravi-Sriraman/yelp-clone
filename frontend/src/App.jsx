import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import UserRegistration from './components/UserRegistration';
import BusinessRegistration from './components/BusinessRegistration';
import BusinessList from './components/BusinessList';
import BusinessDetails from './components/BusinessDetails';
import Login from './components/Login';
import Toast from './components/Toast';
import { authAPI, onAuthEvent } from './services/api';
import './App.css';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    // Subscribe to auth events
    const unsubscribe = onAuthEvent((event) => {
      if (event.type === 'AUTH_ERROR') {
        setCurrentUser(null);
        showToast(event.message, 'error');
      }
    });

    // Check for existing authentication on app load
    const checkAuth = async () => {
      const token = localStorage.getItem('authToken');
      const storedUser = localStorage.getItem('currentUser');

      if (token && storedUser) {
        try {
          // Validate token with backend
          const response = await authAPI.validateToken();
          setCurrentUser(JSON.parse(storedUser));
        } catch (error) {
          // Token is invalid, clear storage
          localStorage.removeItem('authToken');
          localStorage.removeItem('currentUser');
        }
      }
      setLoading(false);
    };

    checkAuth();

    // Cleanup subscription
    return unsubscribe;
  }, []);

  const showToast = (message, type = 'info') => {
    const id = Date.now();
    const newToast = { id, message, type };
    setToasts(prev => [...prev, newToast]);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const handleAuth = (authData) => {
    if (authData.user) {
      setCurrentUser(authData.user);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    setCurrentUser(null);
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <div className="nav-brand">
            <Link to="/">Yelp Clone</Link>
          </div>
          <div className="nav-links">
            {currentUser && <Link to="/businesses">Browse Businesses</Link>}
            {currentUser ? (
              <>
                <Link to="/register-business">Add Business</Link>
                <span className="user-info">
                  Welcome, {currentUser.firstName} {currentUser.lastName}
                </span>
                <button onClick={handleLogout} className="logout-btn">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/register">Register</Link>
              </>
            )}
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route
              path="/"
              element={
                <div className="home">
                  <h1>Welcome to Yelp Clone</h1>
                  <p>Discover and review local businesses</p>
                  <div className="home-actions">
                    {currentUser && (
                      <Link to="/businesses" className="btn btn-primary">
                        Browse Businesses
                      </Link>
                    )}
                    {!currentUser && (
                      <Link to="/register" className="btn btn-secondary">
                        Register
                      </Link>
                    )}
                  </div>
                </div>
              }
            />

            <Route
              path="/login"
              element={
                currentUser ? (
                  <Navigate to="/" replace />
                ) : (
                  <Login onLogin={handleAuth} showToast={showToast} />
                )
              }
            />

            <Route
              path="/register"
              element={
                currentUser ? (
                  <Navigate to="/" replace />
                ) : (
                  <UserRegistration onUserCreated={handleAuth} showToast={showToast} />
                )
              }
            />

            <Route
              path="/register-business"
              element={
                currentUser ? (
                  <BusinessRegistration
                    currentUser={currentUser}
                    onBusinessCreated={(business) => {
                      showToast('Business created successfully!', 'success');
                    }}
                    showToast={showToast}
                  />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />

            <Route path="/businesses" element={<BusinessList showToast={showToast} />} />
            <Route path="/businesses/:id" element={<BusinessDetails showToast={showToast} />} />
          </Routes>
        </main>

        {/* Toast notifications */}
        <div className="toast-container">
          {toasts.map(toast => (
            <Toast
              key={toast.id}
              message={toast.message}
              type={toast.type}
              onClose={() => removeToast(toast.id)}
            />
          ))}
        </div>
      </div>
    </Router>
  );
}

export default App
