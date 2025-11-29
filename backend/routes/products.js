const express = require("express");
const { body, param } = require("express-validator");
const validateRequest = require("../middleware/validateRequest");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");
const productDll = require("../dll/productDll");
const { Product, validateProduct } = require("../models/product");

const router = express.Router();

// Public: list
router.get("/", async (req, res) => {
  const products = await productDll.getAllProducts({ filter: {}, limit: 1000 });
  res.send(products);
}); 

// Public: get one
router.get("/:id", [ param("id").isMongoId() , validateRequest], async (req, res) => {
  try {
    const p = await productDll.getProduct({ id: req.params.id });
    res.send(p);
  } catch (err) {
    res.status(404).send(err.message);
  }
});

// Admin create -> via DLL (must be authenticated + admin + pass dll)
router.post("/",
  auth,
  admin,
  body("title").isString().notEmpty(),
  body("price").isNumeric(),
  validateRequest,
  async (req, res) => {
    try {
      const payload = {
        title: req.body.title,
        description: req.body.description,
        price: req.body.price,
        // category: req.body.category,
        stock: req.body.stock,
        image: req.body.image
      };
      const dllPassword = req.header("x-dll-pass"); // backend should send this header internally
      const product = await productDll.insertProduct({ dllPassword, reqUser: req.user, payload });
      res.send(product);
    } catch (err) {
      if (err.code === "DLL_AUTH_FAIL" || err.code === "DLL_ROLE_FAIL") return res.status(403).send(err.message);
      res.status(400).send(err.message);
    }
  }
);

// Admin update
router.put("/:id",
  auth,
  admin,
  param("id").isMongoId(),
  body("title").optional().isString(),
  body("price").optional().isNumeric(),
  validateRequest,
  async (req, res) => {
    try {
      const dllPassword = req.header("x-dll-pass");
      const product = await productDll.updateProduct({ dllPassword, reqUser: req.user, id: req.params.id, payload: req.body });
      res.send(product);
    } catch (err) {
      res.status(400).send(err.message);
    }
  }
);

// Admin delete
router.delete("/:id",
  auth,
  admin,
  param("id").isMongoId(),
  validateRequest,
  async (req, res) => {
    try {
      const dllPassword = req.header("x-dll-pass");
      const deleted = await productDll.deleteProduct({ dllPassword, reqUser: req.user, id: req.params.id });
      res.send({ message: "Deleted", deleted });
    } catch (err) {
      res.status(400).send(err.message);
    }
  }
);

module.exports = router;
