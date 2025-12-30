const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  addExpense,
  getAllExpenses,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getExpenseSummary,
} = require("../controllers/expenseController");

router.post("/", protect, addExpense);
router.get("/summary", protect, getExpenseSummary);
router.get("/", protect, getAllExpenses);
router.get("/:id", protect, getExpenseById);
router.put("/:id", protect, updateExpense);
router.delete("/:id", protect, deleteExpense);

module.exports = router;
