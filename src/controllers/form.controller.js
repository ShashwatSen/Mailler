import crypto from "node:crypto";
import Form from "../models/Form.js";
import Website from "../models/Website.js";
import { validateFormConfiguration, sanitizeFormInput } from "../services/form.service.js";

const generateFormId = () => `form_${crypto.randomBytes(12).toString("hex")}`;

class FormController {
    // POST /v1/forms, should i just do this shit or optional posting. man ;-; what to do.
  static async registerForm(req, res, next) {
    try {
      const { websiteId, name, theme, fields, recipientEmail } = req.body;
      if (typeof websiteId !== "string" || !websiteId.trim()) {
        return res.status(400).json({
          success: false,
          message: "websiteId is required."
        });
      }

      const website = await Website.findById(websiteId.trim());

      if (!website) {
        return res.status(404).json({
          success: false,
          message: "Website not found."
        });
      }

      if (website.status !== "active") {
        return res.status(403).json({
          success: false,
          message: "Cannot register a form for an inactive website."
        });
      }

      const input = {
        name,
        theme,
        fields,
        recipientEmail
      };

      const validation = validateFormConfiguration(input);

      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          message: "Invalid form configuration.",
          errors: validation.errors
        });
      }

      const sanitized = sanitizeFormInput(input);

      const form = await Form.create({
        _id: generateFormId(),
        websiteId: website._id,
        ...sanitized,
        status: "active"
      });

      return res.status(201).json({
        success: true,
        message: "Form registered successfully.",
        form
      });

    } catch (error) {
      next(error);
    }
  }

  // GET /v1/forms
  static async getForms(req, res, next) {
    try {
      const forms = await Form.find()
        .sort({ createdAt: -1 })
        .lean();

      return res.status(200).json({
        success: true,
        count: forms.length,
        forms
      });

    } catch (error) {
      next(error);
    }
  }

  // GET /v1/forms/:id
  static async getForm(req, res, next) {
    try {
      const form = await Form.findById(req.params.id).lean();

      if (!form) {
        return res.status(404).json({
          success: false,
          message: "Form not found."
        });
      }

      return res.status(200).json({
        success: true,
        form
      });

    } catch (error) {
      next(error);
    }
  }

  // GET /v1/forms/website/:websiteId
  static async getFormsByWebsite(req, res, next) {
    try {
      const website = await Website.findById(req.params.websiteId);

      if (!website) {
        return res.status(404).json({
          success: false,
          message: "Website not found."
        });
      }

      const forms = await Form.find({
        websiteId: website._id
      })
        .sort({ createdAt: -1 })
        .lean();

      return res.status(200).json({
        success: true,
        websiteId: website._id,
        count: forms.length,
        forms
      });

    } catch (error) {
      next(error);
    }
  }

  // PATCH /v1/forms/:id
  static async updateForm(req, res, next) {
    try {
      const allowedFields = [
        "name",
        "theme",
        "fields",
        "recipientEmail"
      ];

      const input = {};

      for (const key of allowedFields) {
        if (req.body[key] !== undefined) {
          input[key] = req.body[key];
        }
      }

      if (Object.keys(input).length === 0) {
        return res.status(400).json({
          success: false,
          message: "No valid fields provided for update."
        });
      }

      const validation = validateFormConfiguration(input, {
        partial: true
      });

      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          message: "Invalid form configuration.",
          errors: validation.errors
        });
      }

      const sanitized = sanitizeFormInput(input);

      const form = await Form.findByIdAndUpdate(
        req.params.id,
        { $set: sanitized },
        {
          new: true,
          runValidators: true
        }
      );

      if (!form) {
        return res.status(404).json({
          success: false,
          message: "Form not found."
        });
      }

      return res.status(200).json({
        success: true,
        message: "Form configuration updated successfully.",
        form
      });

    } catch (error) {
      next(error);
    }
  }

  // DELETE /v1/forms/:id
  // Soft delete: preserves existing submissions and history.
  static async deleteForm(req, res, next) {
    try {
      const form = await Form.findByIdAndUpdate(
        req.params.id,
        { $set: { status: "inactive" } },
        { new: true }
      );

      if (!form) {
        return res.status(404).json({
          success: false,
          message: "Form not found."
        });
      }

      return res.status(200).json({
        success: true,
        message: "Form deactivated successfully."
      });

    } catch (error) {
      next(error);
    }
  }
}

export default FormController;
