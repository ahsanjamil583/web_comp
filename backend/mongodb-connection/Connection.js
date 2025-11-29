const mongoose = require("mongoose");
mongoose.connect('mongodb://localhost/web-compe')
    .then(() => console.log(`Connected to MongoDB...`))
    .catch(err => console.log(`Could not connected to mongodb...`))