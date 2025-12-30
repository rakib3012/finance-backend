const mongoose = require("mongoose");

const incomeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: [true, "Please provide an amount"],
      min: [0.01, "Amount must be greater than 0"],
    },
    month: {
      type: Date,
      required: true,
      default: () =>
        new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    },
  },
  { timestamps: true }
);

// Index for faster queries with unique constraint
incomeSchema.index({ userId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model("Income", incomeSchema);
