const express = require("express");
const router = express.Router();
const {
  sendVolunteerConfirmation,
  notifyAdmin,
} = require("../services/emailServices");

const { db } = require("../firebase");

// GET all volunteers
router.get("/", async (req, res) => {
  try {
    const snapshot = await db.collection("volunteers").get();

    const volunteers = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.status(200).json({
      success: true,
      count: volunteers.length,
      volunteers,
    });
  } catch (error) {
    console.error("Error fetching volunteers:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch volunteers",
    });
  }
});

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

        // Send emails
    await sendVolunteerConfirmation({
      firstName,
      lastName,
      email,
    });

    await notifyAdmin({
      firstName,
      lastName,
      email,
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

// GET one volunteer by Firestore document ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const volunteerDoc = await db.collection("volunteers").doc(id).get();

    if (!volunteerDoc.exists) {
      return res.status(404).json({
        success: false,
        message: "Volunteer not found",
      });
    }

    res.status(200).json({
      success: true,
      volunteer: {
        id: volunteerDoc.id,
        ...volunteerDoc.data(),
      },
    });
  } catch (error) {
    console.error("Error fetching volunteer:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch volunteer",
    });
  }
});
