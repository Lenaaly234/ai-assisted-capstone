const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;

function validateProfileSettings(data) {
  const errors = {};
  const values = {};

  const displayName = String(data.displayName ?? "").trim();
  if (!displayName) {
    errors.displayName = "Display name is required.";
  } else if (displayName.length < 2) {
    errors.displayName = "Display name must contain at least 2 characters.";
  } else {
    values.displayName = displayName;
  }

  const email = String(data.email ?? "").trim();
  if (!email) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  } else {
    values.email = email;
  }

  const username = String(data.username ?? "").trim();
  if (username && !USERNAME_PATTERN.test(username)) {
    errors.username =
      "Username must be 3–20 characters and contain only letters, numbers, or underscores.";
  } else {
    values.username = username;
  }

  const bio = String(data.bio ?? "");
  if (bio.length > 200) {
    errors.bio = "Bio must be 200 characters or fewer.";
  } else {
    values.bio = bio.trim();
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    values,
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { validateProfileSettings, EMAIL_PATTERN, USERNAME_PATTERN };
}
