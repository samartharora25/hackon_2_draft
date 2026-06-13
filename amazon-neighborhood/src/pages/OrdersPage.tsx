import React, { useState } from 'react'
import { Link } from 'react-router-dom'

const ORDERS = [
  { id: 'ORD-2026-001', date: '2026-06-10', status: 'Delivered', statusColor: 'text-[#067D62]', title: 'boAt Bassheads 100 Wired Earphones', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&q=80', price: 900, deliveredDate: 'Jun 11, 2026' },
  { id: 'ORD-2026-002', date: '2026-06-05', status: 'Delivered', statusColor: 'text-[#067D62]', title: 'TP-Link N300 WiFi Router', image: 'https://images.unsplash.com/photo-1562408590-e32931084e23?w=200&q=80', price: 700, deliveredDate: 'Jun 7, 2026' },
  { id: 'ORD-2026-003', date: '2026-05-20', status: 'Delivered', statusColor: 'text-[#067D62]', title: 'Nike Air Max Running Shoes Size 42', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&q=80', price: 3499, deliveredDate: 'May 22, 2026' },
  { id: 'ORD-2026-004', date: '2026-05-01', status: 'Returned', statusColor: 'text-[#CC0C39]', title: 'Samsung Galaxy Tab A7 Lite', image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=200&q=80', price: 6500, deliveredDate: 'May 3, 2026' },
  { id: 'ORD-2026-005', date: '2026-04-15', status: 'Delivered', statusColor: 'text-[#067D62]', title: 'Bajaj Mixer Grinder 750W', image: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=200&q=80', price: 900, deliveredDate: 'Apr 17, 2026' },
  { id: 'ORD-2026-006', date: '2026-03-28', status: 'Delivered', statusColor: 'text-[#067D62]', title: 'R for Rabbit Lollipop Stroller', image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=200&q=80', price: 3200, deliveredDate: 'Mar 30, 2026' },
]

export function OrdersPage() {
  const [filter, setFilter] = useState('all')
  const filtered = filter === 'all' ? ORDERS : ORDERS.filter(o => o.status.toLowerCase() === filter)

  return (
    <main className="max-w-screen-xl mx-auto px-4 py-6 pb-24 md:pb-6">
      <h1 className="text-2xl font-bold text-[#0F1111] mb-1">Your Orders</h1>
      <p className="text-sm text-gray-500 mb-4">{ORDERS.length} orders placed</p>

      <div className="flex gap-2 mb-4">
        {['all', 'delivered', 'returned'].map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors capitalize ${filter === f ? 'bg-[#131921] text-white border-[#131921]' : 'border-gray-300 text-gray-700 hover:border-gray-400'}`}>{f === 'all' ? 'All Orders' : f}</button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map(order => (
          <div key={order.id} className="bg-white border border-gray-200 rounded overflow-hidden">
            <div className="bg-[#f0f2f2] px-4 py-2 flex items-center justify-between text-xs text-gray-600 border-b border-gray-200">
              <div className="flex gap-6">
                <div><p className="uppercase text-[10px] text-gray-500">Order placed</p><p>{order.date}</p></div>
                <div><p className="uppercase text-[10px] text-gray-500">Total</p><p className="font-medium">₹{order.price.toLocaleString('en-IN')}</p></div>
                <div><p className="uppercase text-[10px] text-gray-500">Ship to</p><p>Demo User</p></div>
              </div>
              <div className="text-right"><p className="uppercase text-[10px] text-gray-500">Order #{order.id}</p><button className="text-[#007185] hover:underline">View order details</button></div>
            </div>
            <div className="px-4 py-3 flex gap-4">
              <img src={order.image} alt="" className="w-20 h-20 object-cover rounded" />
              <div className="flex-1">
                <p className={`text-sm font-semibold ${order.statusColor}`}>{order.status} {order.status === 'Delivered' ? `on ${order.deliveredDate}` : ''}</p>
                <Link to="/neighborhood" className="text-sm text-[#0F1111] font-medium hover:text-[#007185] mt-0.5 block">{order.title}</Link>
                <div className="flex gap-2 mt-2">
                  <button className="text-xs bg-[#FFD814] hover:bg-[#f7ca00] border border-[#FCD200] text-[#0F1111] font-medium px-3 py-1.5 rounded">Buy it again</button>
                  <button className="text-xs border border-gray-300 text-[#0F1111] font-medium px-3 py-1.5 rounded hover:bg-gray-50">View your item</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
