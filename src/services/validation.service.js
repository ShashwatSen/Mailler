
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateSubmission(fields, submittedData) {
  const errors = [];
  const sanitizedData = {};

  if (
    !submittedData ||
    typeof submittedData !== "object" ||
    Array.isArray(submittedData)
  ) {
    return {
      valid: false,
      errors: ["Submission data must be a JSON object."]
    };
  }

  const allowedNames = new Set(fields.map((field) => field.name));

  // Reject unregistered fields.
  for (const key of Object.keys(submittedData)) {
    if (!allowedNames.has(key)) {
      errors.push(`Unexpected field: ${key}.`);
    }
  }

  for (const field of fields) {
    const value = submittedData[field.name];
    const label = field.label || field.name;

    if (value === undefined || value === null || value === "") {
      if (field.required) {
        errors.push(`${label} is required.`);
      }
      continue;
    }

    switch (field.type) {
      case "text":
      case "email":
      case "tel":
      case "textarea": {
        if (typeof value !== "string") {
          errors.push(`${label} must be text.`);
          break;
        }

        const cleaned = value.trim();
        const maxLength = field.type === "textarea" ? 10000 : 500;

        if (cleaned.length > maxLength) {
          errors.push(`${label} exceeds the maximum length.`);
          break;
        }

        if (field.type === "email" && !EMAIL_PATTERN.test(cleaned)) {
          errors.push(`${label} must be a valid email address.`);
          break;
        }

        sanitizedData[field.name] = cleaned;
        break;
      }

      case "number": {
        const numberValue =
          typeof value === "number"
            ? value
            : typeof value === "string" && value.trim() !== ""
              ? Number(value)
              : NaN;

        if (!Number.isFinite(numberValue)) {
          errors.push(`${label} must be a valid number.`);
          break;
        }

        sanitizedData[field.name] = numberValue;
        break;
      }

      case "select": {
        if (
          typeof value !== "string" ||
          !field.options?.includes(value)
        ) {
          errors.push(`${label} contains an invalid selection.`);
          break;
        }

        sanitizedData[field.name] = value;
        break;
      }

      case "checkbox": {
        if (typeof value !== "boolean") {
          errors.push(`${label} must be true or false.`);
          break;
        }

        sanitizedData[field.name] = value;
        break;
      }

      default:
        errors.push(`${label} has an unsupported field type.`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    data: sanitizedData
  };
}
