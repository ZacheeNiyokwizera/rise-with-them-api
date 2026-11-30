const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

// Safely display user-submitted values inside HTML emails
function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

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

      <p>Our team will review your details and contact you soon.</p>

      <p>Warm regards,<br>RiseWithThem Team</p>
    `,
  });

  if (result.error) {
    throw new Error(result.error.message);
  }

  console.log("Welcome email sent:", volunteer.email);

  return result.data;
}

// Notify administrator about new registration
async function notifyAdmin(volunteer) {
  const firstName = escapeHtml(volunteer.firstName);
  const lastName = escapeHtml(volunteer.lastName);
  const email = escapeHtml(volunteer.email);
  const phone = escapeHtml(volunteer.phone || "Not provided");
  const address = escapeHtml(volunteer.address || "Not provided");
  const region = escapeHtml(volunteer.region || "Not provided");

  const result = await resend.emails.send({
    from: process.env.FROM_EMAIL,
    to: [process.env.ADMIN_EMAIL],
    subject: "New Volunteer Registration - RiseWithThem",
    html: `
      <h2>New Volunteer Registration</h2>

      <p>A new volunteer has submitted an application.</p>

      <h3>Volunteer Details</h3>

      <p><strong>First Name:</strong> ${firstName}</p>
      <p><strong>Last Name:</strong> ${lastName}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Phone Number:</strong> ${phone}</p>
      <p><strong>Address:</strong> ${address}</p>
      <p><strong>Region:</strong> ${region}</p>

      <hr>

      <p>This registration has been saved in the RiseWithThem database.</p>
    `,
  });

  if (result.error) {
    throw new Error(result.error.message);
  }

  console.log("Admin notification sent:", process.env.ADMIN_EMAIL);

  return result.data;
}

module.exports = {
  sendVolunteerConfirmation,
  notifyAdmin,
};
