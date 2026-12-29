import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import LoginPage from './components/LoginPage';
import ThresholdManager from './components/ThresholdManager';
import ScheduleManager from './components/ScheduleManager';
import EmailConfigManager from './components/EmailConfigManager';
import AuditLogViewer from './components/AuditLogViewer';
import AdminAccountsManager from './components/AdminAccountsManager';
import api from './api';

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('thresholds');
  const [toasts, setToasts] = useState([]);

  // Verify existing session with backend so restarted/revoked tokens prompt clean re-login
  useEffect(() => {
    const savedToken = localStorage.getItem('tnga_admin_token');
    if (!savedToken) return;
    api.get('/auth/verify')
      .then((res) => {
        if (res.data?.success && res.data.user) {
          setUser(res.data.user);
          localStorage.setItem('tnga_admin_user', JSON.stringify(res.data.user));
        }
      })
      .catch(() => {
        localStorage.removeItem('tnga_admin_token');
        localStorage.removeItem('tnga_admin_user');
        setUser(null);
      });
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setActiveTab('thresholds');
    const label = userData.name && userData.role !== 'SUPER_ADMIN'
      ? `${userData.employeeId} (${userData.name})`
      : (userData.employeeId || userData.username);
    showToast(`Welcome back, ${label}!`);
  };

  const handleLogout = () => {
    api.post('/auth/logout').catch(() => {});
    localStorage.removeItem('tnga_admin_token');
    localStorage.removeItem('tnga_admin_user');
    setUser(null);
  };

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  if (!user) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="admin-shell">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={handleLogout}
      />

      <main className="page-container">
        {activeTab === 'thresholds' && <ThresholdManager showToast={showToast} />}
        {activeTab === 'schedule' && <ScheduleManager showToast={showToast} />}
        {activeTab === 'email' && <EmailConfigManager showToast={showToast} />}
        {activeTab === 'audit' && <AuditLogViewer showToast={showToast} />}
        {activeTab === 'users' && user?.role === 'SUPER_ADMIN' && (
          <AdminAccountsManager showToast={showToast} />
        )}
      </main>

      {/* Modern Toast Notification Stack */}
      <div className="toast-rack">
        {toasts.map(t => (
          <div key={t.id} className="toast-msg" style={{
            background: t.type === 'error' ? '#b91c1c' : '#0f172a'
          }}>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
