import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Layout } from '../components/Layout';
import { Users, ShieldAlert, BarChart3, Database, EyeOff } from 'lucide-react';

interface AdminAnalytics {
  totalUsers: number;
  totalActiveTransactions: number;
  totalDeletedTransactions: number;
  totalCategories: number;
}

export const Admin: React.FC = () => {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [analRes, usersRes, txsRes] = await Promise.all([
        api.admin.analytics(),
        api.admin.users(),
        api.admin.transactions()
      ]);

      if (analRes.success) setAnalytics(analRes.data);
      if (usersRes.success) setUsers(usersRes.data);
      if (txsRes.success) setTransactions(txsRes.data);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve admin details.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div style={{ display: 'flex', height: '80vh', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ color: 'var(--text-secondary)' }}>Loading Admin Analytics...</p>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', background: 'var(--danger-glow)', borderColor: 'var(--danger)' }}>
          <ShieldAlert size={48} color="var(--danger)" style={{ marginBottom: '16px' }} />
          <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Access Denied or System Error</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>{error}</p>
          <button onClick={fetchAdminData} className="btn btn-primary">Retry</button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white', marginBottom: '8px' }}>Admin Console</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>Global system stats, platform users directory, and transaction history audits.</p>
        </div>

        {/* Global Stats Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px'
        }}>
          <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ background: 'var(--accent-glow)', padding: '10px', borderRadius: '8px', color: 'var(--accent-neon)' }}>
              <Users size={20} />
            </div>
            <div>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Total Platform Users</span>
              <h4 style={{ fontSize: '24px', fontWeight: 800 }}>{analytics?.totalUsers}</h4>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ background: 'var(--success-glow)', padding: '10px', borderRadius: '8px', color: 'var(--success)' }}>
              <Database size={20} />
            </div>
            <div>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Active Transactions</span>
              <h4 style={{ fontSize: '24px', fontWeight: 800 }}>{analytics?.totalActiveTransactions}</h4>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ background: 'var(--danger-glow)', padding: '10px', borderRadius: '8px', color: 'var(--danger)' }}>
              <EyeOff size={20} />
            </div>
            <div>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Soft Deleted Audits</span>
              <h4 style={{ fontSize: '24px', fontWeight: 800 }}>{analytics?.totalDeletedTransactions}</h4>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ background: 'rgba(245,158,11,0.1)', padding: '10px', borderRadius: '8px', color: 'var(--warning)' }}>
              <BarChart3 size={20} />
            </div>
            <div>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Categories Defined</span>
              <h4 style={{ fontSize: '24px', fontWeight: 800 }}>{analytics?.totalCategories}</h4>
            </div>
          </div>
        </div>

        {/* Dynamic Panels */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
          gap: '24px'
        }} className="admin-panels">
          
          {/* Users Directory */}
          <div className="glass-panel" style={{ padding: '24px', overflowX: 'auto' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Registered Users ({users.length})</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)', fontSize: '12px' }}>
                  <th style={{ padding: '8px 4px' }}>Name</th>
                  <th style={{ padding: '8px 4px' }}>Email</th>
                  <th style={{ padding: '8px 4px' }}>Provider</th>
                  <th style={{ padding: '8px 4px' }}>Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.01)', fontSize: '13px' }}>
                    <td style={{ padding: '10px 4px', fontWeight: 600 }}>{u.name}</td>
                    <td style={{ padding: '10px 4px', color: 'var(--text-secondary)' }}>{u.email}</td>
                    <td style={{ padding: '10px 4px' }}>
                      <span style={{
                        padding: '2px 6px',
                        background: u.provider === 'GOOGLE' ? 'rgba(59,130,246,0.15)' : 'rgba(255,255,255,0.04)',
                        color: u.provider === 'GOOGLE' ? '#60a5fa' : 'white',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: 700
                      }}>{u.provider}</span>
                    </td>
                    <td style={{ padding: '10px 4px', fontWeight: 700, color: u.role === 'ADMIN' ? 'var(--accent-neon)' : 'var(--text-secondary)' }}>{u.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Transactions Global Audits */}
          <div className="glass-panel" style={{ padding: '24px', overflowX: 'auto' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Global Audits Log ({transactions.length})</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)', fontSize: '12px' }}>
                  <th style={{ padding: '8px 4px' }}>Date</th>
                  <th style={{ padding: '8px 4px' }}>Category</th>
                  <th style={{ padding: '8px 4px' }}>Amount</th>
                  <th style={{ padding: '8px 4px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.01)', fontSize: '13px' }}>
                    <td style={{ padding: '10px 4px' }}>{tx.transactionDate}</td>
                    <td style={{ padding: '10px 4px', fontWeight: 600 }}>{tx.categoryName}</td>
                    <td style={{ 
                      padding: '10px 4px', 
                      fontWeight: 700,
                      color: tx.type === 'INCOME' ? 'var(--success)' : 'var(--danger)' 
                    }}>{tx.type === 'INCOME' ? '+' : '-'}{tx.amount} {tx.currency}</td>
                    <td style={{ padding: '10px 4px' }}>
                      {tx.deleted ? (
                        <span style={{ padding: '2px 6px', background: 'var(--danger-glow)', color: 'var(--danger)', borderRadius: '4px', fontSize: '11px', fontWeight: 700 }}>
                          Soft Deleted
                        </span>
                      ) : (
                        <span style={{ padding: '2px 6px', background: 'var(--success-glow)', color: 'var(--success)', borderRadius: '4px', fontSize: '11px', fontWeight: 700 }}>
                          Active
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      </div>
      <style>{`
        @media (max-width: 900px) {
          .admin-panels {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </Layout>
  );
};
