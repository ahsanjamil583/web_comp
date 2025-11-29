// require express-mongo-sanitize and xss-clean (install them)
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");

module.exports = {
  mongoSanitizeMiddleware: mongoSanitize(),
  xssMiddleware: xss()
};
