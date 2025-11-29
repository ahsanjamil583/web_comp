import React from 'react'
import { Link } from 'react-router-dom'


export default function Home(){
return (
<div className="container mx-auto p-6">
<div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
<div>
<h1 className="text-4xl font-bold mb-4">Welcome to MyStore</h1>
<p className="mb-4">A minimal e-commerce demo: products, cart, checkout & admin panel.</p>
<Link to="/products" className="px-4 py-2 bg-blue-600 text-white rounded">Browse Products</Link>
</div>
<div>
<img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=80" alt="shop" className="rounded shadow"/>
</div>
</div>
</div>
)
}