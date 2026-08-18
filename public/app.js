const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;

const form = document.getElementById("settings-form");
const successBanner = document.getElementById("success-banner");
const errorBanner = document.getElementById("error-banner");
const bioField = document.getElementById("bio");
const bioCount = document.getElementById("bio-count");
const submitButton = form.querySelector('[type="submit"]');

const fields = ["displayName", "email", "username", "bio", "theme", "language"];

function validateField(name, value) {
  switch (name) {
    case "displayName":
      if (!value.trim()) return "Display name is required.";
      if (value.trim().length < 2) return "Display name must be at least 2 characters.";
      if (value.trim().length > 50) return "Display name must be 50 characters or fewer.";
      return "";
    case "email":
      if (!value.trim()) return "Email is required.";
      if (!EMAIL_PATTERN.test(value.trim())) return "Enter a valid email address.";
      return "";
    case "username":
      if (value.trim() && !USERNAME_PATTERN.test(value.trim())) {
        return "Username must be 3–20 characters and contain only letters, numbers, or underscores.";
      }
      return "";
    case "bio":
      if (value.length > 200) return "Bio must be 200 characters or fewer.";
      return "";
    default:
      return "";
  }
}

function showFieldError(name, message) {
  const input = document.getElementById(name);
  const errorEl = document.getElementById(`${name}-error`);

  if (message) {
    input.classList.add("invalid");
    errorEl.textContent = message;
    errorEl.hidden = false;
  } else {
    input.classList.remove("invalid");
    errorEl.textContent = "";
    errorEl.hidden = true;
  }
}

function clearAllErrors() {
  fields.forEach((name) => showFieldError(name, ""));
  errorBanner.hidden = true;
  successBanner.hidden = true;
}

function validateForm() {
  const formData = new FormData(form);
  const errors = {};

  fields.forEach((name) => {
    const value = formData.get(name) ?? "";
    const message = validateField(name, String(value));
    if (message) errors[name] = message;
    showFieldError(name, message);
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

function getFormPayload() {
  const formData = new FormData(form);
  return {
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    username: formData.get("username"),
    bio: formData.get("bio"),
    theme: formData.get("theme"),
    language: formData.get("language"),
    notifications: formData.get("notifications") === "on",
  };
}

function populateForm(settings) {
  form.displayName.value = settings.displayName ?? "";
  form.email.value = settings.email ?? "";
  form.username.value = settings.username ?? "";
  form.bio.value = settings.bio ?? "";
  form.theme.value = settings.theme ?? "system";
  form.language.value = settings.language ?? "en";
  form.notifications.checked = Boolean(settings.notifications);
  bioCount.textContent = String(form.bio.value.length);
}

fields.forEach((name) => {
  const input = document.getElementById(name);
  input.addEventListener("blur", () => {
    const message = validateField(name, input.value);
    showFieldError(name, message);
  });
  input.addEventListener("input", () => {
    if (input.classList.contains("invalid")) {
      const message = validateField(name, input.value);
      showFieldError(name, message);
    }
  });
});

bioField.addEventListener("input", () => {
  bioCount.textContent = String(bioField.value.length);
});

form.addEventListener("reset", () => {
  clearAllErrors();
  bioCount.textContent = "0";
  loadSettings();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearAllErrors();

  const { isValid } = validateForm();
  if (!isValid) {
    errorBanner.hidden = false;
    return;
  }

  submitButton.disabled = true;

  try {
    const response = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(getFormPayload()),
    });

    const result = await response.json();

    if (!response.ok) {
      errorBanner.hidden = false;
      Object.entries(result.errors ?? {}).forEach(([name, message]) => {
        showFieldError(name, message);
      });
      return;
    }

    populateForm(result.settings);
    successBanner.hidden = false;
  } catch {
    errorBanner.textContent = "Something went wrong. Please try again.";
    errorBanner.hidden = false;
  } finally {
    submitButton.disabled = false;
  }
});

async function loadSettings() {
  try {
    const response = await fetch("/api/settings");
    if (response.ok) {
      const { settings } = await response.json();
      populateForm(settings);
    }
  } catch {
    // Use empty defaults when settings cannot be loaded.
  }
}

loadSettings();
