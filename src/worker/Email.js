import { sendThroughGateway } from "../services/mail/gateway.client.js";
import Form from "../models/Form.js";
import Submission from "../models/Submission.js";

export const result = await sendThroughGateway({
  submissionId: Submission._id.toString(),
  to: Form.recipientEmail,
  replyTo: Submission.submissionData.email,
  subject: `New ${Form.theme} Submission`,
  text: `New Submission received.
  Website: ${Form.websiteId}
  Name: ${Submission.submissionData.name || "Not provided"}
  Email: ${Submission.submissionData.email || "Not provided"}
  Message: ${Submission.submissionData.enquiry || "Not provided"}`,
});
