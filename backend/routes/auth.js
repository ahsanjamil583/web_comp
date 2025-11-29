const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { User, validateRegister, validateLogin } = require("../models/user");
const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { error } = validateRegister(req.body);
    if (error) return res.status(400).send(error.details[0].message);

    let user = await User.findOne({ email: req.body.email });
    if (user) return res.status(400).send("Email already registered.");

    const hashed = await bcrypt.hash(req.body.password, 10);
    user = new User({ name: req.body.name, email: req.body.email, password: hashed, role: req.body.role });
    await user.save();

    const token = jwt.sign({ _id: user._id, email: user.email, role: user.role }, process.env.SECRET_KEY);
    res.send({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

router.post("/login", async (req, res) => {
  try {
    const { error } = validateLogin(req.body);
    if (error) return res.status(400).send(error.details[0].message);

    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(400).send("Invalid email or password.");

    const valid = await bcrypt.compare(req.body.password, user.password);
    if (!valid) return res.status(400).send("Invalid email or password.");

    const token = jwt.sign({ _id: user._id, email: user.email, role: user.role }, process.env.SECRET_KEY, { expiresIn: "8h" });
    res.send({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

module.exports = router;
