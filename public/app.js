const form = document.getElementById("profile-form");
const successBanner = document.getElementById("success-banner");
const bioField = document.getElementById("bio");
const bioCount = document.getElementById("bio-count");
const submitButton = form.querySelector('[type="submit"]');

const FIELD_NAMES = ["displayName", "email", "username", "bio"];

const FIELD_HINTS = {
  displayName: null,
  email: null,
  username: "username-hint",
  bio: "bio-count",
};

function getFieldValue(name) {
  const input = document.getElementById(name);
  return input ? input.value : "";
}

function getFormData() {
  return {
    displayName: getFieldValue("displayName"),
    email: getFieldValue("email"),
    username: getFieldValue("username"),
    bio: getFieldValue("bio"),
  };
}

function showFieldError(name, message) {
  const input = document.getElementById(name);
  const errorEl = document.getElementById(`${name}-error`);
  const hintId = FIELD_HINTS[name];
  const describedBy = [hintId, message ? `${name}-error` : null]
    .filter(Boolean)
    .join(" ");

  if (message) {
    input.classList.add("invalid");
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", describedBy);
    errorEl.textContent = message;
    errorEl.hidden = false;
  } else {
    input.classList.remove("invalid");
    input.removeAttribute("aria-invalid");
    if (describedBy) {
      input.setAttribute("aria-describedby", describedBy);
    } else {
      input.removeAttribute("aria-describedby");
    }
    errorEl.textContent = "";
    errorEl.hidden = true;
  }
}

function clearFieldErrors() {
  FIELD_NAMES.forEach((name) => showFieldError(name, ""));
  successBanner.hidden = true;
}

function validateFormFields() {
  const data = getFormData();
  const { isValid, errors } = validateProfileSettings(data);

  FIELD_NAMES.forEach((name) => {
    showFieldError(name, errors[name] || "");
  });

  return isValid;
}

function updateBioCount() {
  const length = bioField.value.length;
  bioCount.textContent = `${length} / 200 characters`;
}

function populateForm(profile) {
  form.displayName.value = profile.displayName ?? "";
  form.email.value = profile.email ?? "";
  form.username.value = profile.username ?? "";
  form.bio.value = profile.bio ?? "";
  updateBioCount();
}

FIELD_NAMES.forEach((name) => {
  const input = document.getElementById(name);

  input.addEventListener("blur", () => {
    const data = getFormData();
    const { errors } = validateProfileSettings(data);
    showFieldError(name, errors[name] || "");
  });

  input.addEventListener("input", () => {
    if (name === "bio") {
      updateBioCount();
    }
    if (input.getAttribute("aria-invalid") === "true") {
      const data = getFormData();
      const { errors } = validateProfileSettings(data);
      showFieldError(name, errors[name] || "");
    }
  });
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  successBanner.hidden = true;

  const isValid = validateFormFields();
  if (!isValid) {
    const firstInvalid = FIELD_NAMES.find((name) => {
      const input = document.getElementById(name);
      return input.getAttribute("aria-invalid") === "true";
    });
    if (firstInvalid) {
      document.getElementById(firstInvalid).focus();
    }
    return;
  }

  submitButton.disabled = true;

  try {
    const response = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(getFormData()),
    });

    const result = await response.json();

    if (!response.ok) {
      Object.entries(result.errors ?? {}).forEach(([name, message]) => {
        if (FIELD_NAMES.includes(name)) {
          showFieldError(name, message);
        }
      });
      return;
    }

    populateForm(result.profile);
    successBanner.hidden = false;
    successBanner.focus();
  } catch {
    successBanner.textContent = "Something went wrong. Please try again.";
    successBanner.classList.remove("banner-success");
    successBanner.hidden = false;
  } finally {
    submitButton.disabled = false;
  }
});

async function loadProfile() {
  try {
    const response = await fetch("/api/profile");
    if (response.ok) {
      const { profile } = await response.json();
      populateForm(profile);
    }
  } catch {
    updateBioCount();
  }
}

loadProfile();
