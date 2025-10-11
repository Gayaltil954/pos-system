import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import './inventory-crud.css';

const InventoryCRUD = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [emailTo, setEmailTo] = useState('');

  // create form
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: 'chinese',
    price: '',
    quantity: '',
    lowStockThreshold: '10',
    image: '',
    categoryImage: ''
  });

  const cafeCategories = [
    { id: 'chinese', name: 'Chinese', icon: '🥡' },
    { id: 'beverages', name: 'Beverages', icon: '🥤' },
    { id: 'bakery', name: 'Bakery', icon: '🥐' },
    { id: 'pizza', name: 'Pizza', icon: '🍕' },
    { id: 'burgers', name: 'Burgers', icon: '🍔' },
  ];

  useEffect(() => {
    fetchProducts();
  }, []);

  // If navigated from update page with a refresh flag, refetch and clear the flag
  useEffect(() => {
    if (location.state && location.state.refresh) {
      fetchProducts();
      // clear the state to avoid re-triggering on further renders
      navigate(location.pathname, { replace: true, state: {} });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/inventory');
      setProducts(res.data || []);
    } catch (e) {
      toast.error('Failed to load products');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const inCat = selectedCategory === 'all' || p.category === selectedCategory;
      const s = searchTerm.trim().toLowerCase();
      const inSearch = !s || p.name?.toLowerCase().includes(s) || p.description?.toLowerCase().includes(s);
      return inCat && inSearch;
    });
  }, [products, selectedCategory, searchTerm]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const onImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append('file', file);
      const resp = await axios.post('http://localhost:5000/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      const url = resp?.data?.file?.url || resp?.data?.url;
      if (url) {
        setForm((f) => ({ ...f, image: url }));
        toast.success('Image uploaded');
      } else {
        toast.error('Upload succeeded but URL missing');
      }
    } catch (err) {
      console.error(err);
      toast.error('Image upload failed');
    }
  };

  const createProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        price: form.price ? Number(form.price) : 0,
        quantity: form.quantity ? Number(form.quantity) : 0,
        lowStockThreshold: form.lowStockThreshold ? Number(form.lowStockThreshold) : 10,
      };
      const res = await axios.post('http://localhost:5000/inventory', payload);
      setProducts((prev) => [...prev, res.data]);
      setForm({ name: '', description: '', category: 'chinese', price: '', quantity: '', lowStockThreshold: '10', image: '', categoryImage: '' });
      toast.success('Item added successfully!');
    } catch (e) {
      toast.error('Failed to add item');
      console.error(e);
    }
  };

  const deleteItem = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/inventory/${id}`);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      toast.success('data delete successfully');
      alert('data delete successfully');
    } catch (e) {
      toast.error('Failed to delete item');
      console.error(e);
    }
  };

  const generatePDF = () => {
    try {
      const esc = (s = '') => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
      const now = new Date();
      const rows = filtered.map(p => `
        <tr>
          <td>${esc(p.name)}</td>
          <td>${esc(cafeCategories.find(c=>c.id===p.category)?.name || p.category)}</td>
          <td style="text-align:right">${p.quantity}</td>
          <td style="text-align:right">$${Number(p.price).toFixed(2)}</td>
          <td style="text-align:center">${p.quantity <= (p.lowStockThreshold || 10) ? 'Low' : 'OK'}</td>
        </tr>`).join('');
      const html = `<!doctype html><html><head><meta charset="utf-8" />
        <title>Inventory PDF</title>
        <style>
          body{font-family:Arial,Helvetica,sans-serif;margin:24px;color:#222}
          h1{margin:0 0 12px} table{width:100%;border-collapse:collapse}
          th,td{border:1px solid #e5e7eb;padding:8px;font-size:12px}
          th{background:#f9fafb;text-align:left}
        </style></head><body>
        <h1>Product List</h1>
        <div>Generated ${now.toLocaleString()}</div>
        <table><thead><tr>
          <th>Name</th><th>Category</th><th style="text-align:right">Qty</th><th style="text-align:right">Price</th><th style="text-align:center">Status</th>
        </tr></thead><tbody>${rows}</tbody></table>
      </body></html>`;
      const win = window.open('', '_blank');
      if (!win) { toast.error('Popup blocked'); return; }
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.onload = () => { win.print(); win.close(); };
    } catch(err) {
      console.error(err); toast.error('PDF failed');
    }
  };

  const sendEmail = async () => {
    if (!emailTo.trim()) { toast.error('Enter recipient email'); return; }
    try {
      const payload = { to: emailTo, subject: 'Inventory Report', products: filtered };
      await axios.post('http://localhost:5000/inventory/email', payload);
      toast.success('Email sent');
    } catch (e) {
      console.error(e); toast.error('Email failed');
    }
  };

  // Notify suppliers for a specific item via backend endpoint
  const notifySupplier = async (item) => {
    try {
      const threshold = Number(item.lowStockThreshold ?? 5) || 5;
      const url = `http://localhost:5000/inventory/${item._id}/notify-low?threshold=${threshold}&force=true`;
      const res = await axios.post(url);
      const suppliers = Array.isArray(res.data?.suppliers) ? res.data.suppliers : [];
      const sent = Array.isArray(res.data?.notifications)
        ? res.data.notifications.filter(n => n.status === 'fulfilled').length
        : undefined;
      if (suppliers.length === 0) {
        toast.error('No active suppliers matched for this product');
      } else if (sent !== undefined) {
        toast.success(`Supplier notified for ${item.name} (${sent}/${suppliers.length} sent)`);
      } else {
        toast.success(res.data?.message || `Notification triggered for ${item.name}`);
      }
    } catch (e) {
      console.error(e);
      toast.error('Failed to notify supplier');
    }
  };

  return (
    <div className="inventory-crud">
      <header className="crud-header">
        <div className="header-content">
          <h1 className="page-title"><span className="title-icon">📦</span> Product Management</h1>
          <div className="header-actions">
            <button className="btn-back" onClick={() => navigate('/inventory')}>← Back</button>
            <button className="btn-primary" onClick={() => setShowForm(v => !v)}>{showForm ? 'Close Form' : '➕ Add Product'}</button>
          </div>
        </div>
      </header>

      <div className="crud-sections">
        {showForm && (
        <section className="create-section">
          <h2 className="section-title">Create New Product</h2>
          <form className="create-form" onSubmit={async (e) => { await createProduct(e); setShowForm(false); }}>
            <div className="form-row">
              <div className="form-group">
                <label>Name</label>
                <input className="input" name="name" value={form.name} onChange={onChange} required />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select className="input" name="category" value={form.category} onChange={onChange}>
                  {cafeCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Price</label>
                <input className="input" type="number" name="price" value={form.price} onChange={onChange} min="0" step="0.01" />
              </div>
              <div className="form-group">
                <label>Quantity</label>
                <input className="input" type="number" name="quantity" value={form.quantity} onChange={onChange} min="0" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Low Stock Threshold</label>
                <input className="input" type="number" name="lowStockThreshold" value={form.lowStockThreshold} onChange={onChange} min="0" />
              </div>
              <div className="form-group">
                <label>Product Image</label>
                <input className="input" type="file" accept="image/*" onChange={onImageUpload} />
                {form.image && (
                  <div style={{marginTop:8}}>
                    <img src={form.image} alt="preview" style={{height:48,borderRadius:6}} />
                  </div>
                )}
              </div>
            </div>
            <div className="form-row">
              <div className="form-group full">
                <label>Description</label>
                <textarea className="input textarea" name="description" value={form.description} onChange={onChange} />
              </div>
            </div>
            <div className="form-actions">
              <button className="btn-primary" type="submit">Save</button>
            </div>
          </form>
        </section>
        )}

        <section className="read-section">
          <div className="read-controls">
            <input className="input search-input" placeholder="Search by name or description..." value={searchTerm} onChange={(e)=>setSearchTerm(e.target.value)} />
            <div className="categories">
              <button className={`category-btn ${selectedCategory==='all'?'active':''}`} onClick={()=>setSelectedCategory('all')}>All</button>
              {cafeCategories.map(c => (
                <button key={c.id} className={`category-btn ${selectedCategory===c.id?'active':''}`} onClick={()=>setSelectedCategory(c.id)}>
                  <span className="category-icon">{c.icon}</span> {c.name}
                </button>
              ))}
            </div>
            <div className="actions-row">
              <button className="btn-secondary" onClick={generatePDF}>Download PDF</button>
              <div className="email-box">
                <input className="input" placeholder="Recipient email" value={emailTo} onChange={(e)=>setEmailTo(e.target.value)} />
                <button className="btn-secondary" onClick={sendEmail}>Send Email</button>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="loading">Loading...</div>
          ) : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th style={{textAlign:'right'}}>Qty</th>
                    <th style={{textAlign:'right'}}>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(p => (
                    <tr key={p._id} className={p.quantity <= (p.lowStockThreshold || 10) ? 'row-low' : ''}>
                      <td>{p.image ? <img src={encodeURI(p.image)} alt={p.name} style={{height:40,width:40,objectFit:'cover',borderRadius:6}} /> : <span role="img" aria-label="no-image">📷</span>}</td>
                      <td>{p.name}</td>
                      <td>{cafeCategories.find(c=>c.id===p.category)?.name || p.category}</td>
                      <td className="desc-cell">{p.description}</td>
                      <td style={{textAlign:'right'}}>{p.quantity}</td>
                      <td style={{textAlign:'right'}}>${Number(p.price).toFixed(2)}</td>
                      <td>{p.quantity <= (p.lowStockThreshold || 10) ? 'Low' : 'OK'}</td>
                      <td>
                        <button className="btn-small" onClick={()=>navigate(`/inventory/update/${p._id}`)}>Edit</button>
                        <button className="btn-secondary btn-small" onClick={()=>notifySupplier(p)} title="Notify supplier about low stock">Notify Supplier</button>
                        <button className="btn-danger btn-small" onClick={()=>deleteItem(p._id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default InventoryCRUD;