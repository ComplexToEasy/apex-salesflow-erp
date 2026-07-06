import { useEffect, useMemo, useState } from 'react';
import { api, setToken, clearToken, getToken } from './api';

const navItems = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'products', label: 'Products' },
  { key: 'customers', label: 'Customers' },
  { key: 'orders', label: 'Orders' },
  { key: 'stock', label: 'Stock' }
];

const UOM_OPTIONS = ['PCS', 'PKT', 'BOX', 'TIN', 'BAG', 'LTR', 'KG', 'GRAM', 'DOZEN'];

function formatMoney(value) {
  return new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(Number(value || 0));
}

function Login({ onLogin }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      setToken(data.token);
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="brand-mark">ASF</div>
        <h1>Apex SalesFlow ERP</h1>
        <p>Sales & Distribution Management System</p>
        <form onSubmit={submit}>
          <label>Username</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} />
          <label>Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <div className="error-box">{error}</div>}
          <button disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>
      </section>
    </main>
  );
}

function Layout({ children, active, setActive, user, onLogout }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="logo">ASF</div>
          <div>
            <strong>Apex SalesFlow</strong>
            <span>ERP Dashboard</span>
          </div>
        </div>
        <nav>
          {navItems.map((item) => (
            <button key={item.key} className={active === item.key ? 'active' : ''} onClick={() => setActive(item.key)}>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">ApexSoft AI Technologies</div>
      </aside>
      <section className="main-panel">
        <header className="topbar">
          <div>
            <h2>{navItems.find((x) => x.key === active)?.label}</h2>
            <p>Professional FMCG Sales & Distribution Layout</p>
          </div>
          <div className="user-area">
            <span>{user?.FULL_NAME || user?.full_name || 'Admin'}</span>
            <button className="ghost" onClick={onLogout}>Logout</button>
          </div>
        </header>
        <div className="content">{children}</div>
      </section>
    </div>
  );
}

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/dashboard/summary').then(setSummary).catch((err) => setError(err.message));
  }, []);

  const cards = [
    { label: 'Today Sales', value: `Rs. ${formatMoney(summary?.TODAY_SALES)}` },
    { label: 'Today Orders', value: summary?.TODAY_ORDERS || 0 },
    { label: 'Pending Orders', value: summary?.PENDING_ORDERS || 0 },
    { label: 'Customers', value: summary?.TOTAL_CUSTOMERS || 0 },
    { label: 'Products', value: summary?.TOTAL_PRODUCTS || 0 },
    { label: 'Stock Value', value: `Rs. ${formatMoney(summary?.STOCK_VALUE)}` }
  ];

  return (
    <>
      {error && <div className="error-box">{error}</div>}
      <div className="cards-grid">
        {cards.map((card) => (
          <div className="metric-card" key={card.label}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel-card">
          <h3>Sales Performance</h3>
          <div className="bar-chart">
            <div style={{ height: '55%' }}><span>Mon</span></div>
            <div style={{ height: '78%' }}><span>Tue</span></div>
            <div style={{ height: '38%' }}><span>Wed</span></div>
            <div style={{ height: '85%' }}><span>Thu</span></div>
            <div style={{ height: '65%' }}><span>Fri</span></div>
          </div>
        </section>
        <section className="panel-card">
          <h3>Operational Focus</h3>
          <ul className="focus-list">
            <li>Order booking and route discipline</li>
            <li>Shop-wise sales and recovery monitoring</li>
            <li>Warehouse stock visibility</li>
            <li>Pending delivery follow-up</li>
          </ul>
        </section>
      </div>
    </>
  );
}

function DataTable({ columns, rows, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((c) => <th key={c.key}>{c.label}</th>)}
            {(onEdit || onDelete) && <th style={{ width: 80 }}>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {columns.map((c) => <td key={c.key}>{row[c.key]}</td>)}
              {(onEdit || onDelete) && (
                <td>
                  <div className="action-btns">
                    {onEdit && <button className="btn-icon" title="Edit" onClick={() => onEdit(row)}>E</button>}
                  </div>
                </td>
              )}
            </tr>
          ))}
          {rows.length === 0 && <tr><td colSpan={columns.length + ((onEdit || onDelete) ? 1 : 0)}>No data found</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

function ProductModal({ initial, onClose, onSaved }) {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    categoryId: initial?.CATEGORY_ID || initial?.category_id || '',
    itemCode: initial?.ITEM_CODE || initial?.item_code || '',
    itemName: initial?.ITEM_NAME || initial?.item_name || '',
    uom: initial?.UOM || initial?.uom || 'PCS',
    tradePrice: initial?.TRADE_PRICE || initial?.trade_price || '',
    retailPrice: initial?.RETAIL_PRICE || initial?.retail_price || '',
    taxPercent: initial?.TAX_PERCENT || initial?.tax_percent || ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/lookup/categories').then(setCategories).catch(() => {});
  }, []);

  function set(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function submit(e) {
    e.preventDefault();
    if (!form.itemCode || !form.itemName) {
      setError('Item code and name are required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const body = { ...form, categoryId: form.categoryId ? Number(form.categoryId) : null };
      if (initial) {
        const id = initial.ITEM_ID || initial.item_id;
        await api(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) });
      } else {
        await api('/products', { method: 'POST', body: JSON.stringify(body) });
      }
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={initial ? 'Edit Product' : 'New Product'} onClose={onClose}>
      <form onSubmit={submit}>
        {error && <div className="error-box">{error}</div>}
        <div className="form-grid">
          <label>Category</label>
          <select value={form.categoryId} onChange={set('categoryId')}>
            <option value="">-- Select --</option>
            {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
          </select>

          <label>Item Code *</label>
          <input value={form.itemCode} onChange={set('itemCode')} />

          <label>Item Name *</label>
          <input value={form.itemName} onChange={set('itemName')} />

          <label>UOM</label>
          <select value={form.uom} onChange={set('uom')}>
            {UOM_OPTIONS.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>

          <label>Trade Price</label>
          <input type="number" value={form.tradePrice} onChange={set('tradePrice')} />

          <label>Retail Price</label>
          <input type="number" value={form.retailPrice} onChange={set('retailPrice')} />

          <label>Tax %</label>
          <input type="number" value={form.taxPercent} onChange={set('taxPercent')} />
        </div>
        <div className="form-actions">
          <button type="button" className="ghost" onClick={onClose}>Cancel</button>
          <button className="primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  );
}

function CustomerModal({ initial, onClose, onSaved }) {
  const [routes, setRoutes] = useState([]);
  const [form, setForm] = useState({
    routeId: initial?.ROUTE_ID || initial?.route_id || '',
    customerCode: initial?.CUSTOMER_CODE || initial?.customer_code || '',
    shopName: initial?.SHOP_NAME || initial?.shop_name || '',
    ownerName: initial?.OWNER_NAME || initial?.owner_name || '',
    mobileNo: initial?.MOBILE_NO || initial?.mobile_no || '',
    address: initial?.ADDRESS || initial?.address || '',
    creditLimit: initial?.CREDIT_LIMIT || initial?.credit_limit || ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/lookup/routes').then(setRoutes).catch(() => {});
  }, []);

  function set(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function submit(e) {
    e.preventDefault();
    if (!form.customerCode || !form.shopName) {
      setError('Customer code and shop name are required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const body = { ...form, routeId: form.routeId ? Number(form.routeId) : null, creditLimit: Number(form.creditLimit || 0) };
      if (initial) {
        const id = initial.CUSTOMER_ID || initial.customer_id;
        await api(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(body) });
      } else {
        await api('/customers', { method: 'POST', body: JSON.stringify(body) });
      }
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={initial ? 'Edit Customer' : 'New Customer'} onClose={onClose}>
      <form onSubmit={submit}>
        {error && <div className="error-box">{error}</div>}
        <div className="form-grid">
          <label>Route</label>
          <select value={form.routeId} onChange={set('routeId')}>
            <option value="">-- Select --</option>
            {routes.map((r) => <option key={r.route_id} value={r.route_id}>{r.route_name}</option>)}
          </select>

          <label>Customer Code *</label>
          <input value={form.customerCode} onChange={set('customerCode')} />

          <label>Shop Name *</label>
          <input value={form.shopName} onChange={set('shopName')} />

          <label>Owner Name</label>
          <input value={form.ownerName} onChange={set('ownerName')} />

          <label>Mobile No</label>
          <input value={form.mobileNo} onChange={set('mobileNo')} />

          <label>Address</label>
          <input value={form.address} onChange={set('address')} />

          <label>Credit Limit</label>
          <input type="number" value={form.creditLimit} onChange={set('creditLimit')} />
        </div>
        <div className="form-actions">
          <button type="button" className="ghost" onClick={onClose}>Cancel</button>
          <button className="primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  );
}

function OrderModal({ onClose, onSaved }) {
  const [customers, setCustomers] = useState([]);
  const [salesmen, setSalesmen] = useState([]);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ customerId: '', salesmanId: '', remarks: '' });
  const [lineItems, setLineItems] = useState([{ itemId: '', qty: '', rate: '', discountAmount: '' }]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/lookup/customers').then(setCustomers).catch(() => {});
    api('/lookup/salesmen').then(setSalesmen).catch(() => {});
    api('/lookup/items').then(setItems).catch(() => {});
  }, []);

  function set(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  function setLine(index, field) {
    return (e) => {
      const updated = [...lineItems];
      updated[index] = { ...updated[index], [field]: e.target.value };
      if (field === 'itemId') {
        const item = items.find((i) => i.item_id === Number(e.target.value));
        if (item) {
          updated[index].rate = item.retail_price;
        }
      }
      setLineItems(updated);
    };
  }

  function addLine() {
    setLineItems((prev) => [...prev, { itemId: '', qty: '', rate: '', discountAmount: '' }]);
  }

  function removeLine(index) {
    if (lineItems.length > 1) {
      setLineItems((prev) => prev.filter((_, i) => i !== index));
    }
  }

  function calcTotal() {
    return lineItems.reduce((sum, li) => {
      const qty = Number(li.qty || 0);
      const rate = Number(li.rate || 0);
      const disc = Number(li.discountAmount || 0);
      return sum + (qty * rate) - disc;
    }, 0);
  }

  async function submit(e) {
    e.preventDefault();
    if (!form.customerId) {
      setError('Customer is required');
      return;
    }
    const validItems = lineItems.filter((li) => li.itemId && Number(li.qty) > 0);
    if (validItems.length === 0) {
      setError('At least one item with quantity is required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api('/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerId: Number(form.customerId),
          salesmanId: form.salesmanId ? Number(form.salesmanId) : null,
          remarks: form.remarks || null,
          items: validItems.map((li) => ({
            itemId: Number(li.itemId),
            qty: Number(li.qty),
            rate: Number(li.rate || 0),
            discountAmount: Number(li.discountAmount || 0)
          }))
        })
      });
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="New Order" onClose={onClose}>
      <form onSubmit={submit}>
        {error && <div className="error-box">{error}</div>}
        <div className="form-grid">
          <label>Customer *</label>
          <select value={form.customerId} onChange={set('customerId')}>
            <option value="">-- Select --</option>
            {customers.map((c) => <option key={c.customer_id} value={c.customer_id}>{c.shop_name}</option>)}
          </select>

          <label>Salesman</label>
          <select value={form.salesmanId} onChange={set('salesmanId')}>
            <option value="">-- Select --</option>
            {salesmen.map((s) => <option key={s.salesman_id} value={s.salesman_id}>{s.salesman_name}</option>)}
          </select>

          <label>Remarks</label>
          <input value={form.remarks} onChange={set('remarks')} />
        </div>

        <h4 style={{ margin: '16px 0 8px' }}>Order Items</h4>
        <div className="order-items">
          <div className="order-items-header">
            <span>Item</span>
            <span>Qty</span>
            <span>Rate</span>
            <span>Discount</span>
            <span>Total</span>
            <span></span>
          </div>
          {lineItems.map((li, index) => {
            const total = (Number(li.qty || 0) * Number(li.rate || 0)) - Number(li.discountAmount || 0);
            return (
              <div className="order-item-row" key={index}>
                <select value={li.itemId} onChange={setLine(index, 'itemId')}>
                  <option value="">-- Item --</option>
                  {items.map((i) => <option key={i.item_id} value={i.item_id}>{i.item_code} - {i.item_name}</option>)}
                </select>
                <input type="number" placeholder="Qty" value={li.qty} onChange={setLine(index, 'qty')} />
                <input type="number" placeholder="Rate" value={li.rate} onChange={setLine(index, 'rate')} />
                <input type="number" placeholder="Disc" value={li.discountAmount} onChange={setLine(index, 'discountAmount')} />
                <span className="line-total">{formatMoney(total)}</span>
                <button type="button" className="btn-icon danger" onClick={() => removeLine(index)}>X</button>
              </div>
            );
          })}
        </div>
        <button type="button" className="ghost" style={{ marginTop: 8 }} onClick={addLine}>+ Add Item</button>

        <div className="order-total">
          <strong>Net Amount: Rs. {formatMoney(calcTotal())}</strong>
        </div>

        <div className="form-actions">
          <button type="button" className="ghost" onClick={onClose}>Cancel</button>
          <button className="primary" disabled={saving}>{saving ? 'Saving...' : 'Save Order'}</button>
        </div>
      </form>
    </Modal>
  );
}

function StockModal({ onClose, onSaved }) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    itemId: '', trxType: 'ADJUST_IN', qty: '', rate: '', remarks: ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/lookup/items').then(setItems).catch(() => {});
  }, []);

  function set(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function submit(e) {
    e.preventDefault();
    if (!form.itemId || !form.qty) {
      setError('Item and quantity are required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api('/stock/adjust', {
        method: 'POST',
        body: JSON.stringify({
          itemId: Number(form.itemId),
          trxType: form.trxType,
          qty: Number(form.qty),
          rate: Number(form.rate || 0),
          remarks: form.remarks || null
        })
      });
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="Stock Adjustment" onClose={onClose}>
      <form onSubmit={submit}>
        {error && <div className="error-box">{error}</div>}
        <div className="form-grid">
          <label>Item *</label>
          <select value={form.itemId} onChange={set('itemId')}>
            <option value="">-- Select --</option>
            {items.map((i) => <option key={i.item_id} value={i.item_id}>{i.item_code} - {i.item_name}</option>)}
          </select>

          <label>Transaction Type</label>
          <select value={form.trxType} onChange={set('trxType')}>
            <option value="ADJUST_IN">Adjust In</option>
            <option value="ADJUST_OUT">Adjust Out</option>
            <option value="PURCHASE">Purchase</option>
          </select>

          <label>Quantity *</label>
          <input type="number" value={form.qty} onChange={set('qty')} />

          <label>Rate</label>
          <input type="number" value={form.rate} onChange={set('rate')} />

          <label>Remarks</label>
          <input value={form.remarks} onChange={set('remarks')} />
        </div>
        <div className="form-actions">
          <button type="button" className="ghost" onClick={onClose}>Cancel</button>
          <button className="primary" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  );
}

function DataTableWithActions({ columns, rows, onEdit, onAdd }) {
  return (
    <section className="panel-card">
      <div className="module-header">
        <div>
          <h3>{columns._title}</h3>
          <p>{columns._desc}</p>
        </div>
        {onAdd && <button className="primary" onClick={onAdd}>New Entry</button>}
      </div>
      <DataTable columns={columns.filter((c) => !c.key.startsWith('_'))} rows={rows} onEdit={onEdit} />
    </section>
  );
}

function Products() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);

  function load() {
    api('/products').then(setRows).catch((err) => setError(err.message));
  }
  useEffect(load, []);

  const columns = [
    { key: 'ITEM_CODE', label: 'Code' },
    { key: 'ITEM_NAME', label: 'Product' },
    { key: 'CATEGORY_NAME', label: 'Category' },
    { key: 'UOM', label: 'UOM' },
    { key: 'TRADE_PRICE', label: 'Trade Price' },
    { key: 'RETAIL_PRICE', label: 'Retail Price' },
    { key: '_title', label: 'Product / Item Master' },
    { key: '_desc', label: 'Search, view, and manage products.' }
  ];

  return (
    <>
      {error && <div className="error-box">{error}</div>}
      <DataTableWithActions columns={columns} rows={rows} onAdd={() => setModal({})} onEdit={(row) => setModal(row)} />
      {modal && <ProductModal initial={modal?.ITEM_ID ? modal : null} onClose={() => setModal(null)} onSaved={() => { setModal(null); load(); }} />}
    </>
  );
}

