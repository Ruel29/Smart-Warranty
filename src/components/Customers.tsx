import React, { useState, useEffect } from 'react';
import { Customer, Transaction, Category } from '../types';
import { Search, History, ShieldCheck, Tag, Plus, AlertTriangle, ArrowUpDown } from 'lucide-react';

export function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [history, setHistory] = useState<Transaction[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | 'none'>('none');

  useEffect(() => {
    fetch('/api/customers').then(res => res.json()).then(setCustomers);
    fetch('/api/categories').then(res => res.json()).then(setCategories);
  }, []);

  const loadHistory = async (customer: Customer) => {
    setSelectedCustomer(customer);
    const res = await fetch(`/api/customers/${customer.id}/history`);
    const data = await res.json();
    setHistory(data);
  };

  const updateTransactionCategory = async (transactionId: number, categoryId: number | null) => {
    const res = await fetch(`/api/transactions/${transactionId}/category`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ categoryId })
    });
    if (res.ok) {
      setHistory(prev => prev.map(tx => tx.id === transactionId ? { ...tx, categoryId } : tx));
    }
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCategoryName })
    });
    if (res.ok) {
      const newCat = await res.json();
      setCategories(prev => [...prev, newCat]);
      setNewCategoryName('');
      setShowAddCategory(false);
    }
  };

  const sortedCustomers = [...customers]
    .filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      c.mobileNumber.includes(searchTerm)
    )
    .sort((a, b) => {
      if (sortOrder === 'none') return 0;
      return sortOrder === 'asc' 
        ? a.loyaltyPoints - b.loyaltyPoints 
        : b.loyaltyPoints - a.loyaltyPoints;
    });

  const toggleSort = () => {
    setSortOrder(prev => {
      if (prev === 'none') return 'desc';
      if (prev === 'desc') return 'asc';
      return 'none';
    });
  };

  const getWarrantyStatus = (endDateStr: string | null) => {
    if (!endDateStr) return null;
    const now = new Date();
    const endDate = new Date(endDateStr);
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    if (endDate < now) return 'expired';
    if (endDate <= thirtyDaysFromNow) return 'expiring-soon';
    return 'active';
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      {/* Customer List */}
      <div className="w-full lg:w-1/3 bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-slate-800">Customers</h2>
          <button 
            onClick={toggleSort}
            className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors ${sortOrder !== 'none' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500 hover:bg-slate-100'}`}
            title="Sort by Loyalty Points"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
            {sortOrder === 'none' ? 'Sort' : sortOrder === 'asc' ? 'Points: Low to High' : 'Points: High to Low'}
          </button>
        </div>
        <div className="relative mb-4">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search name or mobile..." 
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex-1 overflow-y-auto space-y-2">
          {sortedCustomers.map(customer => (
            <div 
              key={customer.id} 
              onClick={() => loadHistory(customer)}
              className={`p-4 rounded-lg cursor-pointer border transition-colors ${selectedCustomer?.id === customer.id ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-indigo-300'}`}
            >
              <p className="font-medium text-slate-800">{customer.name}</p>
              <p className="text-sm text-slate-500">{customer.mobileNumber}</p>
              <p className="text-xs text-indigo-600 mt-1 font-medium">{customer.loyaltyPoints} Points</p>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Details & History */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 p-6 overflow-y-auto">
        {selectedCustomer ? (
          <>
            <div className="border-b border-slate-200 pb-6 mb-6">
              <h2 className="text-2xl font-bold text-slate-800">{selectedCustomer.name}</h2>
              <p className="text-slate-500">{selectedCustomer.mobileNumber}</p>
              <div className="mt-4 inline-block px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg font-medium border border-emerald-200">
                Loyalty Balance: {selectedCustomer.loyaltyPoints} Points
              </div>
            </div>

            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-slate-800">
              <History className="w-5 h-5" /> Purchase & Warranty History
            </h3>
            
            <div className="space-y-4">
              {history.length === 0 ? (
                <p className="text-slate-500">No purchase history found.</p>
              ) : (
                history.map(tx => (
                  <div key={tx.id} className="border border-slate-200 rounded-xl p-5">
                    <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
                      <div>
                        <p className="font-medium text-slate-800">Transaction #{tx.id}</p>
                        <p className="text-xs text-slate-500">{new Date(tx.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <Tag className="w-4 h-4 text-slate-400" />
                          <select 
                            value={tx.categoryId || ''} 
                            onChange={(e) => updateTransactionCategory(tx.id, e.target.value ? parseInt(e.target.value) : null)}
                            className="text-xs border border-slate-200 rounded px-2 py-1 bg-white outline-none focus:ring-1 focus:ring-indigo-500"
                          >
                            <option value="">No Category</option>
                            {categories.map(cat => (
                              <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                          </select>
                          <button 
                            onClick={() => setShowAddCategory(true)}
                            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-indigo-600 transition-colors"
                            title="Add Custom Category"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="font-bold text-slate-800">₱{tx.totalAmount.toFixed(2)}</p>
                      </div>
                    </div>

                    {showAddCategory && (
                      <div className="mb-4 p-3 bg-indigo-50 rounded-lg border border-indigo-100 flex items-center gap-2">
                        <input 
                          type="text" 
                          placeholder="New category name..." 
                          className="flex-1 text-sm px-3 py-1.5 border border-indigo-200 rounded outline-none focus:ring-2 focus:ring-indigo-500"
                          value={newCategoryName}
                          onChange={e => setNewCategoryName(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
                        />
                        <button 
                          onClick={handleAddCategory}
                          className="px-3 py-1.5 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700 transition-colors"
                        >
                          Add
                        </button>
                        <button 
                          onClick={() => setShowAddCategory(false)}
                          className="px-3 py-1.5 text-slate-500 text-sm hover:text-slate-700"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                    <div className="space-y-3">
                      {tx.items?.map(item => {
                        const status = getWarrantyStatus(item.warrantyEndDate);
                        return (
                          <div 
                            key={item.id} 
                            className={`flex justify-between items-center p-3 rounded-lg border transition-all ${
                              status === 'expired' ? 'bg-red-50 border-red-100' : 
                              status === 'expiring-soon' ? 'bg-amber-50 border-amber-100 animate-pulse' : 
                              'bg-slate-50 border-transparent'
                            }`}
                          >
                            <div>
                              <p className="text-sm font-medium text-slate-800">{item.quantity}x {item.productName}</p>
                              <p className="text-xs text-slate-500">₱{item.priceAtPurchase.toFixed(2)} each</p>
                            </div>
                            {item.warrantyEndDate && (
                              <div className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium ${
                                status === 'active' ? 'bg-emerald-100 text-emerald-700' : 
                                status === 'expiring-soon' ? 'bg-amber-100 text-amber-700' : 
                                'bg-red-100 text-red-700'
                              }`}>
                                {status === 'active' && <ShieldCheck className="w-3.5 h-3.5" />}
                                {status === 'expiring-soon' && <AlertTriangle className="w-3.5 h-3.5" />}
                                {status === 'expired' && <AlertTriangle className="w-3.5 h-3.5" />}
                                
                                {status === 'active' && `Warranty until ${new Date(item.warrantyEndDate).toLocaleDateString()}`}
                                {status === 'expiring-soon' && `Expiring soon: ${new Date(item.warrantyEndDate).toLocaleDateString()}`}
                                {status === 'expired' && 'Warranty Expired'}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400">
            Select a customer to view their history and warranties.
          </div>
        )}
      </div>
    </div>
  );
}
