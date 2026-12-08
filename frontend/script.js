/**
 * Student Online Registration Portal - Client-Side Validation & PHP Integration
 * Uses both vanilla JavaScript and jQuery for validation, DOM interactions,
 * HTTP POST submission to backend/register.php, and summary rendering.
 */

// Configure the PHP endpoint URL:
// - When served locally via PHP (e.g., http://localhost:8000/frontend/index.html),
//   it automatically calls ../backend/register.php.
// - When deployed to Netlify (static hosting), replace PRODUCTION_PHP_URL below
//   with the HTTPS URL of your hosted register.php endpoint.
const API_CONFIG = {
  LOCAL_PHP_URL: "../backend/register.php",
  PRODUCTION_PHP_URL: "https://YOUR-PHP-HOST-URL.example.com/register.php"
};

const STORAGE_KEY = "student_registration_result";

const FIELD_IDS = [
  "fullName",
  "dob",
  "gender",
  "email",
  "mobile",
  "address",
  "city",
  "state",
  "pinCode",
  "qualification",
  "institution",
  "course",
  "yearOfStudy"
];

/**
 * Determine which PHP backend URL to call based on current hostname.
 */
function getBackendEndpoint() {
  const host = window.location.hostname;
  const isLocal = host === "localhost" || host === "127.0.0.1" || host === "";
  return isLocal ? API_CONFIG.LOCAL_PHP_URL : API_CONFIG.PRODUCTION_PHP_URL;
}

/**
 * Pure JavaScript validation rules for all 13 student registration fields.
 */
function validateFieldValue(fieldName, rawValue) {
  const value = (rawValue || "").trim();

  switch (fieldName) {
    case "fullName":
      if (!value) return "Full Name is required.";
      if (value.length < 2) return "Full Name must be at least 2 characters.";
      if (!/^[A-Za-z\s.'-]+$/.test(value)) {
        return "Full Name may contain only letters, spaces, dots, hyphens, and apostrophes.";
      }
      return "";

    case "dob": {
      if (!value) return "Date of Birth is required.";
      const parsedDate = new Date(value + "T00:00:00");
      if (Number.isNaN(parsedDate.getTime())) return "Please enter a valid Date of Birth.";
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (parsedDate >= today) return "Date of Birth must be in the past.";
      const age = today.getFullYear() - parsedDate.getFullYear();
      if (age < 10 || age > 100) return "Please enter a realistic Date of Birth (age 10 to 100).";
      return "";
    }

    case "gender":
      if (!value) return "Please select a Gender.";
      return "";

    case "email":
      if (!value) return "Email Address is required.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        return "Please enter a valid email address (e.g., student@example.com).";
      }
      return "";

    case "mobile":
      if (!value) return "Mobile Number is required.";
      if (!/^\d{10}$/.test(value)) {
        return "Mobile Number must be exactly 10 digits.";
      }
      return "";

    case "address":
      if (!value) return "Address is required.";
      if (value.length < 5) return "Please enter a complete address (at least 5 characters).";
      return "";

    case "city":
      if (!value) return "City is required.";
      if (value.length < 2) return "City must be at least 2 characters.";
      return "";

    case "state":
      if (!value) return "Please select a State.";
      return "";

    case "pinCode":
      if (!value) return "PIN Code is required.";
      if (!/^\d{6}$/.test(value)) {
        return "PIN Code must be exactly 6 digits.";
      }
      return "";

    case "qualification":
      if (!value) return "Please select a Qualification.";
      return "";

    case "institution":
      if (!value) return "College / Institution Name is required.";
      if (value.length < 2) return "Institution Name must be at least 2 characters.";
      return "";

    case "course":
      if (!value) return "Course is required.";
      if (value.length < 2) return "Course must be at least 2 characters.";
      return "";

    case "yearOfStudy":
      if (!value) return "Please select your Year of Study.";
      return "";

    default:
      return "";
  }
}

/**
 * Read a field value safely using vanilla DOM / jQuery.
 */
function readFieldValue(fieldName) {
  if (fieldName === "gender") {
    return $("input[name='gender']:checked").val() || "";
  }
  return $("#" + fieldName).val() || "";
}

/**
 * Display or clear field error/valid UI state using jQuery.
 */
