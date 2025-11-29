const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
  const authHeader = req.header("Authorization");
  if (!authHeader) return res.status(401).send("Access denied. No token provided.");

  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;
  try {
    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    req.user = decoded; // contains _id, name, email, role
    next();
  } catch (ex) {
    res.status(400).send("Invalid token.");
  }
}





