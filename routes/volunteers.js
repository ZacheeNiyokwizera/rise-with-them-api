const express = require("express");
const router = express.Router();

const { db } = require("../firebase");

// Register a volunteer
router.post("/", async (req, res) => {
  try {
    const { firstName, lastName, email } = req.body;

    // Save volunteer to Firestore
    const volunteerRef = await db.collection("volunteers").add({
      firstName,
      lastName,
      email,
      createdAt: new Date(),
    });

    res.status(201).json({
      success: true,
      message: "Volunteer registered successfully",
      volunteerId: volunteerRef.id,
    });
  } catch (error) {
    console.error("Volunteer registration error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to register volunteer",
    });
  }
});

module.exports = router;