function updateFieldUI(fieldName, errorMessage) {
  const $errorEl = $("#" + fieldName + "Error");
  const $group = fieldName === "gender"
    ? $("#genderGroup").closest(".form-group")
    : $("#" + fieldName).closest(".form-group");

  if (errorMessage) {
    $group.removeClass("is-valid").addClass("has-error");
    $errorEl.text(errorMessage);
    return false;
  }

  $group.removeClass("has-error").addClass("is-valid");
  $errorEl.text("");
  return true;
}

/**
 * Validate all form fields and return true only if every field passes.
 */
function validateEntireForm() {
  let allValid = true;
  let firstInvalidSelector = null;

  FIELD_IDS.forEach(function (fieldName) {
    const value = readFieldValue(fieldName);
    const error = validateFieldValue(fieldName, value);
    const isOk = updateFieldUI(fieldName, error);

    if (!isOk) {
      allValid = false;
      if (!firstInvalidSelector) {
        firstInvalidSelector = fieldName === "gender" ? "input[name='gender']" : "#" + fieldName;
      }
    }
  });

  if (!allValid && firstInvalidSelector) {
    $(firstInvalidSelector).first().trigger("focus");
  }

  return allValid;
}

/**
 * Update completed field counter using jQuery.
 */
function updateCompletionCounter() {
  let completed = 0;

  FIELD_IDS.forEach(function (fieldName) {
    const val = readFieldValue(fieldName).trim();
    if (val !== "" && validateFieldValue(fieldName, val) === "") {
      completed += 1;
    }
  });

  $("#completionCounter").text(completed + " / " + FIELD_IDS.length);
}

/**
 * Show a form-level alert message (error or success) using jQuery.
 */
function showFormAlert(type, message) {
  const $alert = $("#formAlert");
  $alert
    .removeClass("alert-error alert-success")
    .addClass(type === "error" ? "alert-error" : "alert-success")
    .text(message)
    .prop("hidden", false);
}

function hideFormAlert() {
  $("#formAlert").prop("hidden", true).text("").removeClass("alert-error alert-success");
}

/**
 * Submit validated form data via HTTP POST to backend/register.php.
 */
async function submitToPhpBackend(formElement) {
  const endpoint = getBackendEndpoint();

  if (endpoint.includes("YOUR-PHP-HOST-URL.example.com")) {
    showFormAlert(
      "error",
      "PHP backend URL is not configured for production yet. Please deploy backend/register.php to a PHP HTTPS host and update PRODUCTION_PHP_URL in frontend/script.js."
    );
    return;
  }

  const $submitBtn = $("#submitBtn");
  $submitBtn.prop("disabled", true).text("Submitting...");
  hideFormAlert();

  try {
    const formData = new FormData(formElement);
    const response = await fetch(endpoint, {
      method: "POST",
      body: formData,
      headers: {
        Accept: "application/json"
      }
    });

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      throw new Error(
        "The server did not return a JSON response from PHP. Ensure backend/register.php is running on a PHP server."
      );
    }

    const result = await response.json();

    if (!response.ok || !result.success) {
      if (result.errors && typeof result.errors === "object") {
        Object.keys(result.errors).forEach(function (field) {
          updateFieldUI(field, result.errors[field]);
        });
      }
      showFormAlert("error", result.message || "Registration failed on the server. Please review your entries.");
      return;
    }

    // Persist PHP-processed registration record for result.html
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(result.data));
    window.location.href = "result.html";
  } catch (err) {
    showFormAlert(
      "error",
      "Could not reach PHP backend (" + err.message + "). Run locally with a PHP server or check your hosted register.php URL and CORS configuration."
    );
  } finally {
    $submitBtn.prop("disabled", false).text("Submit Registration");
  }
}

/**
 * Initialize Registration Form interactions (jQuery + JavaScript).
 */
