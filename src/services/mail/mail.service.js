import nodemailer from "nodemailer";
import pino from "pino";
import Submission from "../models/Submission.js";
import Website from "../../models/Website.js";


const logger = pino({
  level: "info",
  prettyPrint: process.env.NODE_ENV !== "production",
  timestamp: pino.stdTimeFunctions.isoTime,
});

class MailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.mailgun.org",
      port: process.env.SMTP_PORT || 587,
      secure: process.env.SMTP_SECURE === "true" || false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    this.sendgridApiKey = process.env.SENDGRID_API_KEY;
    this.awsSesAccessKeyId = process.env.AWS_ACCESS_KEY_ID;
    this.awsSesSecretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
    this.awsRegion = process.env.AWS_REGION || "us-east-1";

    this.deliveryQueue = [];
    this.processing = false;
  }

  async sendEmail(website, formId, submissionData) {
    const websiteDomain = await Website.findById(website._id)
      .select("domain")
      .exec();
    const recipientEmail =
      submissionData["recipient_email"] || submissionData.email;
    const senderName = website.name;

    if (!recipientEmail) {
      logger.error("No recipient email address provided.");
      throw new Error("No recipient email address provided.");
    }

    const subject = this.getSubject(formId, submissionData);
    const body = await this.getTemplateHtml(formId, submissionData);

    const mailOptions = {
      from: `Contact Form <${process.env.SMTP_FROM || websiteDomain}>`,
      to: recipientEmail,
      subject: subject,
      html: body,
      headers: {
        "X-Generated-By": process.env.WEBSITE_NAME || "Form System",
        "Reply-To": senderName,
      },
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      logger.info(`Email sent to ${recipientEmail}: ${info.messageId}`);

      await Submission.findByIdAndUpdate(submissionData.submissionId, {
        deliveryStatus: "sent",
        sentAt: new Date(),
        messageId: info.messageId,
      });

      return { success: true, messageId: info.messageId };
    } catch (error) {
      logger.error(
        `Failed to send email to ${recipientEmail}: ${error.message}`,
      );
      await this.updateDeliveryStatus(
        submissionData.submissionId,
        "failed",
        error,
      );

      if (this.deliveryQueue.length < 3) {
        this.deliveryQueue.push({
          submissionId: submissionData.submissionId,
          error,
        });
        await this.retryQueuedMessages();
      }

      throw error;
    }
  }

  async getSubject(formId, submissionData) {
    const formName = await Submission.findOne({ _id: formId })
      .select("name")
      .exec();
    return `${formName} - New Inquiry`;
  }

  async getTemplateHtml(formId, submissionData) {
    return `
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
    `;
  }

  async updateDeliveryStatus(submissionId, status, error) {
    await Submission.findByIdAndUpdate(submissionId, {
      deliveryStatus: status,
      error: error.message,
      errorMessage: error.stack,
    });
  }

  async retryQueuedMessages() {
    if (this.processing) return;
    this.processing = true;

    try {
      while (this.deliveryQueue.length > 0) {
        const { submissionId, error } = this.deliveryQueue.shift();
        const submission = await Submission.findById(submissionId);
        await this.sendEmail(
          submission.website,
          submission.formId,
          submission.submissionData,
        );
      }
    } catch (error) {
      logger.error("Failed to retry queued messages:", error);
    } finally {
      this.processing = false;
    }
  }
}

export default new MailService();

