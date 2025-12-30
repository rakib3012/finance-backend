const Expense = require("../models/Expense");
const Income = require("../models/Income");
const Joi = require("joi");

// Validation schemas
const expenseSchema = Joi.object({
  amount: Joi.number().positive().required(),
  category: Joi.string()
    .valid(
      "Food",
      "Transport",
      "Entertainment",
      "Shopping",
      "Bills",
      "Health",
      "Education",
      "Other"
    )
    .required(),
  note: Joi.string().max(500),
  date: Joi.date(),
});

const incomeSchema = Joi.object({
  amount: Joi.number().positive().required(),
});

// Add Expense
exports.addExpense = async (req, res) => {
  try {
    const { error, value } = expenseSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const expense = new Expense({
      userId: req.user.id,
      ...value,
    });

    await expense.save();
    res
      .status(201)
      .json({ message: "Expense added successfully", data: expense });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get All Expenses
exports.getAllExpenses = async (req, res) => {
  try {
    const { category, startDate, endDate, limit = 50, page = 1 } = req.query;
    let query = { userId: req.user.id };

    if (category) {
      query.category = category;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const skip = (page - 1) * limit;
    const expenses = await Expense.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Expense.countDocuments(query);

    res.json({
      data: expenses,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get Expense by ID
exports.getExpenseById = async (req, res) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!expense) {
      return res.status(404).json({ error: "Expense not found" });
    }

    res.json({ data: expense });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update Expense
exports.updateExpense = async (req, res) => {
  try {
    const { error, value } = expenseSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      value,
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({ error: "Expense not found" });
    }

    res.json({ message: "Expense updated successfully", data: expense });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete Expense
exports.deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!expense) {
      return res.status(404).json({ error: "Expense not found" });
    }

    res.json({ message: "Expense deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get Expense Summary
exports.getExpenseSummary = async (req, res) => {
  try {
    const { month = new Date() } = req.query;
    const startDate = new Date(month);
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);

    const mongoose = require("mongoose");
    const userId = new mongoose.Types.ObjectId(req.user.id);

    console.log(
      "getExpenseSummary - userId:",
      userId,
      "startDate:",
      startDate,
      "endDate:",
      endDate
    );

    const totalExpense = await Expense.aggregate([
      {
        $match: {
          userId: userId,
          date: { $gte: startDate, $lt: endDate },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]);

    const byCategory = await Expense.aggregate([
      {
        $match: {
          userId: userId,
          date: { $gte: startDate, $lt: endDate },
        },
      },
      {
        $group: {
          _id: "$category",
          amount: { $sum: "$amount" },
        },
      },
      { $sort: { amount: -1 } },
    ]);

    const todayExpense = await Expense.aggregate([
      {
        $match: {
          userId: userId,
          date: {
            $gte: new Date(new Date().setHours(0, 0, 0, 0)),
            $lt: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]);

    res.json({
      data: {
        monthTotal: totalExpense[0]?.total || 0,
        todayTotal: todayExpense[0]?.total || 0,
        byCategory,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
