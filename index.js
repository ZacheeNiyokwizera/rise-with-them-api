require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5500",
  }),
);
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "RiseWithThem Volunteer API is running",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Volunteer API running on port ${PORT}`);
});
