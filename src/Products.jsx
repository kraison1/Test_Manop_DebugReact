import React, { useEffect, useState } from 'react';
import { getProducts, createProduct, updateProduct, deleteProduct } from './api.js';

const empty = { name: '', sku: '', price: '', stock: '' };

export default function Products({ user, onLogout }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);

  async function load() { setProducts(await getProducts()); }
  useEffect(() => { load(); }, []);

  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  async function submit(e) {
    e.preventDefault();
    if (editingId) await updateProduct(editingId, form);
    else await createProduct(form);
    setForm(empty);
    setEditingId(null);
    load();
  }

  function startEdit(p) {
    setEditingId(p.id);
    setForm({ name: p.name, sku: p.sku, price: p.price, stock: p.stock });
  }

  async function remove(id) { await deleteProduct(id); load(); }

  // 🐛 BUG #3: ลองตรวจว่า "Total inventory value" คำนวณถูกต้องไหม (มูลค่ารวม = ราคา × จำนวนสต็อก)
  const totalValue = products.reduce((sum, p) => sum + p.price * p.price, 0);

  return (
    <div className="container">
      <header>
        <h1>Products</h1>
        <div>
          <span data-testid="current-user">{user.username}</span>{' '}
          <button data-testid="logout-btn" onClick={onLogout}>Logout</button>
        </div>
      </header>

      <form onSubmit={submit} className="form-row">
        <input data-testid="name" name="name" placeholder="Name" value={form.name} onChange={change} />
        <input data-testid="sku" name="sku" placeholder="SKU" value={form.sku} onChange={change} />
        <input data-testid="price" name="price" type="number" placeholder="Price" value={form.price} onChange={change} />
        <input data-testid="stock" name="stock" type="number" placeholder="Stock" value={form.stock} onChange={change} />
        <button data-testid="save-btn" type="submit">{editingId ? 'Update' : 'Add'}</button>
      </form>

      <table>
        <thead>
          <tr><th>ID</th><th>Name</th><th>SKU</th><th>Price</th><th>Stock</th><th>Actions</th></tr>
        </thead>
        <tbody data-testid="product-rows">
          {products.map((p) => (
            <tr key={p.id} data-testid={`row-${p.sku}`}>
              <td>{p.id}</td>
              <td>{p.name}</td>
              <td>{p.sku}</td>
              <td>{p.price}</td>
              <td className={p.stock < 10 ? 'low' : ''}>{p.stock}</td>
              <td>
                <button data-testid={`edit-${p.sku}`} onClick={() => startEdit(p)}>Edit</button>
                {/* 🐛 BUG #4: ลองกดปุ่ม Delete แล้วดูว่าสินค้าถูกลบจริงไหม (ส่งค่าอะไรไปให้ remove?) */}
                <button data-testid={`delete-${p.sku}`} onClick={() => remove(p.sku)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p data-testid="total-value">Total inventory value: {totalValue}</p>
    </div>
  );
}
