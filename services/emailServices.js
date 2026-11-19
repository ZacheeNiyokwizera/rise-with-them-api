const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendVolunteerConfirmation(volunteer) {
  try {
    const result = await resend.emails.send({
      from: 'Rise With Them <onboarding@resend.dev>',
      to: volunteer.email,
      subject: 'Volunteer Registration Received',
      html: `
        <h2>Hey ${volunteer.firstName}</h2>

        <p>Thank you for registering as a volunteer.</p>

        <p>We have successfully received your application.</p>

        <p>We will contact you soon.</p>
      `
    });
    console.log(volunteer.email)
    return result;
  } catch (error) {
    console.error(error);
  }
}

async function notifyAdmin(volunteer) {
  try {
    const result = await resend.emails.send({
      from: 'Rise With Them <onboarding@resend.dev>',
      to: process.env.ADMIN_EMAIL,
      subject: 'Hey, You have a new Volunteer Registration',
      html: `
        <h2>New Volunteer Registered</h2>

        <p>Name: ${volunteer.firstName} ${volunteer.lastName}</p>
        <p>Email: ${volunteer.email}</p>
        <p>Phone: ${volunteer.phone}</p>
      `
    });
    console.log(process.env.ADMIN_EMAIL)
    return result;
  } catch (error) {
    console.error(error);
  }
}

module.exports = {
  sendVolunteerConfirmation,
  notifyAdmin
};