const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

// Escape user-submitted values before inserting them into HTML
function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ==========================================
// VOLUNTEER EMAILS
// ==========================================

// Send confirmation email to volunteer
async function sendVolunteerConfirmation(volunteer) {
  const firstName = escapeHtml(volunteer.firstName);

  const result = await resend.emails.send({
    from: process.env.FROM_EMAIL,
    to: [volunteer.email],
    subject: "Volunteer Registration Received",
    html: `
      <h2>Hello ${firstName},</h2>

      <p>Thank you for registering as a volunteer with RiseWithThem.</p>
      <p>We have successfully received your application.</p>
      <p>Our team will contact you soon.</p>

      <p>Warm regards,<br>RiseWithThem Team</p>
    `,
  });

  if (result.error) {
    throw new Error(result.error.message);
  }

  console.log("Volunteer confirmation sent:", volunteer.email);
  return result.data;
}

// Notify admin about new volunteer
async function notifyAdmin(volunteer) {
  const result = await resend.emails.send({
    from: process.env.FROM_EMAIL,
    to: [process.env.ADMIN_EMAIL],
    subject: "New Volunteer Registration - RiseWithThem",
    html: `
      <h2>New Volunteer Registration</h2>

      <p><strong>First Name:</strong> ${escapeHtml(volunteer.firstName)}</p>
      <p><strong>Last Name:</strong> ${escapeHtml(volunteer.lastName)}</p>
      <p><strong>Email:</strong> ${escapeHtml(volunteer.email)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(volunteer.phone || "Not provided")}</p>
      <p><strong>Address:</strong> ${escapeHtml(volunteer.address || "Not provided")}</p>
      <p><strong>Region:</strong> ${escapeHtml(volunteer.region || "Not provided")}</p>
    `,
  });

  if (result.error) {
    throw new Error(result.error.message);
  }

  console.log("Volunteer admin notification sent");
  return result.data;
}

// ==========================================
// PARTNERSHIP EMAILS
// ==========================================

// Send confirmation email to partnership applicant
async function sendPartnershipConfirmation(partnership) {
  const contactPerson = escapeHtml(partnership.contactPerson);

  const result = await resend.emails.send({
    from: process.env.FROM_EMAIL,
    to: [partnership.email],
    subject: "Partnership Inquiry Received - RiseWithThem",
    html: `
      <h2>Hello ${contactPerson},</h2>

      <p>Thank you for your interest in partnering with RiseWithThem.</p>

      <p>We have successfully received your partnership inquiry.</p>

      <p>Our team will review your proposal and get back to you soon.</p>

      <p>We appreciate your interest in working with us.</p>

      <p>Warm regards,<br>RiseWithThem Team</p>
    `,
  });

  if (result.error) {
    throw new Error(result.error.message);
  }

  console.log("Partnership confirmation sent:", partnership.email);
  return result.data;
}

// Notify admin about new partnership inquiry
async function notifyPartnershipAdmin(partnership) {
  const result = await resend.emails.send({
    from: process.env.FROM_EMAIL,
    to: [process.env.ADMIN_EMAIL],
    subject: "New Partnership Inquiry - RiseWithThem",
    html: `
      <h2>New Partnership Inquiry</h2>

      <p>A new partnership inquiry has been submitted.</p>

      <h3>Contact Details</h3>

      <p><strong>Organisation / Individual:</strong> ${escapeHtml(partnership.organisationName)}</p>
      <p><strong>Contact Person:</strong> ${escapeHtml(partnership.contactPerson)}</p>
      <p><strong>Email:</strong> ${escapeHtml(partnership.email)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(partnership.phone || "Not provided")}</p>

      <h3>Partnership Details</h3>

      <p><strong>Partnership Type:</strong> ${escapeHtml(partnership.partnershipType || "Not specified")}</p>
      <p><strong>Message:</strong></p>
      <p>${escapeHtml(partnership.message || "No message provided").replace(/\n/g, "<br>")}</p>

      <hr>

      <p>This inquiry has been saved in the RiseWithThem database.</p>
    `,
  });

  if (result.error) {
    throw new Error(result.error.message);
  }

  console.log("Partnership admin notification sent");
  return result.data;
}

// Export all email functions
module.exports = {
  sendVolunteerConfirmation,
  notifyAdmin,
  sendPartnershipConfirmation,
  notifyPartnershipAdmin,
};
