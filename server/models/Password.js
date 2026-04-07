const mongoose = require("mongoose");

const passwordSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  siteName: { type: String, required: true },
  url: { type: String },
  username: { type: String },
  email: { type: String }, // Additional field for email
  password: { type: String, required: true }, // Encrypted
  notes: { type: String },
  category: {
    type: String,
    default: "Personal",
    enum: [
      "Personal",
      "Banking",
      "Work",
      "Social",
      "Shopping",
      "Entertainment",
      "Other",
    ],
  },
  tags: [{ type: String }], // For better organization
  isFavorite: { type: Boolean, default: false },
  strength: { type: Number, min: 0, max: 5 }, // Password strength score
  isCompromised: { type: Boolean, default: false }, // Breach status
  lastBreachCheck: { type: Date },
  lastUpdated: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
});

passwordSchema.pre("save", function (next) {
  this.lastUpdated = Date.now();
  next();
});

// Index for better search performance
passwordSchema.index({
  user: 1,
  siteName: "text",
  username: "text",
  notes: "text",
});

module.exports = mongoose.model("Password", passwordSchema);
