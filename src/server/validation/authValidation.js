function isEmail(value) {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function validateRegisterPayload(payload) {
  const errors = [];

  if (!isEmail(payload?.email)) {
    errors.push("Field 'email' is required and must be a valid email.");
  }

  if (typeof payload?.password !== "string" || payload.password.length < 8) {
    errors.push("Field 'password' is required and must contain at least 8 characters.");
  }

  return errors;
}

export function validateLoginPayload(payload) {
  const errors = [];

  if (!isEmail(payload?.email)) {
    errors.push("Field 'email' is required and must be a valid email.");
  }

  if (typeof payload?.password !== "string" || payload.password.length === 0) {
    errors.push("Field 'password' is required.");
  }

  return errors;
}
