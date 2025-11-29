import React, { useEffect, useState } from 'react'
import API from '../../services/api'
import { useNavigate } from 'react-router-dom'
import Footer from '../../components/footer/Footer'


export default function CartPage(){
const [cart, setCart] = useState({ items: [] })
const navigate = useNavigate()


useEffect(()=>{ API.get('/cart').then(r=>setCart(r?.data || { items: [] })).catch(()=>setCart({ items: [] })) },[])


const total = (cart?.items || []).reduce((s,i)=> s + (i?.productId?.price * i?.quantity), 0)


async function checkout(){
try{
await API.post('/orders/checkout')
navigate('/orders')
}catch(e){ alert(e.response?.data || e.message) }
}


return (
<div className="container mx-auto p-6">
<h2 className="text-2xl mb-4">Your Cart</h2>
{cart.items.length===0 ? <div>Your cart is empty</div> : (
<div>
<div className="space-y-4">
{cart.items.map(it=> (
<div key={it?.productId?._id} className="flex items-center gap-4 bg-white p-4 rounded shadow">
<img src={it?.productId?.image || 'https://via.placeholder.com/120'} className="w-24 h-24 object-cover rounded" />
<div className="flex-1">
<div className="font-semibold">{it?.productId?.title}</div>
<div className="text-sm">${it?.productId?.price} x {it?.quantity}</div>
</div>
<div className="font-bold">${it?.productId?.price * it?.quantity}</div>
</div>
))}
</div>
<div className="mt-6 flex justify-between items-center">
<div className="text-xl font-bold">Total: ${total}</div>
<button onClick={checkout} className="px-4 py-2 bg-blue-600 text-white rounded">Checkout</button>
</div>
</div>
)}
<Footer/>
</div>
)
}