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
    const { firstName, lastName, email, phone, address, region } = req.body;

    // Validate required fields
    if (!firstName?.trim() || !lastName?.trim() || !email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "First name, last name and email are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    // Prevent duplicate registrations
    const existingVolunteer = await db
      .collection("volunteers")
      .where("email", "==", normalizedEmail)
      .limit(1)
      .get();

    if (!existingVolunteer.empty) {
      return res.status(409).json({
        success: false,
        message: "This email address is already registered.",
      });
    }

    // Prepare volunteer details
    const volunteer = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      phone: phone?.trim() || "",
      address: address?.trim() || "",
      region: region?.trim() || "",
      createdAt: new Date(),
    };

    // Save volunteer to Firestore
    const volunteerRef = await db.collection("volunteers").add(volunteer);

    // Send emails separately so one failure doesn't block the other
    const emailResults = {
      welcomeEmailSent: false,
      adminNotificationSent: false,
    };

    try {
      await sendVolunteerConfirmation(volunteer);
      emailResults.welcomeEmailSent = true;
    } catch (error) {
      console.error("Welcome email could not be sent:", error.message);
    }

    try {
      await notifyAdmin(volunteer);
      emailResults.adminNotificationSent = true;
    } catch (error) {
      console.error("Admin notification could not be sent:", error.message);
    }

    // Registration remains successful if an email fails
    return res.status(201).json({
      success: true,
      message: "Volunteer registered successfully.",
      volunteerId: volunteerRef.id,
      emails: emailResults,
    });
  } catch (error) {
    console.error("Volunteer registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to register volunteer.",
    });
  }
});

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

    return res.status(200).json({
      success: true,
      volunteer: {
        id: volunteerDoc.id,
        ...volunteerDoc.data(),
      },
    });
  } catch (error) {
    console.error("Error fetching volunteer:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch volunteer",
    });
  }
});

// DELETE a volunteer by Firestore document ID
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Find the volunteer
    const volunteerRef = db.collection("volunteers").doc(id);
    const volunteerDoc = await volunteerRef.get();

    // Check if the volunteer exists
    if (!volunteerDoc.exists) {
      return res.status(404).json({
        success: false,
        message: "Volunteer not found",
      });
    }

    // Delete the volunteer
    await volunteerRef.delete();

    return res.status(200).json({
      success: true,
      message: "Volunteer deleted successfully",
      volunteerId: id,
    });

  } catch (error) {
    console.error("Error deleting volunteer:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete volunteer",
    });
  }
});



module.exports = router;
