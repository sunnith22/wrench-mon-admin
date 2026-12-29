import React, { useState, useEffect } from 'react';
import {
  UserPlus,
  Users,
  KeyRound,
  Trash2,
  ShieldCheck,
  Eye,
  EyeOff,
  X,
  CheckCircle2,
  Ban,
  RefreshCw
} from 'lucide-react';
import api from '../api';

export default function AdminAccountsManager({ showToast }) {
  const [users, setUsers] = useState([]);
  const [superAdminUsername, setSuperAdminUsername] = useState('admin');
  const [loading, setLoading] = useState(true);

  // Create form state
  const [employeeId, setEmployeeId] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('GL_ADMIN');
  const [showPassword, setShowPassword] = useState(false);
  const [creating, setCreating] = useState(false);

  // Reset password modal state
  const [resetTarget, setResetTarget] = useState(null);
  const [resetPasswordVal, setResetPasswordVal] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [savingReset, setSavingReset] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      if (res.data.success) {
        setUsers(res.data.users || []);
        if (res.data.superAdminUsername) {
          setSuperAdminUsername(res.data.superAdminUsername);
        }
      }
    } catch (err) {
      showToast('Failed to load accounts: ' + (err.response?.data?.message || err.message), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    const cleanId = employeeId.trim();
    if (!cleanId) {
      showToast('Please enter a User ID (Employee ID).', 'error');
      return;
    }
    if (password.length < 6) {
      showToast('Password must be at least 6 characters long.', 'error');
      return;
    }

    setCreating(true);
    try {
      const res = await api.post('/users', {
        employeeId: cleanId,
        name: name.trim(),
        password,
        role
      });
      if (res.data.success) {
        showToast(`✅ Account "${cleanId}" created! Audit logs will track their changes by Employee ID.`);
        setEmployeeId('');
        setName('');
        setPassword('');
        setRole('GL_ADMIN');
        fetchUsers();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create account.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (u) => {
    try {
      const res = await api.put(`/users/${encodeURIComponent(u.employeeId)}`, {
        active: !u.active
      });
      if (res.data.success) {
        showToast(`Account "${u.employeeId}" ${u.active ? 'disabled' : 'enabled'}.`);
        fetchUsers();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update account status.', 'error');
    }
  };

  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Delete account "${u.employeeId}"${u.name ? ` (${u.name})` : ''}? They will immediately lose Admin Portal access.`)) {
      return;
    }
    try {
      const res = await api.delete(`/users/${encodeURIComponent(u.employeeId)}`);
      if (res.data.success) {
        showToast(`Deleted account "${u.employeeId}".`);
        fetchUsers();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete account.', 'error');
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (resetPasswordVal.length < 6) {
      showToast('New password must be at least 6 characters long.', 'error');
      return;
    }
    setSavingReset(true);
    try {
      const res = await api.put(`/users/${encodeURIComponent(resetTarget.employeeId)}`, {
        password: resetPasswordVal
      });
      if (res.data.success) {
        showToast(`Password reset for "${resetTarget.employeeId}". They must sign in again.`);
        setResetTarget(null);
        setResetPasswordVal('');
        fetchUsers();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to reset password.', 'error');
    } finally {
      setSavingReset(false);
    }
  };

  const activeCount = users.filter(u => u.active).length;

  return (
    <div>
      {/* Summary Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div className="card" style={{ padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
            GL / Admin Accounts
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#0f172a', marginTop: '6px' }}>
            {users.length}
          </div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
            {activeCount} active • {users.length - activeCount} disabled
          </div>
        </div>

        <div className="card" style={{ padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
            Super Admin Account
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '10px' }}>
            <ShieldCheck size={18} color="#2563eb" />
            <span style={{ fontSize: '16px', fontWeight: 800, fontFamily: 'monospace', color: '#0f172a' }}>
              {superAdminUsername}
            </span>
          </div>
          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
            Managed via .env (only Super Admin can create/delete users)
          </div>
        </div>

        <div className="card" style={{ padding: '18px 20px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>
            Audit Accountability
          </div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a', marginTop: '8px', lineHeight: 1.5 }}>
            Every login, limit change, schedule edit, and email update records the exact <strong>Employee ID</strong> in the Audit Trail tab.
          </div>
        </div>
      </div>

      {/* Create New Account Card */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-header">
          <div>
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <UserPlus size={18} color="#2563eb" />
              <span>Create GL / Line Admin Account</span>
            </h2>
            <p className="card-desc">
              Issue a separate User ID (Employee ID) and password for each GL or supervisor so all changes are individually traceable.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreateUser} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', alignItems: 'end' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
              User ID (Employee ID) *
            </label>
            <input
              type="text"
              required
              className="input-field"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              placeholder="e.g. EMP1024 or GL01"
              autoComplete="off"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
              Full Name (Optional)
            </label>
            <input
              type="text"
              className="input-field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ravi Kumar"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
              Password * (min 6 chars)
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                className="input-field"
                style={{ paddingRight: '38px' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                style={{ position: 'absolute', right: '10px', top: '9px', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
              Role
            </label>
            <select
              className="input-field"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="GL_ADMIN">GL / Line Admin</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          <div>
            <button
              type="submit"
              disabled={creating}
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', height: '40px' }}
            >
              <UserPlus size={15} />
              <span>{creating ? 'Creating...' : 'Create Account'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Existing Accounts Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={18} color="#2563eb" />
              <span>Registered GL &amp; Admin Accounts</span>
            </h2>
            <p className="card-desc">
              Passwords are stored securely using salted scrypt hashing. You can reset a password, disable access, or delete an account anytime.
            </p>
          </div>
          <button type="button" onClick={fetchUsers} className="btn btn-secondary">
            <RefreshCw size={14} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>User ID (Employee ID)</th>
                <th>Name</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                    Loading accounts...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                    No GL / Admin accounts created yet. Use the form above to add one.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.employeeId}>
                    <td>
                      <strong style={{ fontFamily: 'monospace', fontSize: '13px', color: '#0f172a' }}>
                        {u.employeeId}
                      </strong>
                    </td>
                    <td>{u.name || <span style={{ color: '#94a3b8' }}>—</span>}</td>
                    <td>
                      <span className="badge badge-blue">
                        {u.role === 'GL_ADMIN' ? 'GL / Line Admin' : 'Admin'}
                      </span>
                    </td>
                    <td>
                      {u.active ? (
                        <span className="badge badge-green">
                          <CheckCircle2 size={12} /> Active
                        </span>
                      ) : (
                        <span className="badge badge-gray">
                          <Ban size={12} /> Disabled
                        </span>
                      )}
                    </td>
                    <td style={{ fontSize: '12px', color: '#64748b' }}>
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      {u.createdBy ? ` • by ${u.createdBy}` : ''}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '5px 10px', fontSize: '12px' }}
                          onClick={() => {
                            setResetTarget(u);
                            setResetPasswordVal('');
                          }}
                          title="Reset password"
                        >
                          <KeyRound size={13} />
                          <span>Reset Password</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          style={{ padding: '5px 10px', fontSize: '12px' }}
                          onClick={() => handleToggleActive(u)}
                        >
                          {u.active ? 'Disable' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          className="btn-ghost"
                          style={{ color: '#dc2626', padding: '5px 8px' }}
                          onClick={() => handleDeleteUser(u)}
                          title="Delete account"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="modal-backdrop" onClick={() => setResetTarget(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <div className="modal-head">
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                  Reset Password
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                  User ID: <strong style={{ fontFamily: 'monospace' }}>{resetTarget.employeeId}</strong>
                  {resetTarget.name ? ` (${resetTarget.name})` : ''}
                </div>
              </div>
              <button type="button" onClick={() => setResetTarget(null)} className="btn-ghost">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleResetPasswordSubmit}>
              <div className="modal-body">
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                  New Password (min 6 characters)
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showResetPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    className="input-field"
                    style={{ paddingRight: '38px' }}
                    value={resetPasswordVal}
                    onChange={(e) => setResetPasswordVal(e.target.value)}
                    placeholder="Enter new password"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword(prev => !prev)}
                    style={{ position: 'absolute', right: '10px', top: '9px', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                  >
                    {showResetPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="modal-foot">
                <button type="button" onClick={() => setResetTarget(null)} className="btn btn-secondary" disabled={savingReset}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingReset}>
                  <KeyRound size={14} />
                  <span>{savingReset ? 'Updating...' : 'Save New Password'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
