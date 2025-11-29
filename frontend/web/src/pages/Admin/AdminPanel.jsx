import React, { useEffect, useState } from "react";
import API from "../../services/api";
import Footer from "../../components/footer/Footer";

export default function AdminPanel() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    title: "",
    price: 0,
    description: "",
    stock: 0,
    image: "",
  });

  const [editModal, setEditModal] = useState(false);
  const [editData, setEditData] = useState({
    _id: "",
    title: "",
    price: 0,
    stock: 0,
    image: "",
    description: "",
  });

  const dllPass = import.meta.env.VITE_DLL_PASS || "";

  useEffect(() => {
    API.get("/products")
      .then((r) => setProducts(r.data))
      .catch(() => setProducts([]));
  }, []);

  // Create product
  async function create(e) {
    e.preventDefault();
    try {
      await API.post("/products", form, {
        headers: { "x-dll-pass": dllPass },
      });

      const r = await API.get("/products");
      setProducts(r.data);

      setForm({
        title: "",
        price: 0,
        description: "",
        stock: 0,
        image: "",
      });
    } catch (e) {
      alert(e.response?.data || e.message);
    }
  }

  // Delete product
  async function remove(id) {
    if (!confirm("Delete product?")) return;
    try {
      await API.delete(`/products/${id}`, {
        headers: { "x-dll-pass": dllPass },
      });
      setProducts((p) => p.filter((x) => x._id !== id));
    } catch (e) {
      alert(e.response?.data || e.message);
    }
  }

  // Save edited product
  async function saveEdit() {
    try {
      await API.put(`/products/${editData._id}`, editData, {
        headers: { "x-dll-pass": dllPass },
      });

      setProducts((prev) =>
        prev.map((item) => (item._id === editData._id ? editData : item))
      );

      setEditModal(false);
    } catch (e) {
      alert(e.response?.data || e.message);
    }
  }

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6 text-gray-800">Admin Panel</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Add Product Form */}
        <form onSubmit={create} className="bg-white p-6 rounded-lg shadow-lg space-y-4">
          <h3 className="text-xl font-semibold text-gray-700">Add New Product</h3>

          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Title"
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-gray-200"
          />

          <input
            value={form.price}
            type="number"
            onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
            placeholder="Price"
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 bg-gray-200"
          />

          <input
            value={form.stock}
            type="number"
            onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
            placeholder="Stock"
            className="w-full p-3 border rounded-lg focus:ring-2 bg-gray-200 focus:ring-blue-500"
          />

          <input
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            placeholder="Image URL"
            className="w-full p-3 border rounded-lg bg-gray-200 focus:ring-2 focus:ring-blue-500"
          />

          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Description"
            className="w-full p-3 border bg-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
          />

          <button className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition">
            Add Product
          </button>
        </form>

        {/* Products Table */}
        <div className="md:col-span-2">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold text-gray-700 mb-4">Products</h3>

            <div className="space-y-4">
              {products.map((p) => (
                <div key={p._id} className="flex items-center justify-between gap-4 border-b pb-3">
                  <div className="flex items-center gap-4">
                    <img
                      src={p.image || "https://via.placeholder.com/80"}
                      className="w-20 h-20 object-cover rounded-lg border"
                    />
                    <div>
                      <div className="font-semibold text-gray-800">{p.title}</div>
                      <div className="text-gray-500 text-sm">${p.price} • Stock: {p.stock}</div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditData(p);
                        setEditModal(true);
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => remove(p._id)}
                      className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* EDIT MODAL */}
      {editModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-lg space-y-4">
            <h2 className="text-xl font-bold">Edit Product</h2>

            <input
              className="w-full p-2 border rounded bg-gray-200"
              value={editData.title}
              onChange={(e) => setEditData({ ...editData, title: e.target.value })}
              placeholder="Title"
            />

            <input
              className="w-full p-2 border rounded bg-gray-200"
              type="number"
              value={editData.price}
              onChange={(e) => setEditData({ ...editData, price: Number(e.target.value) })}
              placeholder="Price"
            />

            <input
              className="w-full p-2 border rounded bg-gray-200"
              type="number"
              value={editData.stock}
              onChange={(e) => setEditData({ ...editData, stock: Number(e.target.value) })}
              placeholder="Stock"
            />

            <input
              className="w-full p-2 border rounded bg-gray-200"
              value={editData.image}
              onChange={(e) => setEditData({ ...editData, image: e.target.value })}
              placeholder="Image URL"
            />

            <textarea
              className="w-full p-2 border rounded bg-gray-200"
              value={editData.description}
              onChange={(e) => setEditData({ ...editData, description: e.target.value })}
              placeholder="Description"
            />

            <div className="flex justify-end gap-3">
              <button className="px-4 py-2 bg-gray-300 rounded" onClick={() => setEditModal(false)}>
                Cancel
              </button>

              <button
                className="px-4 py-2 bg-green-600 text-white rounded"
                onClick={saveEdit}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
