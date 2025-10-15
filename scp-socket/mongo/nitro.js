const mongoose = require("mongoose");
module.exports = mongoose.model("nitro", new mongoose.Schema({
    discord: { type: String },
    value: { type: Boolean, default: false },
}));