function Customers() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null);

  function load() {
    api('/customers').then(setRows).catch((err) => setError(err.message));
  }
  useEffect(load, []);

  const columns = [
    { key: 'CUSTOMER_CODE', label: 'Code' },
    { key: 'SHOP_NAME', label: 'Shop' },
    { key: 'OWNER_NAME', label: 'Owner' },
    { key: 'MOBILE_NO', label: 'Mobile' },
    { key: 'ROUTE_NAME', label: 'Route' },
    { key: 'CREDIT_LIMIT', label: 'Credit Limit' },
    { key: '_title', label: 'Customer / Shop Master' },
    { key: '_desc', label: 'Search, view, and manage customers.' }
  ];

  return (
    <>
      {error && <div className="error-box">{error}</div>}
      <DataTableWithActions columns={columns} rows={rows} onAdd={() => setModal({})} onEdit={(row) => setModal(row)} />
      {modal && <CustomerModal initial={modal?.CUSTOMER_ID ? modal : null} onClose={() => setModal(null)} onSaved={() => { setModal(null); load(); }} />}
    </>
  );
}

function Orders() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);

  function load() {
    api('/orders').then(setRows).catch((err) => setError(err.message));
  }
  useEffect(load, []);

  const columns = [
    { key: 'ORDER_NO', label: 'Order No' },
    { key: 'ORDER_DATE', label: 'Date' },
    { key: 'SHOP_NAME', label: 'Shop' },
    { key: 'SALESMAN_NAME', label: 'Salesman' },
    { key: 'ORDER_STATUS', label: 'Status' },
    { key: 'NET_AMOUNT', label: 'Net Amount' },
    { key: '_title', label: 'Order Booking' },
    { key: '_desc', label: 'Create and manage customer orders.' }
  ];

  return (
    <>
      {error && <div className="error-box">{error}</div>}
      <DataTableWithActions columns={columns} rows={rows} onAdd={() => setShowModal(true)} />
      {showModal && <OrderModal onClose={() => setShowModal(false)} onSaved={() => { setShowModal(false); load(); }} />}
    </>
  );
}

