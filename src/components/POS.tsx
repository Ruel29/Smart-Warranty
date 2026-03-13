import React, { useState, useEffect } from 'react';
import { Product, Customer, CartItem } from '../types';
import { Search, ShoppingCart, UserPlus, CheckCircle, Trash2 } from 'lucide-react';

export function POS() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [mobileNumber, setMobileNumber] = useState('');
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [usePoints, setUsePoints] = useState(0);

  useEffect(() => {
    fetch('/api/products').then(res => res.json()).then(setProducts);
  }, []);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const searchCustomer = async () => {
    if (!mobileNumber) return;
    setIsSearching(true);
    try {
      const res = await fetch(`/api/customers/search?mobile=${mobileNumber}`);
      if (res.ok) {
        const data = await res.json();
        setCustomer(data);
      } else {
        setCustomer(null);
      }
    } finally {
      setIsSearching(false);
    }
  };

  const createCustomer = async () => {
    if (!mobileNumber || !newCustomerName) return;
    const res = await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobileNumber, name: newCustomerName })
    });
    if (res.ok) {
      const data = await res.json();
      setCustomer(data);
      setNewCustomerName('');
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerId: customer?.id || null,
        items: cart.map(item => ({ productId: item.id, quantity: item.quantity, price: item.price, warrantyMonths: item.warrantyMonths })),
        usePoints
      })
    });
    if (res.ok) {
      alert('Checkout successful!');
      setCart([]);
      setCustomer(null);
      setMobileNumber('');
      setUsePoints(0);
      fetch('/api/products').then(res => res.json()).then(setProducts);
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = Math.max(0, subtotal - usePoints);

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      {/* Products Grid */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 p-6 overflow-y-auto">
        <h2 className="text-xl font-semibold mb-4 text-slate-800">Products</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {products.map(product => (
            <div key={product.id} className="border border-slate-200 rounded-lg p-4 hover:border-indigo-500 cursor-pointer transition-colors" onClick={() => addToCart(product)}>
              <h3 className="font-medium text-slate-800">{product.name}</h3>
              <p className="text-indigo-600 font-semibold">₱{product.price.toFixed(2)}</p>
              <p className="text-xs text-slate-500 mt-2">Stock: {product.stock} | Warranty: {product.warrantyMonths}m</p>
            </div>
          ))}
        </div>
      </div>

      {/* Cart & Customer */}
      <div className="w-full lg:w-96 flex flex-col gap-6">
        {/* Customer Section */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-slate-800">
            <UserPlus className="w-5 h-5" /> Customer
          </h2>
          <div className="flex gap-2 mb-4">
            <input 
              type="text" 
              placeholder="Mobile Number" 
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              value={mobileNumber}
              onChange={e => setMobileNumber(e.target.value)}
            />
            <button onClick={searchCustomer} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors">
              <Search className="w-5 h-5" />
            </button>
          </div>

          {customer ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
              <p className="font-semibold text-emerald-800">{customer.name}</p>
              <p className="text-sm text-emerald-600">Loyalty Points: {customer.loyaltyPoints}</p>
              {customer.loyaltyPoints > 0 && (
                <div className="mt-3 flex items-center gap-2">
                  <input 
                    type="number" 
                    max={customer.loyaltyPoints} 
                    min={0}
                    value={usePoints}
                    onChange={e => setUsePoints(Number(e.target.value))}
                    className="w-20 px-2 py-1 border border-emerald-300 rounded text-sm"
                  />
                  <span className="text-sm text-emerald-700">Use points (₱1 off per point)</span>
                </div>
              )}
            </div>
          ) : mobileNumber && !isSearching ? (
            <div className="space-y-3">
              <p className="text-sm text-slate-500">Customer not found. Create new?</p>
              <input 
                type="text" 
                placeholder="Customer Name" 
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                value={newCustomerName}
                onChange={e => setNewCustomerName(e.target.value)}
              />
              <button onClick={createCustomer} className="w-full py-2 bg-indigo-50 text-indigo-600 font-medium rounded-lg hover:bg-indigo-100 transition-colors">
                Create Customer
              </button>
            </div>
          ) : null}
        </div>

        {/* Cart Section */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex-1 flex flex-col">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-slate-800">
            <ShoppingCart className="w-5 h-5" /> Current Order
          </h2>
          
          <div className="flex-1 overflow-y-auto space-y-3 mb-4">
            {cart.length === 0 ? (
              <p className="text-slate-400 text-center py-8">Cart is empty</p>
            ) : (
              cart.map(item => (
                <div key={item.id} className="flex justify-between items-center bg-slate-50 p-3 rounded-lg">
                  <div>
                    <p className="font-medium text-slate-800 text-sm">{item.name}</p>
                    <p className="text-xs text-slate-500">₱{item.price.toFixed(2)} x {item.quantity}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-slate-700">₱{(item.price * item.quantity).toFixed(2)}</span>
                    <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-2 mb-6">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>₱{subtotal.toFixed(2)}</span>
            </div>
            {usePoints > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Points Discount</span>
                <span>-₱{usePoints.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-xl font-bold text-slate-800 pt-2 border-t border-slate-100">
              <span>Total</span>
              <span>₱{total.toFixed(2)}</span>
            </div>
          </div>

          <button 
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
          >
            <CheckCircle className="w-5 h-5" /> Complete Purchase
          </button>
        </div>
      </div>
    </div>
  );
}
