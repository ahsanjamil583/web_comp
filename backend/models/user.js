const mongoose = require("mongoose");
const Joi = require("joi");

const userSchema = new mongoose.Schema({
  name: { type: String },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["user","admin"], default: "user" },
}, { timestamps: true });

const User = mongoose.model("User", userSchema);

function validateRegister(data) {
  const schema = Joi.object({
    name: Joi.string().allow(""),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid("user", "admin").default("user"),
  });
  return schema.validate(data);
}

function validateLogin(data) {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  });
  return schema.validate(data);
}

module.exports = { User, validateRegister, validateLogin };
