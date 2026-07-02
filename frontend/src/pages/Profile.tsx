import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Layout } from '../components/Layout';
import { User, Key, Trash2, ShieldAlert, CheckCircle, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface UserProfile {
  id: number;
  name: string;
  email: string;
  provider: string;
  role: string;
}

export const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  
  // Name form
  const [name, setName] = useState('');
  
  // Password form
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.user.getProfile();
      if (response.success) {
        setProfile(response.data);
        setName(response.data.name);
      }
    } catch (err) {
      console.error('Failed to load user profile');
    }
  };

  const handleUpdateName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const response = await api.user.updateName(name);
      if (response.success) {
        setMessage('Name updated successfully!');
        localStorage.setItem('userName', name);
        fetchProfile();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update name.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) return;
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const response = await api.user.changePassword({ oldPassword, newPassword });
      if (response.success) {
        setMessage('Password changed successfully!');
        setOldPassword('');
        setNewPassword('');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to change password.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('WARNING: Are you sure you want to permanently delete your account? This action is irreversible and all transaction history, budgets, and files will be permanently lost!')) return;
    setError(null);
    setMessage(null);

    try {
      const response = await api.user.deleteAccount();
      if (response.success) {
        alert('Your account has been deleted.');
        api.auth.logout();
        navigate('/login');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to delete account.');
    }
  };

  const isGoogleUser = profile?.provider === 'GOOGLE';

  return (
    <Layout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white', marginBottom: '8px' }}>Profile Settings</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>Manage your account details and password options.</p>
        </div>

        {error && (
          <div style={{
            background: 'var(--danger-glow)',
            border: '1px solid var(--danger)',
            color: '#fca5a5',
            padding: '12px 16px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px'
          }}>
            <ShieldAlert size={16} />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div style={{
            background: 'var(--success-glow)',
            border: '1px solid var(--success)',
            color: '#a7f3d0',
            padding: '12px 16px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px'
          }}>
            <CheckCircle size={16} />
            <span>{message}</span>
          </div>
        )}

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '24px'
        }} className="profile-grid">
          
          {/* General profile info / Name Change */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Personal Info</h3>
            <form onSubmit={handleUpdateName} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Email Address (Unchangeable)</label>
                <input type="text" value={profile?.email || ''} disabled style={{ opacity: 0.6 }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                  <input 
                    type="text" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    required 
                    style={{ paddingLeft: '44px' }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Auth Provider / Role</label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <span style={{ padding: '4px 10px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', fontSize: '12px', fontWeight: 700 }}>
                    {profile?.provider}
                  </span>
                  <span style={{ padding: '4px 10px', background: 'var(--accent-glow)', color: 'var(--accent-neon)', borderRadius: '4px', fontSize: '12px', fontWeight: 700 }}>
                    {profile?.role}
                  </span>
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }}>
                Save Changes
              </button>
            </form>
          </div>

          {/* Change Password */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Security Settings</h3>
            {isGoogleUser ? (
              <div style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--glass-border)',
                padding: '16px',
                borderRadius: '8px',
                display: 'flex',
                gap: '10px',
                fontSize: '13px',
                color: 'var(--text-secondary)'
              }}>
                <Info size={20} color="var(--accent-neon)" style={{ flexShrink: 0 }} />
                <span>You logged in via Google OAuth2. Password management is handled by Google and is disabled locally.</span>
              </div>
            ) : (
              <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Current Password</label>
                  <div style={{ position: 'relative' }}>
                    <Key size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input 
                      type="password" 
                      placeholder="••••••••" 
                      value={oldPassword} 
                      onChange={(e) => setOldPassword(e.target.value)} 
                      required 
                      style={{ paddingLeft: '44px' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>New Password</label>
                  <div style={{ position: 'relative' }}>
                    <Key size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input 
                      type="password" 
                      placeholder="•••••••• (Min. 6 chars)" 
                      value={newPassword} 
                      onChange={(e) => setNewPassword(e.target.value)} 
                      required 
                      minLength={6}
                      style={{ paddingLeft: '44px' }}
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }}>
                  Update Password
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Danger zone */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', borderColor: '#f87171' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#ef4444' }}>Danger Zone</h3>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Deleting your account is permanent. This wipes all database transactions, categories, budgets, and receipt files from the server.</p>
          <button onClick={handleDeleteAccount} className="btn btn-danger" style={{ width: 'fit-content' }}>
            <Trash2 size={16} />
            Permanently Delete Account
          </button>
        </div>
      </div>
    </Layout>
  );
};
