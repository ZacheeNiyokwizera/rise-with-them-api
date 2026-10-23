require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { db } = require("./firebase");
const volunteerRoutes = require("./routes/volunteers");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5500",
  }),
);

app.use(express.json());
app.use("/api/volunteers", volunteerRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "RiseWithThem Volunteer API is running",
  });
});

// Firebase test
app.get("/api/firebase-test", async (req, res) => {
  try {
    await db.collection("connection_tests").add({
      message: "Firebase connected successfully",
      createdAt: new Date(),
    });

    res.json({
      success: true,
      message: "Firebase connection successful",
    });
  } catch (error) {
    console.error("Firebase connection error:", error);

    res.status(500).json({
      success: false,
      message: "Firebase connection failed",
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Volunteer API running on port ${PORT}`);
});
