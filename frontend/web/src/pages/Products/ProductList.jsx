import React, { useEffect, useState } from "react";
import API from "../../services/api";
import { Link } from "react-router-dom";
import Footer from "../../components/footer/Footer";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/products")
      .then((r) => {
        setProducts(r.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-2xl mb-4">Products</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {products.map((p) => (
          <div key={p._id} className="bg-white p-4 rounded shadow">
            <img
              src={p?.image || "https://via.placeholder.com/400x300"}
              alt={p.title}
              className="h-48 w-full object-cover rounded"
            />
            <h3 className="font-semibold mt-3">{p.title}</h3>
            <p className="text-sm">{p.description?.slice(0, 80)}...</p>
            <div className="flex justify-between items-center mt-3">
              <div className="text-lg font-bold">${p.price}</div>
              <Link
                to={`/products/${p._id}`}
                className="px-3 py-1 bg-blue-600 text-white rounded"
              >
                View
              </Link>
            </div>
          </div>
        ))}
      </div>
      <Footer/>
    </div>
  );
}
