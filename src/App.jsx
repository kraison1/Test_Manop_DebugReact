import React, { useState } from 'react';
import Login from './Login.jsx';
// 🐛 BUG #1: โปรเจกต์รันไม่ขึ้น (npm run dev แล้ว error) — ตรวจสอบบรรทัด import ด้านล่างนี้
import Products from './ProductList.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  if (!user) return <Login onLogin={setUser} />;
  return <Products user={user} onLogout={() => setUser(null)} />;
}
