    // /dll/productDll.js
    const { Product, validateProduct } = require("../models/product");

    const DLL_PASS = process.env.DLL_PASS || "dll_default_pass";

    function checkDllPassword(password) {
    if (!password || password !== DLL_PASS) {
        const e = new Error("DLL authentication failed");
        e.code = "DLL_AUTH_FAIL";
        throw e;
    }
    }

    function checkAdmin(reqUser) {
    if (!reqUser || reqUser.role !== "admin") {
        const e = new Error("Admin privileges required for DLL operation");
        e.code = "DLL_ROLE_FAIL";
        throw e;
    }
    }

    module.exports = {
    // InsertProduct(name, desc, price, stock)
    async insertProduct({ dllPassword, reqUser, payload }) {
        checkDllPassword(dllPassword);
        checkAdmin(reqUser);

        const { error } = validateProduct(payload);
        if (error) {
        const e = new Error("Validation error: " + error.details[0].message);
        e.code = "DLL_VALIDATION";
        throw e;
        }

        const product = new Product(payload);
        await product.save();
        return product;
    },

    // UpdateProduct(id, ...)
    async updateProduct({ dllPassword, reqUser, id, payload }) {
  checkDllPassword(dllPassword);
  checkAdmin(reqUser);

  // Remove _id so Joi does not fail
  delete payload._id;

  const { error } = validateProduct(payload);
  if (error) {
    const e = new Error("Validation error: " + error.details[0].message);
    e.code = "DLL_VALIDATION";
    throw e;
  }

  const updated = await Product.findByIdAndUpdate(id, payload, { new: true });
  if (!updated) {
    const e = new Error("Product not found");
    e.code = "DLL_NOT_FOUND";
    throw e;
  }

  return updated;
}
,

    // DeleteProduct(id)
    async deleteProduct({ dllPassword, reqUser, id }) {
        checkDllPassword(dllPassword);
        checkAdmin(reqUser);

        const deleted = await Product.findByIdAndDelete(id);
        if (!deleted) {
        const e = new Error("Product not found");
        e.code = "DLL_NOT_FOUND";
        throw e;
        }
        return deleted;
    },

    // GetProduct(id)
    async getProduct({ id }) {
        const p = await Product.findById(id);
        if (!p) {
        const e = new Error("Product not found");
        e.code = "DLL_NOT_FOUND";
        throw e;
        }
        return p;
    },

    // GetAllProducts()
    async getAllProducts({ filter = {}, limit = 100 }) {
        const products = await Product.find(filter).limit(limit);
        return products;
    }
    };
