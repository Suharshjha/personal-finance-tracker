import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Layout } from '../components/Layout';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  FileText,
  AlertCircle
} from 'lucide-react';

interface DashboardData {
  totalIncome: Record<string, number>;
  totalExpense: Record<string, number>;
  totalSavings: Record<string, number>;
  monthlySummary: any[];
  categoryExpenses: Record<string, Record<string, number>>;
  topSpendingCategories: any[];
  recentTransactions: any[];
}

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Catch Google Login Callback tokens if present in query parameters
    const params = new URLSearchParams(window.location.search);
    const oauthToken = params.get('token');
    const oauthRefreshToken = params.get('refreshToken');
    const oauthEmail = params.get('email');
    const oauthRole = params.get('role');

    if (oauthToken && oauthRefreshToken) {
      localStorage.setItem('accessToken', oauthToken);
      localStorage.setItem('refreshToken', oauthRefreshToken);
      if (oauthEmail) localStorage.setItem('userEmail', oauthEmail);
      if (oauthRole) localStorage.setItem('userRole', oauthRole);
      // Clean query params
      window.history.replaceState({}, document.title, "/dashboard");
    }

    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const response = await api.dashboard.get();
      if (response.success) {
        setData(response.data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  const renderCurrencyAmounts = (amounts: Record<string, number> | undefined) => {
    if (!amounts || Object.keys(amounts).length === 0) {
      return <div style={{ fontSize: '18px', fontWeight: 600 }}>No entries</div>;
    }
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {Object.entries(amounts).map(([cur, val]) => (
          <div key={cur} style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
            <span style={{ fontSize: '24px', fontWeight: 800, color: 'white' }}>
              {val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>{cur}</span>
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <Layout>
        <div style={{ display: 'flex', height: '80vh', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ color: 'var(--text-secondary)' }}>Loading Dashboard data...</p>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', background: 'var(--danger-glow)', borderColor: 'var(--danger)' }}>
          <AlertCircle size={48} color="var(--danger)" style={{ marginBottom: '16px' }} />
          <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>Failed to Load Dashboard</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>{error}</p>
          <button onClick={fetchDashboard} className="btn btn-primary">Retry</button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {/* Header Block */}
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white', marginBottom: '8px' }}>Financial Overview</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>Track your current monthly budget performance and transactions.</p>
        </div>

        {/* Card Summaries */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '24px'
        }}>
          {/* Income card */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)' }}>Total Income</span>
              <div style={{ background: 'var(--success-glow)', padding: '8px', borderRadius: '8px', color: 'var(--success)' }}>
                <TrendingUp size={20} />
              </div>
            </div>
            {renderCurrencyAmounts(data?.totalIncome)}
          </div>

          {/* Expense card */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)' }}>Total Expenses</span>
              <div style={{ background: 'var(--danger-glow)', padding: '8px', borderRadius: '8px', color: 'var(--danger)' }}>
                <TrendingDown size={20} />
              </div>
            </div>
            {renderCurrencyAmounts(data?.totalExpense)}
          </div>

          {/* Savings card */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)' }}>Total Savings</span>
              <div style={{ background: 'var(--accent-glow)', padding: '8px', borderRadius: '8px', color: 'var(--accent-neon)' }}>
                <Wallet size={20} />
              </div>
            </div>
            {renderCurrencyAmounts(data?.totalSavings)}
          </div>
        </div>

        {/* Dynamic breakdowns Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
          gap: '24px'
        }} className="breakdown-grid">
          {/* Top Spending Categories */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', marginBottom: '4px' }}>Top Spending Categories</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Your highest expenditures grouped by categories</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
              {data?.topSpendingCategories && data.topSpendingCategories.length > 0 ? (
                data.topSpendingCategories.map((item, idx) => (
                  <div key={idx} style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    padding: '12px',
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--glass-border)'
                  }}>
                    <span style={{ fontWeight: 600 }}>{item.categoryName}</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>
                      {item.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {item.currency}
                    </span>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>No expenses tracked yet</div>
              )}
            </div>
          </div>

          {/* Recent Transactions list */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', marginBottom: '4px' }}>Recent Activity</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Your latest five transactions logged in the system</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {data?.recentTransactions && data.recentTransactions.length > 0 ? (
                data.recentTransactions.map((tx) => (
                  <div key={tx.id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px',
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--glass-border)'
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span style={{ fontWeight: 600, fontSize: '14px', color: 'white' }}>{tx.categoryName}</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                        {tx.transactionDate} • {tx.description || 'No description'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ 
                        fontWeight: 700, 
                        fontSize: '15px', 
                        color: tx.type === 'INCOME' ? 'var(--success)' : 'var(--danger)' 
                      }}>
                        {tx.type === 'INCOME' ? '+' : '-'}{tx.amount.toLocaleString()} {tx.currency}
                      </span>
                      {tx.receiptPath && (
                        <a 
                          href={`http://localhost:8080${tx.receiptPath}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: 'var(--accent-neon)', display: 'flex', alignItems: 'center' }}
                        >
                          <FileText size={16} />
                        </a>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>No transactions recorded</div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <style>{`
        @media (max-width: 900px) {
          .breakdown-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </Layout>
  );
};
