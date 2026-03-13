import React, { useState } from 'react';
import { Send, Users, MessageSquare } from 'lucide-react';

export function Promotions() {
  const [message, setMessage] = useState('');
  const [target, setTarget] = useState('all');
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    if (!message) return;
    setIsSending(true);
    try {
      const res = await fetch('/api/promotions/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, target })
      });
      if (res.ok) {
        alert('Promotional messages sent successfully!');
        setMessage('');
      }
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl">
          <MessageSquare className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Promotions & SMS</h2>
          <p className="text-slate-500">Send offers and discounts to your customers.</p>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Target Audience</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className={`border rounded-lg p-4 cursor-pointer flex items-center gap-3 transition-colors ${target === 'all' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-indigo-200'}`}>
              <input type="radio" name="target" value="all" checked={target === 'all'} onChange={e => setTarget(e.target.value)} className="hidden" />
              <Users className={`w-5 h-5 ${target === 'all' ? 'text-indigo-600' : 'text-slate-400'}`} />
              <span className={`font-medium ${target === 'all' ? 'text-indigo-900' : 'text-slate-700'}`}>All Customers</span>
            </label>
            <label className={`border rounded-lg p-4 cursor-pointer flex items-center gap-3 transition-colors ${target === 'vip' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-indigo-200'}`}>
              <input type="radio" name="target" value="vip" checked={target === 'vip'} onChange={e => setTarget(e.target.value)} className="hidden" />
              <Users className={`w-5 h-5 ${target === 'vip' ? 'text-indigo-600' : 'text-slate-400'}`} />
              <span className={`font-medium ${target === 'vip' ? 'text-indigo-900' : 'text-slate-700'}`}>VIP (&gt;100 Points)</span>
            </label>
            <label className={`border rounded-lg p-4 cursor-pointer flex items-center gap-3 transition-colors ${target === 'inactive' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-indigo-200'}`}>
              <input type="radio" name="target" value="inactive" checked={target === 'inactive'} onChange={e => setTarget(e.target.value)} className="hidden" />
              <Users className={`w-5 h-5 ${target === 'inactive' ? 'text-indigo-600' : 'text-slate-400'}`} />
              <span className={`font-medium ${target === 'inactive' ? 'text-indigo-900' : 'text-slate-700'}`}>Inactive (30+ days)</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Message Content</label>
          <textarea 
            rows={5}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
            placeholder="E.g., Special weekend offer! Show this text to get 15% off your next purchase."
            value={message}
            onChange={e => setMessage(e.target.value)}
          />
          <p className="text-xs text-slate-500 mt-2 text-right">{message.length} characters</p>
        </div>

        <button 
          onClick={handleSend}
          disabled={!message || isSending}
          className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
        >
          <Send className="w-5 h-5" /> {isSending ? 'Sending...' : 'Send Campaign'}
        </button>
      </div>
    </div>
  );
}
