import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Layout } from '../components/Layout';
import { Plus, Trash2, ShieldAlert, CheckCircle, Info } from 'lucide-react';

interface BudgetStatus {
  id: number;
  amount: number;
  month: number;
  year: number;
  categoryId: number;
  categoryName: string;
  totalSpent: number;
  remaining: number;
  percentageUsed: number;
}

interface CategoryItem {
  id: number;
  name: string;
}

export const Budgets: React.FC = () => {
  const [budgets, setBudgets] = useState<BudgetStatus[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [amount, setAmount] = useState('');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [categoryId, setCategoryId] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchBudgetsAndCategories();
  }, []);

  const fetchBudgetsAndCategories = async () => {
    try {
      const catRes = await api.categories.list();
      if (catRes.success) {
        setCategories(catRes.data);
      }

      const budgetRes = await api.budgets.list();
      if (budgetRes.success) {
        // Fetch budget statuses asynchronously
        const budgetStatuses: BudgetStatus[] = [];
        for (const b of budgetRes.data) {
          const statusRes = await api.budgets.status(b.id);
          if (statusRes.success) {
            budgetStatuses.push(statusRes.data);
          }
        }
        setBudgets(budgetStatuses);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch budget status metrics.');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !categoryId) return;
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const response = await api.budgets.create({
        amount: parseFloat(amount),
        month: parseInt(month.toString()),
        year: parseInt(year.toString()),
        categoryId: parseInt(categoryId)
      });

      if (response.success) {
        setAmount('');
        setCategoryId('');
        setMessage('Monthly budget created successfully!');
        fetchBudgetsAndCategories();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to establish category budget limit.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this budget limit?')) return;
    setError(null);
    setMessage(null);

    try {
      const response = await api.budgets.delete(id);
      if (response.success) {
        setMessage('Budget limit removed successfully.');
        fetchBudgetsAndCategories();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to remove budget limit.');
    }
  };

  const getProgressColor = (percentage: number) => {
    if (percentage < 80) return 'var(--success)';
    if (percentage <= 100) return 'var(--warning)';
    return 'var(--danger)';
  };

  return (
    <Layout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white', marginBottom: '8px' }}>Budget Planning</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>Establish limits per category and track your monthly spending efficiency.</p>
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
        }} className="budget-grid">
          {/* Create Budget card */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', height: 'fit-content' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Establish Limit</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Category</label>
                <select 
                  value={categoryId} 
                  onChange={(e) => setCategoryId(e.target.value)} 
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Budget Limit Amount</label>
                <input 
                  type="number" 
                  step="0.01"
                  placeholder="0.00" 
                  value={amount} 
                  onChange={(e) => setAmount(e.target.value)} 
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Month</label>
                  <select value={month} onChange={(e) => setMonth(parseInt(e.target.value))} required>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>{new Date(2000, m - 1).toLocaleString('default', { month: 'long' })}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Year</label>
                  <input 
                    type="number" 
                    value={year} 
                    onChange={(e) => setYear(parseInt(e.target.value))} 
                    required
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', marginTop: '8px' }}>
                <Plus size={16} />
                Set Budget
              </button>
            </form>
          </div>

          <div className="glass-panel budget-list-container" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', gridColumn: 'span 2' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Budgets Status</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {budgets.length > 0 ? (
                budgets.map((b) => {
                  const color = getProgressColor(b.percentageUsed);
                  return (
                    <div key={b.id} style={{
                      padding: '20px',
                      borderRadius: '12px',
                      background: 'rgba(255,255,255,0.01)',
                      border: '1px solid var(--glass-border)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'white' }}>{b.categoryName}</h4>
                          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                            {new Date(2000, b.month - 1).toLocaleString('default', { month: 'long' })} {b.year}
                          </span>
                        </div>
                        <button 
                          onClick={() => handleDelete(b.id)} 
                          style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      {/* Custom styled progress bars */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>
                            Spent: <strong style={{ color: 'white' }}>{b.totalSpent.toLocaleString()}</strong> of {b.amount.toLocaleString()}
                          </span>
                          <span style={{ fontWeight: 700, color }}>{b.percentageUsed}%</span>
                        </div>

                        <div style={{ 
                          height: '8px', 
                          background: 'rgba(255,255,255,0.05)', 
                          borderRadius: '4px',
                          overflow: 'hidden',
                          position: 'relative'
                        }}>
                          <div style={{ 
                            width: `${Math.min(b.percentageUsed, 100)}%`, 
                            height: '100%', 
                            background: color,
                            borderRadius: '4px',
                            transition: 'width 0.4s ease'
                          }}></div>
                        </div>

                        {b.percentageUsed > 100 && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--danger)', fontSize: '12px', marginTop: '4px', fontWeight: 600 }}>
                            <Info size={14} />
                            <span>This category's spending has exceeded the established budget limit!</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>No budgets set yet</div>
              )}
            </div>
          </div>
        </div>
      </div>
      <style>{`
        @media (max-width: 1024px) {
          .budget-list-container {
            grid-column: span 1 !important;
          }
        }
      `}</style>
    </Layout>
  );
};
