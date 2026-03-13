import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { Package, Plus } from 'lucide-react';

export function Inventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', price: '', warrantyMonths: '12', stock: '10' });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = () => {
    fetch('/api/products').then(res => res.json()).then(setProducts);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newProduct.name,
        price: parseFloat(newProduct.price),
        warrantyMonths: parseInt(newProduct.warrantyMonths),
        stock: parseInt(newProduct.stock)
      })
    });
    if (res.ok) {
      loadProducts();
      setShowAdd(false);
      setNewProduct({ name: '', price: '', warrantyMonths: '12', stock: '10' });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2">
          <Package className="w-6 h-6 text-indigo-600" /> Inventory Management
        </h2>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg font-medium hover:bg-indigo-100 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-slate-50 p-6 rounded-xl border border-slate-200 mb-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Product Name</label>
            <input required type="text" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Price (₱)</label>
            <input required type="number" step="0.01" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Warranty (Months)</label>
            <input required type="number" value={newProduct.warrantyMonths} onChange={e => setNewProduct({...newProduct, warrantyMonths: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Initial Stock</label>
            <input required type="number" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <div className="md:col-span-4 flex justify-end mt-2">
            <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700">Save Product</button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 text-sm">
              <th className="pb-3 font-medium">Product Name</th>
              <th className="pb-3 font-medium">Price</th>
              <th className="pb-3 font-medium">Warranty</th>
              <th className="pb-3 font-medium">Stock Level</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id} className="border-b border-slate-100 last:border-0">
                <td className="py-4 font-medium text-slate-800">{product.name}</td>
                <td className="py-4 text-slate-600">₱{product.price.toFixed(2)}</td>
                <td className="py-4 text-slate-600">{product.warrantyMonths} months</td>
                <td className="py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${product.stock > 10 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {product.stock} in stock
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