function Stock() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);

  function load() {
    api('/stock').then(setRows).catch((err) => setError(err.message));
  }
  useEffect(load, []);

  const columns = [
    { key: 'ITEM_CODE', label: 'Code' },
    { key: 'ITEM_NAME', label: 'Product' },
    { key: 'WAREHOUSE_NAME', label: 'Warehouse' },
    { key: 'STOCK_QTY', label: 'Qty' },
    { key: 'STOCK_VALUE', label: 'Value' },
    { key: '_title', label: 'Stock Summary' },
    { key: '_desc', label: 'View current stock levels and make adjustments.' }
  ];

  return (
    <>
      {error && <div className="error-box">{error}</div>}
      <DataTableWithActions columns={columns} rows={rows} onAdd={() => setShowModal(true)} />
      {showModal && <StockModal onClose={() => setShowModal(false)} onSaved={() => { setShowModal(false); load(); }} />}
    </>
  );
}

export default function App() {
  const [active, setActive] = useState('dashboard');
  const [user, setUser] = useState(null);

  const hasToken = useMemo(() => Boolean(getToken()), [user]);

  function logout() {
    clearToken();
    setUser(null);
  }

  if (!hasToken) return <Login onLogin={setUser} />;

  const screen = {
    dashboard: <Dashboard />,
    products: <Products />,
    customers: <Customers />,
    orders: <Orders />,
    stock: <Stock />
  }[active];

  return <Layout active={active} setActive={setActive} user={user} onLogout={logout}>{screen}</Layout>;
}
