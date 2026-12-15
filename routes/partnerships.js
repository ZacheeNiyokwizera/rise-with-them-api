const express = require("express");
const router = express.Router();
const {
  sendPartnershipConfirmation,
  notifyPartnershipAdmin,
} = require("../services/emailServices");

const { db } = require("../firebase");

// GET - Return all partnership enquiries
router.get("/", async (req, res) => {
  try {
    const snapshot = await db
      .collection("partnerships")
      .orderBy("createdAt", "desc")
      .get();

    const partnerships = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return res.status(200).json({
      success: true,
      count: partnerships.length,
      partnerships,
    });
  } catch (error) {
    console.error("Get partnerships error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve partnership enquiries.",
    });
  }
});

// GET - Return a single partnership enquiry by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const partnershipDoc = await db.collection("partnerships").doc(id).get();

    if (!partnershipDoc.exists) {
      return res.status(404).json({
        success: false,
        message: "Partnership enquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      partnership: {
        id: partnershipDoc.id,
        ...partnershipDoc.data(),
      },
    });
  } catch (error) {
    console.error("Get single partnership error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve partnership enquiry.",
    });
  }
});

// DELETE - Remove a partnership enquiry
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const partnershipRef = db.collection("partnerships").doc(id);

    const partnershipDoc = await partnershipRef.get();

    if (!partnershipDoc.exists) {
      return res.status(404).json({
        success: false,
        message: "Partnership enquiry not found.",
      });
    }

    await partnershipRef.delete();

    return res.status(200).json({
      success: true,
      message: "Partnership enquiry deleted successfully.",
      partnershipId: id,
    });
  } catch (error) {
    console.error("Delete partnership error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete partnership enquiry.",
    });
  }
});

// POST - Register a new partnership inquiry
router.post("/", async (req, res) => {
  try {
    const {
      organisationName,
      contactPerson,
      email,
      phone,
      partnershipType,
      message,
    } = req.body;

    // Validate required fields
    if (!organisationName?.trim() || !contactPerson?.trim() || !email?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Organisation name, contact person and email are required.",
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

    // Prepare partnership inquiry
    const partnership = {
      organisationName: organisationName.trim(),
      contactPerson: contactPerson.trim(),
      email: normalizedEmail,
      phone: phone?.trim() || "",
      partnershipType: partnershipType?.trim() || "",
      message: message?.trim() || "",
      createdAt: new Date(),
      status: "new",
    };

    // Save inquiry to Firestore
    const partnershipRef = await db.collection("partnerships").add(partnership);

    // Send confirmation email
    const emailResults = {
      confirmationEmailSent: false,
      adminNotificationSent: false,
    };

    try {
      await sendPartnershipConfirmation(partnership);
      emailResults.confirmationEmailSent = true;
    } catch (error) {
      console.error("Partnership confirmation failed:", error.message);
    }

    try {
      await notifyPartnershipAdmin(partnership);
      emailResults.adminNotificationSent = true;
    } catch (error) {
      console.error("Partnership admin notification failed:", error.message);
    }

    return res.status(201).json({
      success: true,
      message: "Partnership inquiry submitted successfully.",
      partnershipId: partnershipRef.id,
    });
  } catch (error) {
    console.error("Partnership registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit partnership inquiry.",
    });
  }
});

module.exports = router;
