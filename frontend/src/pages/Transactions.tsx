import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Layout } from '../components/Layout';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  FileText,
  ShieldAlert,
  CheckCircle,
  X,
  ChevronLeft,
  ChevronRight,
  Upload
} from 'lucide-react';

interface TransactionItem {
  id: number;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
  currency: 'INR' | 'USD' | 'EUR';
  description: string;
  transactionDate: string;
  receiptPath: string | null;
  categoryId: number;
  categoryName: string;
}

interface CategoryItem {
  id: number;
  name: string;
}

export const Transactions: React.FC = () => {
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);

  // Search, Filter & Pagination states
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [type, setType] = useState('');
  const [currency, setCurrency] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [sortBy, setSortBy] = useState('transactionDate');
  const [direction, setDirection] = useState<'ASC' | 'DESC'>('DESC');

  // Modal / Form states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [formAmount, setFormAmount] = useState('');
  const [formType, setFormType] = useState<'INCOME' | 'EXPENSE'>('EXPENSE');
  const [formCurrency, setFormCurrency] = useState<'INR' | 'USD' | 'EUR'>('USD');
  const [formDescription, setFormDescription] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formCategoryId, setFormCategoryId] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [page, categoryId, type, currency, month, year, sortBy, direction]);

  const fetchCategories = async () => {
    try {
      const response = await api.categories.list();
      if (response.success) {
        setCategories(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch categories');
    }
  };

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('size', '8');
      params.append('sortBy', sortBy);
      params.append('direction', direction);

      if (search.trim()) params.append('search', search);
      if (categoryId) params.append('categoryId', categoryId);
      if (type) params.append('type', type);
      if (currency) params.append('currency', currency);
      if (month) params.append('month', month);
      if (year) params.append('year', year);

      const response = await api.transactions.list(params.toString());
      if (response.success) {
        setTransactions(response.data.content);
        setTotalPages(response.data.totalPages);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve transactions.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchTransactions();
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormAmount('');
    setFormType('EXPENSE');
    setFormCurrency('USD');
    setFormDescription('');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormCategoryId('');
    setReceiptFile(null);
    setError(null);
    setModalOpen(true);
  };

  const openEditModal = (tx: TransactionItem) => {
    setEditingId(tx.id);
    setFormAmount(tx.amount.toString());
    setFormType(tx.type);
    setFormCurrency(tx.currency);
    setFormDescription(tx.description || '');
    setFormDate(tx.transactionDate);
    setFormCategoryId(tx.categoryId.toString());
    setReceiptFile(null);
    setError(null);
    setModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (parseFloat(formAmount) <= 0) {
      setError('Amount must be positive and greater than zero.');
      return;
    }

    const formData = new FormData();
    // Wrap transaction request fields into a JSON string blob to match @RequestPart backend structure
    const transactionBlob = new Blob([JSON.stringify({
      amount: parseFloat(formAmount),
      type: formType,
      currency: formCurrency,
      description: formDescription,
      transactionDate: formDate,
      categoryId: parseInt(formCategoryId)
    })], { type: 'application/json' });

    formData.append('transaction', transactionBlob);
    if (receiptFile) {
      formData.append('receipt', receiptFile);
    }

    try {
      let response;
      if (editingId) {
        response = await api.transactions.update(editingId, formData);
      } else {
        response = await api.transactions.create(formData);
      }

      if (response.success) {
        setModalOpen(false);
        setMessage(editingId ? 'Transaction updated successfully!' : 'Transaction created successfully!');
        fetchTransactions();
      }
    } catch (err: any) {
      setError(err.message || 'Operation failed.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return;
    setError(null);
    setMessage(null);

    try {
      const response = await api.transactions.delete(id);
      if (response.success) {
        setMessage('Transaction deleted successfully!');
        fetchTransactions();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to delete transaction.');
    }
  };

  return (
    <Layout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {/* Header Block */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white', marginBottom: '8px' }}>Transactions</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>Log income, monitor expenses, and check receipts.</p>
          </div>
          <button onClick={openCreateModal} className="btn btn-primary">
            <Plus size={16} />
            Log Transaction
          </button>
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

        {/* Search and Filters grid */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <form onSubmit={handleSearchSubmit} style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '12px',
            alignItems: 'end'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', gridColumn: 'span 2' }} className="search-bar-span">
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Search</label>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input 
                  type="text" 
                  placeholder="Search description..." 
                  value={search} 
                  onChange={(e) => setSearch(e.target.value)} 
                  style={{ padding: '8px 12px 8px 36px' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Category</label>
              <select value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(0); }} style={{ padding: '8px' }}>
                <option value="">All Categories</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Type</label>
              <select value={type} onChange={(e) => { setType(e.target.value); setPage(0); }} style={{ padding: '8px' }}>
                <option value="">All Types</option>
                <option value="INCOME">Income</option>
                <option value="EXPENSE">Expense</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Currency</label>
              <select value={currency} onChange={(e) => { setCurrency(e.target.value); setPage(0); }} style={{ padding: '8px' }}>
                <option value="">All Currencies</option>
                <option value="INR">INR</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Month</label>
              <select value={month} onChange={(e) => { setMonth(e.target.value); setPage(0); }} style={{ padding: '8px' }}>
                <option value="">All Months</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>{new Date(2000, m - 1).toLocaleString('default', { month: 'short' })}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Year</label>
              <input 
                type="number" 
                value={year} 
                onChange={(e) => { setYear(e.target.value); setPage(0); }} 
                placeholder="All Years"
                style={{ padding: '8px' }}
              />
            </div>
          </form>
        </div>

        {/* Transactions Table Grid */}
        <div className="glass-panel" style={{ padding: '24px', overflowX: 'auto' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Refreshing transactions...</div>
          ) : transactions.length > 0 ? (
            <>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)', fontSize: '13px' }}>
                    <th style={{ padding: '12px 8px', cursor: 'pointer' }} onClick={() => { setSortBy('transactionDate'); setDirection(direction === 'ASC' ? 'DESC' : 'ASC'); }}>Date</th>
                    <th style={{ padding: '12px 8px' }}>Category</th>
                    <th style={{ padding: '12px 8px' }}>Type</th>
                    <th style={{ padding: '12px 8px' }}>Currency</th>
                    <th style={{ padding: '12px 8px', cursor: 'pointer' }} onClick={() => { setSortBy('amount'); setDirection(direction === 'ASC' ? 'DESC' : 'ASC'); }}>Amount</th>
                    <th style={{ padding: '12px 8px' }}>Description</th>
                    <th style={{ padding: '12px 8px', textAlign: 'center' }}>Receipt</th>
                    <th style={{ padding: '12px 8px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', fontSize: '14px' }}>
                      <td style={{ padding: '12px 8px' }}>{tx.transactionDate}</td>
                      <td style={{ padding: '12px 8px', fontWeight: 600 }}>{tx.categoryName}</td>
                      <td style={{ padding: '12px 8px' }}>
                        <span style={{
                          padding: '3px 8px',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 700,
                          background: tx.type === 'INCOME' ? 'var(--success-glow)' : 'var(--danger-glow)',
                          color: tx.type === 'INCOME' ? 'var(--success)' : 'var(--danger)'
                        }}>{tx.type}</span>
                      </td>
                      <td style={{ padding: '12px 8px' }}>{tx.currency}</td>
                      <td style={{ 
                        padding: '12px 8px', 
                        fontWeight: 700, 
                        color: tx.type === 'INCOME' ? 'var(--success)' : 'var(--danger)' 
                      }}>{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td style={{ padding: '12px 8px', color: 'var(--text-secondary)' }}>{tx.description || '-'}</td>
                      <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                        {tx.receiptPath ? (
                          <a 
                            href={`http://localhost:8080${tx.receiptPath}`}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: 'var(--accent-neon)' }}
                          >
                            <FileText size={16} />
                          </a>
                        ) : '-'}
                      </td>
                      <td style={{ padding: '12px 8px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '12px' }}>
                          <button onClick={() => openEditModal(tx)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                            <Edit2 size={16} />
                          </button>
                          <button onClick={() => handleDelete(tx.id)} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer' }}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination indicators */}
              {totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
                  <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Page {page + 1} of {totalPages}</span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      onClick={() => setPage(p => Math.max(p - 1, 0))} 
                      disabled={page === 0}
                      className="btn btn-secondary" 
                      style={{ padding: '6px 12px' }}
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button 
                      onClick={() => setPage(p => Math.min(p + 1, totalPages - 1))} 
                      disabled={page === totalPages - 1}
                      className="btn btn-secondary" 
                      style={{ padding: '6px 12px' }}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No transactions found</div>
          )}
        </div>

        {/* Modal Form Dialog */}
        {modalOpen && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px'
          }}>
            <div className="glass-panel fade-in" style={{
              width: '100%',
              maxWidth: '480px',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '20px', fontWeight: 700 }}>{editingId ? 'Edit Transaction' : 'Log Transaction'}</h3>
                <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Type</label>
                    <select value={formType} onChange={(e) => setFormType(e.target.value as any)} required>
                      <option value="EXPENSE">Expense</option>
                      <option value="INCOME">Income</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Currency</label>
                    <select value={formCurrency} onChange={(e) => setFormCurrency(e.target.value as any)} required>
                      <option value="USD">USD</option>
                      <option value="INR">INR</option>
                      <option value="EUR">EUR</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Category</label>
                    <select value={formCategoryId} onChange={(e) => setFormCategoryId(e.target.value)} required>
                      <option value="">Select Category</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Amount</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      placeholder="0.00" 
                      value={formAmount} 
                      onChange={(e) => setFormAmount(e.target.value)} 
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Transaction Date</label>
                  <input 
                    type="date" 
                    value={formDate} 
                    onChange={(e) => setFormDate(e.target.value)} 
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Description</label>
                  <textarea 
                    placeholder="Enter details..." 
                    value={formDescription} 
                    onChange={(e) => setFormDescription(e.target.value)} 
                    rows={2}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Receipt Attachment (Image or PDF only)</label>
                  <div style={{
                    border: '2px dashed var(--glass-border)',
                    padding: '16px',
                    borderRadius: '8px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    position: 'relative'
                  }}>
                    <input 
                      type="file" 
                      accept="image/*,application/pdf"
                      onChange={(e) => setReceiptFile(e.target.files ? e.target.files[0] : null)}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        opacity: 0,
                        cursor: 'pointer'
                      }}
                    />
                    <Upload size={24} style={{ margin: '0 auto 8px', color: 'var(--text-secondary)' }} />
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {receiptFile ? receiptFile.name : 'Click to upload receipt (Image or PDF)'}
                    </span>
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '12px' }}>
                  {editingId ? 'Save Changes' : 'Log Transaction'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
      <style>{`
        @media (max-width: 768px) {
          .search-bar-span {
            grid-column: span 1 !important;
          }
        }
      `}</style>
    </Layout>
  );
};
