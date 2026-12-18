import Submission from "../models/Submission.js";
import emailService from "../services/email/email.service.js";

const submissionService = {
  async createSubmission(websiteId, formId, submissionData) {
    const submission = new Submission({
      websiteId,
      formId,
      submissionData,
      deliveryStatus: "pending",
    });

    await submission.save();

    try {
      await emailService.sendEmail({
        transport: "smtp", // Can be "smtp", "sendgrid", or "ses"
        message: {
          from: `Contact Form <${process.env.SMTP_FROM}>`,
          to: submission.submissionData.recipient_email,
          subject: `${formId} - New Inquiry`,
          html: `
            <!DOCTYPE html>
            <html>
              <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <style>
                  body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-inline-size: 600px; margin: 0 auto; }
                  h1 { color: #333; }
                  p { margin: 10px 0; }
                  .submission-details { margin-block-start: 20px; }
                  .submission-details dl { display: flex; }
                  .submission-details dt { inline-size: 150px; margin-inline-end: 10px; }
                  .submission-details dd { flex: 1; }
                </style>
              </head>
              <body>
                <h1>New Submission from ${formId}</h1>
                <div class="submission-details">
                  ${Object.keys(submissionData)
                    .map(
                      (key) => `
                    <dl>
                      <dt>${key.charAt(0).toUpperCase() + key.slice(1)}:</dt>
                      <dd>${submissionData[key]}</dd>
                    </dl>
                  `,
                    )
                    .join("")}
                </div>
              </body>
            </html>
          `,
        },
      });
      submission.deliveryStatus = "sent";
      submission.sentAt = new Date();
    } catch (error) {
      submission.deliveryStatus = "failed";
      submission.failedAt = new Date();
      submission.error = error.message;
      submission.errorMessage = error.stack;
    }

    await submission.save();
    return submission;
  },
};

export default submissionService;
