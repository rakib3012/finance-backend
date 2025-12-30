const Income = require("../models/Income");
const Joi = require("joi");

const incomeSchema = Joi.object({
  amount: Joi.number().positive().required(),
});

// Set Monthly Income
exports.setMonthlyIncome = async (req, res) => {
  try {
    const { error, value } = incomeSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const month = new Date();
    month.setDate(1);
    month.setHours(0, 0, 0, 0);

    console.log(
      "Setting income for user:",
      req.user.id,
      "amount:",
      value.amount,
      "month:",
      month
    );

    let income = await Income.findOne({
      userId: req.user.id,
      month: {
        $gte: month,
        $lt: new Date(month.getFullYear(), month.getMonth() + 1, 1),
      },
    });

    if (income) {
      income.amount = value.amount;
      await income.save();
      console.log("Updated existing income:", income);
    } else {
      income = new Income({
        userId: req.user.id,
        amount: value.amount,
        month,
      });
      await income.save();
      console.log("Created new income:", income);
    }

    res.json({ message: "Income set successfully", data: income });
  } catch (error) {
    console.error("Error setting income:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get Monthly Income
exports.getMonthlyIncome = async (req, res) => {
  try {
    const { month = new Date() } = req.query;
    const date = new Date(month);
    date.setDate(1);
    date.setHours(0, 0, 0, 0);

    console.log("Getting income for user:", req.user.id, "month:", date);

    const income = await Income.findOne({
      userId: req.user.id,
      month: {
        $gte: date,
        $lt: new Date(date.getFullYear(), date.getMonth() + 1, 1),
      },
    });

    console.log("Found income:", income);
    res.json({ data: income || { amount: 0 } });
  } catch (error) {
    console.error("Error getting income:", error);
    res.status(500).json({ error: error.message });
  }
};

// Get All Income Records
exports.getAllIncome = async (req, res) => {
  try {
    const income = await Income.find({ userId: req.user.id }).sort({
      month: -1,
    });
    res.json({ data: income });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete Income
exports.deleteIncome = async (req, res) => {
  try {
    const income = await Income.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!income) {
      return res.status(404).json({ error: "Income not found" });
    }

    res.json({ message: "Income deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