function initRegistrationForm() {
  const $form = $("#registrationForm");
  if ($form.length === 0) return;

  // Set Date of Birth max attribute to yesterday using vanilla JS
  const dobInput = document.getElementById("dob");
  if (dobInput) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    dobInput.max = yesterday.toISOString().split("T")[0];
  }

  // jQuery focus highlight for accessibility & clarity
  $form.on("focusin", "input, select, textarea", function () {
    $(this).closest(".form-group").addClass("is-focused");
  });

  $form.on("focusout", "input, select, textarea", function () {
    $(this).closest(".form-group").removeClass("is-focused");
  });

  // Numeric-only enforcement & live hint updates with jQuery
  $("#mobile").on("input", function () {
    const digits = $(this).val().replace(/\D/g, "").slice(0, 10);
    $(this).val(digits);

    const $hint = $("#mobileHint");
    if (digits.length === 10) {
      $hint.text("10/10 digits entered").addClass("hint-ok");
    } else {
      $hint.text(digits.length + "/10 digits entered").removeClass("hint-ok");
    }
    updateCompletionCounter();
  });

  $("#pinCode").on("input", function () {
    const digits = $(this).val().replace(/\D/g, "").slice(0, 6);
    $(this).val(digits);

    const $hint = $("#pinHint");
    if (digits.length === 6) {
      $hint.text("6/6 digits entered").addClass("hint-ok");
    } else {
      $hint.text(digits.length + "/6 digits entered").removeClass("hint-ok");
    }
    updateCompletionCounter();
  });

  // Live field validation on blur and change via jQuery
  $form.on("blur change", "input, select, textarea", function () {
    const fieldName = $(this).attr("name");
    if (!fieldName) return;

    const value = readFieldValue(fieldName);
    const error = validateFieldValue(fieldName, value);
    updateFieldUI(fieldName, error);
    updateCompletionCounter();
  });

  $form.on("input", "input[type='text'], input[type='email'], textarea", function () {
    updateCompletionCounter();
  });

  // Form submission
  $form.on("submit", function (event) {
    event.preventDefault();
    hideFormAlert();

    const isValid = validateEntireForm();
    updateCompletionCounter();

    if (!isValid) {
      showFormAlert("error", "Please correct the highlighted errors before submitting the form.");
      return;
    }

    submitToPhpBackend(this);
  });

  // Reset button clears validation states, hints, and alerts via jQuery
  $("#resetBtn").on("click", function () {
    window.setTimeout(function () {
      $(".form-group").removeClass("has-error is-valid is-focused");
      $(".error-message").text("");
      $("#mobileHint").text("Enter 10 digits (numbers only)").removeClass("hint-ok");
      $("#pinHint").text("Enter 6 digits (e.g., 560001)").removeClass("hint-ok");
      hideFormAlert();
      updateCompletionCounter();
    }, 0);
  });

  updateCompletionCounter();
}

/**
 * Initialize Result Summary page (result.html) from PHP-returned data.
 */
function initResultPage() {
  const $resultSection = $("#resultSection");
  if ($resultSection.length === 0) return;

  const rawData = sessionStorage.getItem(STORAGE_KEY);
  if (!rawData) {
    $("#emptyState").prop("hidden", false);
    return;
  }

  let data = null;
  try {
    data = JSON.parse(rawData);
  } catch (e) {
    $("#emptyState").prop("hidden", false);
    return;
  }

  if (!data || !data.registrationNumber) {
    $("#emptyState").prop("hidden", false);
    return;
  }

  // Populate formatted table using jQuery .text() (prevents XSS)
  $("#resRegistrationNumber").text(data.registrationNumber);
  $("#resRegNoCell").text(data.registrationNumber);
  $("#submittedTimestamp").text(
    data.submittedAt ? "Processed on: " + data.submittedAt : "Processed by PHP Backend"
  );

  $("#resFullName").text(data.fullName || "");
  $("#resDob").text(data.dob || "");
  $("#resGender").text(data.gender || "");
  $("#resEmail").text(data.email || "");
  $("#resMobile").text(data.mobile || "");
  $("#resAddress").text(data.address || "");
  $("#resCity").text(data.city || "");
  $("#resState").text(data.state || "");
  $("#resPinCode").text(data.pinCode || "");
  $("#resQualification").text(data.qualification || "");
  $("#resInstitution").text(data.institution || "");
  $("#resCourse").text(data.course || "");
  $("#resYearOfStudy").text(data.yearOfStudy || "");

  $resultSection.prop("hidden", false);

  $("#printBtn").on("click", function () {
    window.print();
  });

  $("#backBtn").on("click", function () {
    window.location.href = "index.html";
  });
}

// Run initialization once DOM is ready via jQuery
$(document).ready(function () {
  initRegistrationForm();
  initResultPage();
});
