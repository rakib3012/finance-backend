const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

if (!process.env.JWT_SECRET) {
  console.warn(
    "Warning: JWT_SECRET is not set. Authentication will fail until you add JWT_SECRET to backend/.env"
  );
}

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Configure mongoose and start server after DB connects
mongoose.set("strictQuery", false);

const startServer = async () => {
  // try {
  //   const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/finance-app";
  //   await mongoose.connect(uri, {
  //     useNewUrlParser: true,
  //     useUnifiedTopology: true,
  //   });
  //   console.log("MongoDB connected");

  //   // Routes
  //   app.use("/api/auth", require("./routes/authRoutes"));
  //   app.use("/api/expenses", require("./routes/expenseRoutes"));
  //   app.use("/api/income", require("./routes/incomeRoutes"));

  //   // Error Handling Middleware
  //   app.use((err, req, res, next) => {
  //     console.error(err.stack);
  //     res.status(500).json({ error: "Something went wrong!" });
  //   });

  //   // Server
  //   const PORT = process.env.PORT || 5000;
  //   app.listen(PORT, () => {
  //     console.log(`Server running on port ${PORT}`);
  //   });
  // } catch (err) {
  //   console.error("DB Connection Error:", err);
  //   process.exit(1);
  // }
  
  //for localhost testing only
  try {
    const uri =
      process.env.MONGODB_URI || "mongodb://localhost:27017/finance-app";
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("MongoDB connected");

    // Routes
    app.use("/api/auth", require("./routes/authRoutes"));
    app.use("/api/expenses", require("./routes/expenseRoutes"));
    app.use("/api/income", require("./routes/incomeRoutes"));

    // Error Handling Middleware
    app.use((err, req, res, next) => {
      console.error(err.stack);
      res.status(500).json({ error: "Something went wrong!" });
    });

    // Server
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("DB Connection Error:", err);
    process.exit(1);
  }
};

startServer();
