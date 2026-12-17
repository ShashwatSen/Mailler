
const ALLOWED_FIELD_TYPES = [
  "text",
  "email",
  "tel",
  "number",
  "textarea",
  "select",
  "checkbox"
];

const THEME_PATTERN = /^[a-z][a-z0-9_-]{1,49}$/;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateFormConfiguration(data, { partial = false } = {}) {
  const errors = [];

  if (!partial || data.name !== undefined) {
    if (
      typeof data.name !== "string" ||
      !data.name.trim() ||
      data.name.trim().length > 100
    ) {
      errors.push("Name is required and must be at most 100 characters.");
    }
  }

  if (!partial || data.theme !== undefined) {
    if (
      typeof data.theme !== "string" ||
      !THEME_PATTERN.test(data.theme)
    ) {
      errors.push(
        "Theme must be a valid slug, such as enquiry, contact or newsletter."
      );
    }
  }

  if (!partial || data.recipientEmail !== undefined) {
    if (
      typeof data.recipientEmail !== "string" ||
      !EMAIL_PATTERN.test(data.recipientEmail.trim())
    ) {
      errors.push("A valid recipientEmail is required.");
    }
  }

  if (!partial || data.fields !== undefined) {
    if (!Array.isArray(data.fields) || data.fields.length === 0) {
      errors.push("At least one form field is required.");
    } else {
      const names = new Set();

      data.fields.forEach((field, index) => {
        const prefix = `Field ${index + 1}`;

        if (!field || typeof field !== "object" || Array.isArray(field)) {
          errors.push(`${prefix} must be an object.`);
          return;
        }

        if (
          typeof field.name !== "string" ||
          !/^[a-zA-Z][a-zA-Z0-9_]{0,49}$/.test(field.name)
        ) {
          errors.push(
            `${prefix}: name must start with a letter and contain only letters, numbers or underscores.`
          );
        } else if (names.has(field.name)) {
          errors.push(`${prefix}: field names must be unique.`);
        } else {
          names.add(field.name);
        }

        if (
          typeof field.label !== "string" ||
          !field.label.trim() ||
          field.label.trim().length > 100
        ) {
          errors.push(`${prefix}: a valid label is required.`);
        }

        if (!ALLOWED_FIELD_TYPES.includes(field.type)) {
          errors.push(
            `${prefix}: type must be one of ${ALLOWED_FIELD_TYPES.join(", ")}.`
          );
        }

        if (
          field.required !== undefined &&
          typeof field.required !== "boolean"
        ) {
          errors.push(`${prefix}: required must be a boolean.`);
        }

        if (field.type === "select") {
          if (
            !Array.isArray(field.options) ||
            field.options.length < 1 ||
            field.options.length > 50 ||
            !field.options.every(
              (option) =>
                typeof option === "string" &&
                option.trim().length > 0 &&
                option.length <= 100
            )
          ) {
            errors.push(
              `${prefix}: select fields require 1–50 valid string options.`
            );
          }
        } else if (field.options !== undefined) {
          errors.push(
            `${prefix}: options are only supported for select fields.`
          );
        }
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function sanitizeFormInput(data) {
  const sanitized = {};

  if (data.name !== undefined) {
    sanitized.name = data.name.trim();
  }

  if (data.theme !== undefined) {
    sanitized.theme = data.theme.trim().toLowerCase();
  }

  if (data.recipientEmail !== undefined) {
    sanitized.recipientEmail = data.recipientEmail.trim().toLowerCase();
  }

  if (data.fields !== undefined) {
    sanitized.fields = data.fields.map((field) => ({
      name: field.name.trim(),
      label: field.label.trim(),
      type: field.type,
      required: field.required ?? false,
      ...(field.type === "select"
        ? { options: field.options.map((option) => option.trim()) }
        : {})
    }));
  }

  return sanitized;
}
