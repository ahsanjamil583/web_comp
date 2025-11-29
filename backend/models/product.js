const mongoose = require("mongoose");
const Joi = require("joi");

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: "" },
  price: { type: Number, required: true },
//   category: { type: String, default: "hi" },
  stock: { type: Number, default: 0 },
  image: { type: String, default: "" },
});

const Product = mongoose.model("Product", productSchema);

function validateProduct(data) {
  const schema = Joi.object({
    title: Joi.string(),
    description: Joi.string(),
    price: Joi.number(),
    stock: Joi.number(),
    image: Joi.string(),
    // category: Joi.string(),  
  });
  return schema.validate(data);
}

module.exports = { Product, validateProduct };
