require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const rateLimiter = require("./middleware/rateLimiter");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(helmet());
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());
app.use(rateLimiter);
app.use(cors())

// Safe sanitize middleware (replace express-mongo-sanitize)
app.use((req, res, next) => {
  const clean = (obj) => {
    if (!obj) return;
    for (let key in obj) {
      if (key.includes("$") || key.includes(".")) {
        delete obj[key];
      }
      if (typeof obj[key] === "object") clean(obj[key]);
    }
  };
  clean(req.body);
  clean(req.query);
  clean(req.params);
  next();
});

// routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/products", require("./routes/Products"));
app.use("/api/cart", require("./routes/cart"));
app.use("/api/orders", require("./routes/Orders"));

// global error handler
app.use(errorHandler);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("Mongo error:", err));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Listening on port ${port}...`));
