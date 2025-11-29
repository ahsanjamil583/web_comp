import React from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function NavBar({ user, setUser }) {
  const navigate = useNavigate()

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    navigate('/')
  }

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">

        {/* Logo */}
        <Link
          to="/"
          className="font-extrabold text-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-transparent bg-clip-text tracking-wide"
        >
          MyStore
        </Link>

        {/* Navigation Items */}
        <div className="flex items-center gap-6">

          <Link
            to="/products"
            className="text-gray-700 hover:text-blue-600 transition font-medium"
          >
            Products
          </Link>

          <Link
            to="/cart"
            className="text-gray-700 hover:text-blue-600 transition font-medium"
          >
            Cart
          </Link>

          {user ? (
            <div className="flex items-center gap-4">

              <span className="text-sm font-semibold text-gray-600 bg-gray-100 px-3 py-1 rounded-full shadow-sm">
                {user.name}
              </span>

              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="text-sm px-3 py-1 rounded-full border border-gray-300 hover:border-blue-600 hover:text-blue-600 transition"
                >
                  Admin
                </Link>
              )}

              <button
                onClick={logout}
                className="text-sm px-4 py-1 bg-red-500 hover:bg-red-600 text-white rounded-full shadow transition"
              >
                Logout
              </button>

            </div>
          ) : (
            <div className="flex items-center gap-3">

              <Link
                to="/login"
                className="px-4 py-1 border border-gray-300 rounded-full hover:border-blue-600 hover:text-blue-600 transition font-medium"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="px-4 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow font-medium transition"
              >
                Register
              </Link>

            </div>
          )}

        </div>
      </div>
    </nav>
  )
}
