import React, { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import ProductList from './pages/Products/ProductList'
import ProductDetails from './pages/Products/ProductDetails'
import CartPage from './pages/Cart/CartPage'
import Login from './pages/Auth/Login'
import Register from './pages/Auth/Register'
import OrdersPage from './pages/Orders/OrdersPage'
import AdminPanel from './pages/Admin/AdminPanel'
import NavBar from './components/Navbar'


export default function App(){
const [user, setUser] = useState(null)


useEffect(()=>{
const u = localStorage.getItem('user')
if(u) setUser(JSON.parse(u))
},[])


return (
<div className="min-h-screen">
<NavBar user={user} setUser={setUser} />
<Routes>
<Route path="/" element={<Home />} />
<Route path="/products" element={<ProductList />} />
<Route path="/products/:id" element={<ProductDetails />} />
<Route path="/cart" element={<CartPage />} />
<Route path="/orders" element={<OrdersPage />} />
<Route path="/login" element={<Login setUser={setUser} />} />
<Route path="/register" element={<Register />} />
<Route path="/admin" element={<AdminPanel />} />
</Routes>
</div>
)
}