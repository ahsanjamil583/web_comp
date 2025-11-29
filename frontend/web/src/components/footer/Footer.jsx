import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-gray-100 text-gray-700 mt-16 py-8 border-t">
      <div className="container mx-auto px-6 grid grid-cols-1 sm:grid-cols-3 gap-8">

        {/* --- Brand / About --- */}
        <div>
          <h2 className="text-xl font-semibold">MyStore</h2>
          <p className="text-sm text-gray-600 mt-2">
            Simple, clean, and fast shopping experience.
          </p>
        </div>

        {/* --- Navigation --- */}
        <div>
          <h3 className="font-medium mb-2">Links</h3>
          <ul className="space-y-1 text-sm">
            <li><Link to="/" className="hover:underline">Home</Link></li>
            <li><Link to="/products" className="hover:underline">Products</Link></li>
            <li><Link to="/cart" className="hover:underline">Cart</Link></li>
            <li><Link to="/login" className="hover:underline">Login</Link></li>
          </ul>
        </div>

        {/* --- Contact --- */}
        <div>
          <h3 className="font-medium mb-2">Support</h3>
          <ul className="space-y-1 text-sm">
            <li className="hover:underline cursor-pointer">Help Center</li>
            <li className="hover:underline cursor-pointer">Return Policy</li>
            <li className="hover:underline cursor-pointer">Shipping Info</li>
            <li className="hover:underline cursor-pointer">Contact Us</li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="text-center text-gray-500 text-sm mt-6 pt-4 border-t">
        © {new Date().getFullYear()} MyStore — All rights reserved.
      </div>
    </footer>
  );
}
