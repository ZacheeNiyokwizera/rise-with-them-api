[ ] 1. Prepare the project
Create the separate Node.js project, initialise npm, install Express and configure Git.
[ ] 2. Set up Firebase
Create or select the Firebase project, enable Firestore, establish the volunteers collection design and configure private server credentials.
[ ] 3. Build the API
Create the Express server and POST /api/volunteers endpoint with request validation, appropriate CORS and rate limiting.
[ ] 4. Connect Firebase
Use the Firebase Admin SDK from Node.js to save volunteer records and enforce unique email registration atomically.
[ ] 5. Configure Resend
Verify the sending domain, configure the API key privately and create the volunteer welcome and administrator notification templates.
[ ] 6. Handle failures
Save the registration first, track each email result separately and avoid reporting a failed registration when the data was actually saved.
[ ] 7. Test the API
Test valid submissions, invalid email addresses, duplicate emails, repeated clicks, email failures and unexpected server errors.
[ ] 8. Connect the frontend
Replace the old volunteer-specific Firebase and EmailJS submission code with a request to the new API, preserving the current design and form feedback.
[ ] 9. Deploy the API
Choose a suitable host, configure environment variables, deploy and verify the public HTTPS API URL.
[ ] 10. End-to-end verification
Submit a real test registration, verify Firestore, confirm both emails, check logs and verify the production frontend.

    PART 2 :
