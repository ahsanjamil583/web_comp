import React, { useEffect, useState } from 'react'
import API from '../../services/api'
import Footer from '../../components/footer/Footer'


export default function OrdersPage(){
const [orders, setOrders] = useState([])
useEffect(()=>{ API.get('/orders').then(r=>setOrders(r.data)).catch(()=>setOrders([])) },[])


return (
<div className="container mx-auto p-6">
<h2 className="text-2xl mb-4">Your Orders</h2>
<div className="space-y-4">
{orders.map(o=> (
<div key={o._id} className="bg-white p-4 rounded shadow">
<div className="flex justify-between">
<div>Order: {o._id}</div>
<div className="font-semibold">${o.totalAmount}</div>
</div>
<div className="mt-2 text-sm">Status: {o.status}</div>
</div>
))}
</div>
<Footer/>
</div>
)
}