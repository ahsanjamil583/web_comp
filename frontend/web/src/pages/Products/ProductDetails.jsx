import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../services/api";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [err, setErr] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    API.get(`/products/${id}`)
      .then((r) => setProduct(r.data))
      .catch((e) => setErr("Not found"));
  }, [id]);

  async function addToCart() {
    try {
      await API.post("/cart", {
        items: [{ productId: product._id, quantity: qty }],
      });
      navigate("/cart");
    } catch (e) {
      setErr(e.response?.data || e.message);
    }
  }

  if (!product) return <div className="p-6">{err || "Loading..."}</div>;

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <img
          src={product.image || "https://via.placeholder.com/700x500"}
          alt={product.title}
          className="rounded"
        />
        <div>
          <h2 className="text-2xl font-bold">{product.title}</h2>
          <p className="mt-2">{product.description}</p>
          <div className="mt-4 text-xl font-semibold">${product.price}</div>
          <div className="mt-4">
            <label>Qty</label>
            <input
              type="number"
              value={qty}
              min={1}
              onChange={(e) => setQty(Number(e.target.value))}
              className="w-24 ml-2 p-1 border rounded bg-white"
            />
          </div>
          <div className="mt-4 flex gap-3">
            <button
              onClick={addToCart}
              className="px-4 py-2 bg-green-600 text-white rounded"
            >
              Add to cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
