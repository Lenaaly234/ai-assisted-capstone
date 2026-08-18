const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;

const ALLOWED_THEMES = ["light", "dark", "system"];
const ALLOWED_LANGUAGES = ["en", "es", "fr", "de"];

function validateSettings(data) {
  const errors = {};
  const values = {};

  const displayName = String(data.displayName ?? "").trim();
  if (!displayName) {
    errors.displayName = "Display name is required.";
  } else if (displayName.length < 2) {
    errors.displayName = "Display name must be at least 2 characters.";
  } else if (displayName.length > 50) {
    errors.displayName = "Display name must be 50 characters or fewer.";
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

  const bio = String(data.bio ?? "").trim();
  if (bio.length > 200) {
    errors.bio = "Bio must be 200 characters or fewer.";
  } else {
    values.bio = bio;
  }

  const theme = String(data.theme ?? "system");
  if (!ALLOWED_THEMES.includes(theme)) {
    errors.theme = "Select a valid theme.";
  } else {
    values.theme = theme;
  }

  const language = String(data.language ?? "en");
  if (!ALLOWED_LANGUAGES.includes(language)) {
    errors.language = "Select a valid language.";
  } else {
    values.language = language;
  }

  values.notifications = data.notifications === true || data.notifications === "on";

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    values,
  };
}

module.exports = {
  validateSettings,
  ALLOWED_THEMES,
  ALLOWED_LANGUAGES,
};
