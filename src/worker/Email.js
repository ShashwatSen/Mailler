import { sendThroughGateway } from "../services/mail/gateway.client.js";

const result = await sendThroughGateway({
  submissionId: submission._id.toString(),
  to: form.recipientEmail,
  replyTo: submission.submissionData.email,
  subject: `New ${form.theme} submission`,
  text: `
New submission received.

Website: ${form.websiteId}
Name: ${submission.submissionData.name || "Not provided"}
Email: ${submission.submissionData.email || "Not provided"}

Message:
${submission.submissionData.enquiry || "Not provided"}
    `,
});
