import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ArrowLeftRight, 
  PieChart, 
  FileText, 
  Tags, 
  User, 
  ShieldCheck, 
  LogOut, 
  Menu, 
  X,
  Wallet
} from 'lucide-react';
import { api } from '../services/api';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const userEmail = localStorage.getItem('userEmail') || 'user@example.com';
  const userRole = localStorage.getItem('userRole');

  const handleLogout = () => {
    api.auth.logout();
    navigate('/login');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Transactions', path: '/transactions', icon: ArrowLeftRight },
    { name: 'Budgets', path: '/budgets', icon: PieChart },
    { name: 'Reports', path: '/reports', icon: FileText },
    { name: 'Categories', path: '/categories', icon: Tags },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  if (userRole === 'ADMIN') {
    menuItems.push({ name: 'Admin Console', path: '/admin', icon: ShieldCheck });
  }

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar - Desktop */}
      <aside className="glass-panel desktop-sidebar" style={{
        width: '280px',
        padding: '24px',
        margin: '16px',
        display: 'none',
        flexDirection: 'column',
        gap: '32px',
        height: 'calc(100vh - 32px)',
        position: 'sticky',
        top: '16px',
        zIndex: 50
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '0 8px' }}>
          <div style={{
            background: 'var(--accent-neon)',
            padding: '10px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(124,58,237,0.5)'
          }}>
            <Wallet size={24} color="white" />
          </div>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '0.5px' }}>FINANCE</h1>
            <p style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '1px' }}>TRACKER</p>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.path} 
                to={item.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  color: isActive ? 'white' : 'var(--text-secondary)',
                  background: isActive ? 'var(--accent-neon)' : 'transparent',
                  textDecoration: 'none',
                  fontWeight: 600,
                  fontSize: '14px',
                  transition: 'all 0.2s ease',
                  boxShadow: isActive ? '0 4px 12px rgba(124,58,237,0.25)' : 'none'
                }}
                className={!isActive ? 'sidebar-item-hover' : ''}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div style={{ 
          padding: '16px', 
          borderTop: '1px solid var(--glass-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', overflow: 'hidden' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>Logged in as</span>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{userEmail}</span>
          </div>
          <button onClick={handleLogout} className="btn btn-secondary" style={{ width: '100%', padding: '10px' }}>
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Header Bar */}
      <div className="mobile-header" style={{
        display: 'none',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '60px',
        padding: '0 16px',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--glass-bg)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid var(--glass-border)',
        zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Wallet size={20} color="var(--accent-neon)" />
          <span style={{ fontWeight: 800, fontSize: '16px' }}>FINANCE</span>
        </div>
        <button onClick={toggleMobileMenu} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer menu */}
      {mobileMenuOpen && (
        <div className="glass-panel" style={{
          position: 'fixed',
          top: '60px',
          left: '16px',
          right: '16px',
          padding: '16px',
          zIndex: 99,
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.path}
                to={item.path}
                onClick={toggleMobileMenu}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  borderRadius: '8px',
                  color: isActive ? 'white' : 'var(--text-secondary)',
                  background: isActive ? 'var(--accent-neon)' : 'transparent',
                  textDecoration: 'none',
                  fontWeight: 600,
                  fontSize: '14px'
                }}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            );
          })}
          <button onClick={handleLogout} className="btn btn-secondary" style={{ width: '100%', marginTop: '8px' }}>
            <LogOut size={16} />
            Logout
          </button>
        </div>
      )}

      {/* Content wrapper */}
      <main style={{
        flex: 1,
        padding: '24px',
        minHeight: '100vh',
        overflowY: 'auto',
        maxWidth: '100%'
      }} className="main-content-layout">
        <div className="fade-in">
          {children}
        </div>
      </main>

      {/* CSS helper styling for responsiveness */}
      <style>{`
        @media (min-width: 768px) {
          .desktop-sidebar {
            display: flex !important;
          }
          .main-content-layout {
            padding: 32px !important;
          }
        }
        @media (max-width: 767px) {
          .mobile-header {
            display: flex !important;
          }
          .main-content-layout {
            margin-top: 60px !important;
          }
        }
        .sidebar-item-hover:hover {
          color: white !important;
          background: rgba(255, 255, 255, 0.04) !important;
        }
      `}</style>
    </div>
  );
};
