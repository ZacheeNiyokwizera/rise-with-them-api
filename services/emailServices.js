const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendVolunteerConfirmation(volunteer) {
  try {
    const result = await resend.emails.send({
      from: process.env.FROM_EMAIL,
      to: [volunteer.email],
      subject: "Volunteer Registration Received",
      html: `
        <h2>Hey ${volunteer.firstName}</h2>

        <p>Thank you for registering as a volunteer.</p>
        <p>We have successfully received your application.</p>
        <p>We will contact you soon.</p>
        <p>Warm regards,<br>RiseWithThem Team</p>
      `,
    });

    if (result.error) {
      throw new Error(result.error.message);
    }

    console.log("Welcome email sent:", volunteer.email);
    return result.data;
  } catch (error) {
    console.error("Welcome email failed:", error.message);
    throw error;
  }
}

async function notifyAdmin(volunteer) {
  try {
    const result = await resend.emails.send({
      from: process.env.FROM_EMAIL,
      to: [process.env.ADMIN_EMAIL],
      subject: "New Volunteer Registration",
      html: `
        <h2>New Volunteer Registered</h2>

        <p>Name: ${volunteer.firstName} ${volunteer.lastName}</p>
        <p>Email: ${volunteer.email}</p>
        <p>Phone: ${volunteer.phone || "Not provided"}</p>
      `,
    });

    if (result.error) {
      throw new Error(result.error.message);
    }

    console.log("Admin notification sent:", process.env.ADMIN_EMAIL);
    return result.data;
  } catch (error) {
    console.error("Admin notification failed:", error.message);
    throw error;
  }
}

module.exports = {
  sendVolunteerConfirmation,
  notifyAdmin,
};
