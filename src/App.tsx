import React, { useState } from 'react';
import { POS } from './components/POS';
import { Customers } from './components/Customers';
import { Promotions } from './components/Promotions';
import { Inventory } from './components/Inventory';
import { Store, Users, MessageSquare, Package, LogOut } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState<'pos' | 'customers' | 'inventory' | 'promotions'>('pos');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Store className="w-6 h-6 text-indigo-400" />
            RetailPOS Pro
          </h1>
        </div>
        <nav className="flex-1 py-6 px-4 space-y-2">
          <button 
            onClick={() => setActiveTab('pos')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'pos' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 hover:text-white'}`}
          >
            <Store className="w-5 h-5" /> Point of Sale
          </button>
          <button 
            onClick={() => setActiveTab('customers')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'customers' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 hover:text-white'}`}
          >
            <Users className="w-5 h-5" /> Customers & Warranty
          </button>
          <button 
            onClick={() => setActiveTab('inventory')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'inventory' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 hover:text-white'}`}
          >
            <Package className="w-5 h-5" /> Inventory
          </button>
          <button 
            onClick={() => setActiveTab('promotions')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'promotions' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 hover:text-white'}`}
          >
            <MessageSquare className="w-5 h-5" /> Promotions
          </button>
        </nav>
        <div className="p-4 border-t border-slate-800">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800 hover:text-white transition-colors">
            <LogOut className="w-5 h-5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 h-screen overflow-hidden flex flex-col">
        <header className="mb-8 shrink-0">
          <h2 className="text-2xl font-bold text-slate-800 capitalize">
            {activeTab === 'pos' ? 'Point of Sale' : activeTab}
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            {activeTab === 'pos' && 'Process transactions and manage cart.'}
            {activeTab === 'customers' && 'View purchase history, warranties, and loyalty points.'}
            {activeTab === 'inventory' && 'Manage products and stock levels.'}
            {activeTab === 'promotions' && 'Send SMS offers to your customer base.'}
          </p>
        </header>
        
        <div className="flex-1 overflow-hidden">
          {activeTab === 'pos' && <POS />}
          {activeTab === 'customers' && <Customers />}
          {activeTab === 'inventory' && <Inventory />}
          {activeTab === 'promotions' && <Promotions />}
        </div>
      </main>
    </div>
  );
}

export default App;
