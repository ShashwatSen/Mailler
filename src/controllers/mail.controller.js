
import crypto from "node:crypto";

import Form from "../models/Form.js";
import Submission from "../models/Submission.js";

import { validateSubmission } from "../services/validation.service.js";

const generateSubmissionId = () =>
  `sub_${crypto.randomBytes(12).toString("hex")}`;

class MailController {

  // GET /v1/public/forms/:formId
  static async getPublicForm(req, res, next) {
    try {
      const form = await Form.findOne({
        _id: req.params.formId,
        websiteId: req.website._id,
        status: "active"
      }).lean();

      if (!form) {
        return res.status(404).json({
          success: false,
          message: "Form not found or inactive."
        });
      }

      // Never expose recipientEmail or internal configuration.
      const publicForm = {
        id: form._id,
        name: form.name,
        theme: form.theme,
        fields: form.fields.map((field) => ({
          name: field.name,
          label: field.label,
          type: field.type,
          required: field.required ?? false,
          ...(field.type === "select"
            ? { options: field.options }
            : {})
        }))
      };

      return res.status(200).json({
        success: true,
        form: publicForm
      });

    } catch (error) {
      next(error);
    }
  }

  // POST /v1/mail/submit
  static async submitForm(req, res, next) {
    try {
      const { formId, data } = req.body;

      if (typeof formId !== "string" || !formId.trim()) {
        return res.status(400).json({
          success: false,
          message: "formId is required."
        });
      }

      const form = await Form.findOne({
        _id: formId.trim(),
        websiteId: req.website._id,
        status: "active"
      }).lean();

      if (!form) {
        return res.status(404).json({
          success: false,
          message: "Form not found or inactive."
        });
      }

      const validation = validateSubmission(form.fields, data);

      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          message: "Invalid form submission.",
          errors: validation.errors
        });
      }

      const submission = await Submission.create({
        _id: generateSubmissionId(),
        websiteId: req.website._id,
        formId: form._id,
        submissionData: validation.data,
        deliveryStatus: "pending"
      });

      return res.status(201).json({
        success: true,
        message: "Form submitted successfully.",
        submission: {
          id: submission._id,
          formId: submission.formId,
          deliveryStatus: submission.deliveryStatus,
          createdAt: submission.createdAt
        }
      });

    } catch (error) {
      next(error);
    }
  }
}

export default MailController;
