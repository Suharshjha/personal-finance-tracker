import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Layout } from '../components/Layout';
import { FileText, Download, ShieldAlert } from 'lucide-react';

interface ReportData {
  reportType: string;
  filterDescription: string;
  totalIncome: Record<string, number>;
  totalExpense: Record<string, number>;
  totalSavings: Record<string, number>;
  categoryBreakdown: Record<string, Record<string, number>>;
  transactions: any[];
}

interface CategoryItem {
  id: number;
  name: string;
}

export const Reports: React.FC = () => {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [reportType, setReportType] = useState('Monthly');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [categoryId, setCategoryId] = useState('');

  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCategories();
    handleGenerate();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.categories.list();
      if (response.success) {
        setCategories(response.data);
      }
    } catch (err) {
      console.error('Failed to load categories');
    }
  };

  const buildQueryParams = () => {
    const params = new URLSearchParams();
    params.append('reportType', reportType);
    if (month) params.append('month', month);
    if (year) params.append('year', year);
    if (categoryId) params.append('categoryId', categoryId);
    return params.toString();
  };

  const handleGenerate = async () => {
    setError(null);
    setLoading(true);
    try {
      const params = buildQueryParams();
      const response = await api.reports.get(params);
      if (response.success) {
        setData(response.data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to generate financial report.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      const params = buildQueryParams();
      const blob = await api.reports.exportCsv(params);
      triggerDownload(blob, `report_${reportType.toLowerCase()}_${new Date().getTime()}.csv`);
    } catch (err: any) {
      setError(err.message || 'Failed to export CSV.');
    }
  };

  const handleExportPdf = async () => {
    try {
      const params = buildQueryParams();
      const blob = await api.reports.exportPdf(params);
      triggerDownload(blob, `report_${reportType.toLowerCase()}_${new Date().getTime()}.pdf`);
    } catch (err: any) {
      setError(err.message || 'Failed to export PDF.');
    }
  };

  const triggerDownload = (blob: Blob, fileName: string) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  const activeCurrencies = new Set<string>();
  if (data) {
    Object.keys(data.totalIncome).forEach(c => activeCurrencies.add(c));
    Object.keys(data.totalExpense).forEach(c => activeCurrencies.add(c));
  }

  return (
    <Layout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white', marginBottom: '8px' }}>Reports & Statements</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>Filter data, generate breakdowns, and download statements.</p>
          </div>
          {data && data.transactions.length > 0 && (
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={handleExportCsv} className="btn btn-secondary">
                <Download size={16} />
                Export CSV
              </button>
              <button onClick={handleExportPdf} className="btn btn-primary">
                <FileText size={16} />
                Download PDF
              </button>
            </div>
          )}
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

        {/* Filter Selection Panel */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            alignItems: 'end'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Report Type</label>
              <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
                <option value="Monthly">Monthly Statement</option>
                <option value="Yearly">Yearly Statement</option>
                <option value="Category">Category Breakdown</option>
                <option value="Currency-wise">Currency Grouping</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Month</label>
              <select value={month} onChange={(e) => setMonth(e.target.value)}>
                <option value="">All Months</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>{new Date(2000, m - 1).toLocaleString('default', { month: 'long' })}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Year</label>
              <input type="number" value={year} onChange={(e) => setYear(e.target.value)} placeholder="All Years" />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Category</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <button onClick={handleGenerate} disabled={loading} className="btn btn-primary" style={{ width: '100%' }}>
              Generate Report
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', height: '40vh', alignItems: 'center', justifyContent: 'center' }}>
            <p style={{ color: 'var(--text-secondary)' }}>Generating report statements...</p>
          </div>
        ) : data ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {/* Summary details */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '24px'
            }}>
              <div className="glass-panel" style={{ padding: '20px' }}>
                <h4 style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: 600 }}>Report Type</h4>
                <p style={{ fontSize: '18px', fontWeight: 700, color: 'white' }}>{data.reportType}</p>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{data.filterDescription}</span>
              </div>

              <div className="glass-panel" style={{ padding: '20px' }}>
                <h4 style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: 600 }}>Total Income</h4>
                {Array.from(activeCurrencies).map(cur => (
                  <div key={cur} style={{ fontWeight: 700, color: 'var(--success)' }}>
                    +{data.totalIncome[cur]?.toLocaleString() || 0} {cur}
                  </div>
                ))}
              </div>

              <div className="glass-panel" style={{ padding: '20px' }}>
                <h4 style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: 600 }}>Total Expense</h4>
                {Array.from(activeCurrencies).map(cur => (
                  <div key={cur} style={{ fontWeight: 700, color: 'var(--danger)' }}>
                    -{data.totalExpense[cur]?.toLocaleString() || 0} {cur}
                  </div>
                ))}
              </div>

              <div className="glass-panel" style={{ padding: '20px' }}>
                <h4 style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: 600 }}>Total Savings</h4>
                {Array.from(activeCurrencies).map(cur => {
                  const val = data.totalSavings[cur] || 0;
                  return (
                    <div key={cur} style={{ fontWeight: 700, color: val >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                      {val >= 0 ? '+' : ''}{val.toLocaleString()} {cur}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Category summary */}
            {Object.keys(data.categoryBreakdown).length > 0 && (
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Category Expenses Breakdown</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {Object.entries(data.categoryBreakdown).map(([cat, curMap]) => (
                    <div key={cat} style={{
                      padding: '12px 16px',
                      background: 'rgba(255,255,255,0.01)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: '8px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <span style={{ fontWeight: 600 }}>{cat}</span>
                      <div style={{ display: 'flex', gap: '16px' }}>
                        {Object.entries(curMap).map(([cur, val]) => (
                          <span key={cur} style={{ fontWeight: 700 }}>
                            {val.toLocaleString()} {cur}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Transactions table */}
            <div className="glass-panel" style={{ padding: '24px', overflowX: 'auto' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Statement Transactions ({data.transactions.length})</h3>
              {data.transactions.length > 0 ? (
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)', fontSize: '13px' }}>
                      <th style={{ padding: '12px 8px' }}>Date</th>
                      <th style={{ padding: '12px 8px' }}>Category</th>
                      <th style={{ padding: '12px 8px' }}>Type</th>
                      <th style={{ padding: '12px 8px' }}>Currency</th>
                      <th style={{ padding: '12px 8px' }}>Amount</th>
                      <th style={{ padding: '12px 8px' }}>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.transactions.map((tx) => (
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px' }}>No transactions match search criteria</div>
              )}
            </div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Click Generate to view statements</div>
        )}
      </div>
    </Layout>
  );
};
