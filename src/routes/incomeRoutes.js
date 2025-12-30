const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  setMonthlyIncome,
  getMonthlyIncome,
  getAllIncome,
  deleteIncome,
} = require("../controllers/incomeController");

router.post("/", protect, setMonthlyIncome);
router.get("/", protect, getMonthlyIncome);
router.get("/all", protect, getAllIncome);
router.delete("/:id", protect, deleteIncome);

module.exports = router;
