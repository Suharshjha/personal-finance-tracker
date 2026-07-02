import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Layout } from '../components/Layout';
import { Plus, Edit2, Trash2, ShieldAlert, CheckCircle, Tag } from 'lucide-react';

interface CategoryItem {
  id: number;
  name: string;
  createdAt: string;
}

export const Categories: React.FC = () => {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.categories.list();
      if (response.success) {
        setCategories(response.data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load categories.');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      const response = await api.categories.create({ name });
      if (response.success) {
        setName('');
        setMessage('Category created successfully!');
        fetchCategories();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create category.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id: number) => {
    if (!editingName.trim()) return;
    setError(null);
    setMessage(null);

    try {
      const response = await api.categories.update(id, { name: editingName });
      if (response.success) {
        setEditingId(null);
        setMessage('Category updated successfully!');
        fetchCategories();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update category.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    setError(null);
    setMessage(null);

    try {
      const response = await api.categories.delete(id);
      if (response.success) {
        setMessage('Category deleted successfully!');
        fetchCategories();
      }
    } catch (err: any) {
      // Handles transaction blocking check block
      setError(err.message || 'Failed to delete category.');
    }
  };

  return (
    <Layout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white', marginBottom: '8px' }}>Category Management</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>Add, update, or remove transaction categories.</p>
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
        }} className="cat-layout">
          {/* Create Category Panel */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', height: 'fit-content' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Add New Category</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Category Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Shopping, Utilities, Groceries" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%' }}>
                <Plus size={16} />
                Create Category
              </button>
            </form>
          </div>

          {/* List of Categories Panel */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Categories List</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <div key={cat.id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--glass-border)'
                  }}>
                    {editingId === cat.id ? (
                      <div style={{ display: 'flex', gap: '8px', flex: 1, marginRight: '16px' }}>
                        <input 
                          type="text" 
                          value={editingName} 
                          onChange={(e) => setEditingName(e.target.value)} 
                          style={{ padding: '6px 12px' }}
                        />
                        <button onClick={() => handleUpdate(cat.id)} className="btn btn-primary" style={{ padding: '6px 12px' }}>Save</button>
                        <button onClick={() => setEditingId(null)} className="btn btn-secondary" style={{ padding: '6px 12px' }}>Cancel</button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Tag size={16} color="var(--accent-neon)" />
                        <span style={{ fontWeight: 600 }}>{cat.name}</span>
                      </div>
                    )}

                    {editingId !== cat.id && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          onClick={() => { setEditingId(cat.id); setEditingName(cat.name); }} 
                          style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(cat.id)} 
                          style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px' }}>No categories created</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
