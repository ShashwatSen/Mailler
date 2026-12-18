export const success = (message, data = {}) => ({
  success: true,
  message,
  data,
});

export const error = (message, errors = []) => ({
  success: false,
  message,
  errors,
});
