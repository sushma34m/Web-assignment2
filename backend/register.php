<?php
/**
 * Student Online Registration Backend (backend/register.php)
 *
 * Receives student registration data via HTTP POST, validates every field
 * on the server, generates a unique registration number, and returns a JSON
 * summary of the processed submission.
 */

declare(strict_types=1);

ini_set('display_errors', '0');
error_reporting(E_ALL);

// ---------------------------------------------------------------------------
// CORS Configuration
// ---------------------------------------------------------------------------
// For production, you may restrict '*' to your exact Netlify origin, e.g.:
//   $allowedOrigin = 'https://your-site-name.netlify.app';
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, X-Requested-With');
header('Content-Type: application/json; charset=UTF-8');

// Handle CORS preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Health check for GET requests (useful to verify PHP hosting deployment)
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'status'  => 'ready',
        'message' => 'Student Registration PHP backend is active. Submit form data via HTTP POST.'
    ]);
    exit;
}

// Reject any method other than POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Method not allowed. Please submit the form using HTTP POST.'
    ]);
    exit;
}

/**
 * Clean a submitted text value by trimming whitespace and stripping tags/control chars.
 */
function cleanInput($value): string
{
    if (!is_string($value) && !is_numeric($value)) {
        return '';
    }
    $cleaned = trim((string) $value);
    $cleaned = strip_tags($cleaned);
    $cleaned = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $cleaned) ?? $cleaned;
    return $cleaned;
}

/**
 * Portable string length helper that works even when php-mbstring is not enabled.
 */
function strLength(string $value): int
{
    if (function_exists('mb_strlen')) {
        return mb_strlen($value, 'UTF-8');
    }
    if (function_exists('iconv_strlen')) {
        $len = iconv_strlen($value, 'UTF-8');
        if ($len !== false) {
            return $len;
        }
    }
    return strlen($value);
}

// Read POST parameters (with JSON body fallback if $_POST is empty)
$input = $_POST;
if (empty($input)) {
    $rawBody = file_get_contents('php://input');
    if (is_string($rawBody) && $rawBody !== '') {
        $decoded = json_decode($rawBody, true);
        if (is_array($decoded)) {
            $input = $decoded;
        }
    }
}

$data = [
    'fullName'      => cleanInput($input['fullName'] ?? ''),
    'dob'           => cleanInput($input['dob'] ?? ''),
    'gender'        => cleanInput($input['gender'] ?? ''),
    'email'         => cleanInput($input['email'] ?? ''),
    'mobile'        => cleanInput($input['mobile'] ?? ''),
    'address'       => cleanInput($input['address'] ?? ''),
    'city'          => cleanInput($input['city'] ?? ''),
    'state'         => cleanInput($input['state'] ?? ''),
    'pinCode'       => cleanInput($input['pinCode'] ?? ''),
    'qualification' => cleanInput($input['qualification'] ?? ''),
    'institution'   => cleanInput($input['institution'] ?? ''),
    'course'        => cleanInput($input['course'] ?? ''),
    'yearOfStudy'   => cleanInput($input['yearOfStudy'] ?? ''),
];

// ---------------------------------------------------------------------------
// Server-Side Validation
// ---------------------------------------------------------------------------
$errors = [];

// Full Name
if ($data['fullName'] === '') {
    $errors['fullName'] = 'Full Name is required.';
} elseif (strLength($data['fullName']) < 2 || strLength($data['fullName']) > 100) {
    $errors['fullName'] = 'Full Name must be between 2 and 100 characters.';
} elseif (!preg_match("/^[A-Za-z\s.'-]+$/u", $data['fullName'])) {
    $errors['fullName'] = 'Full Name contains invalid characters.';
}

// Date of Birth
if ($data['dob'] === '') {
    $errors['dob'] = 'Date of Birth is required.';
} else {
    $dobObj = DateTime::createFromFormat('Y-m-d', $data['dob']);
    $dobErrors = DateTime::getLastErrors();
    $hasDateError = ($dobErrors !== false) && ($dobErrors['warning_count'] > 0 || $dobErrors['error_count'] > 0);
    if (!$dobObj || $hasDateError || $dobObj->format('Y-m-d') !== $data['dob']) {
        $errors['dob'] = 'Please enter a valid Date of Birth (YYYY-MM-DD).';
    } else {
        $today = new DateTime('today');
        if ($dobObj >= $today) {
            $errors['dob'] = 'Date of Birth must be in the past.';
        } else {
            $age = (int) $dobObj->diff($today)->y;
            if ($age < 10 || $age > 100) {
                $errors['dob'] = 'Age calculated from Date of Birth must be between 10 and 100 years.';
            }
        }
    }
}

// Gender
$allowedGenders = ['Male', 'Female', 'Other'];
if ($data['gender'] === '') {
    $errors['gender'] = 'Please select a Gender.';
} elseif (!in_array($data['gender'], $allowedGenders, true)) {
    $errors['gender'] = 'Selected Gender is invalid.';
}

// Email
if ($data['email'] === '') {
    $errors['email'] = 'Email Address is required.';
} elseif (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Please enter a valid Email Address.';
}

// Mobile Number (10 digits)
if ($data['mobile'] === '') {
    $errors['mobile'] = 'Mobile Number is required.';
} elseif (!preg_match('/^[0-9]{10}$/', $data['mobile'])) {
    $errors['mobile'] = 'Mobile Number must be exactly 10 digits.';
}

// Address
if ($data['address'] === '') {
    $errors['address'] = 'Address is required.';
} elseif (strLength($data['address']) < 5 || strLength($data['address']) > 300) {
    $errors['address'] = 'Address must be between 5 and 300 characters.';
}

// City
if ($data['city'] === '') {
    $errors['city'] = 'City is required.';
} elseif (strLength($data['city']) < 2 || strLength($data['city']) > 80) {
    $errors['city'] = 'City must be between 2 and 80 characters.';
}

// State
if ($data['state'] === '') {
    $errors['state'] = 'Please select a State.';
} elseif (strLength($data['state']) > 80) {
    $errors['state'] = 'State value is too long.';
}

// PIN Code (6 digits)
if ($data['pinCode'] === '') {
    $errors['pinCode'] = 'PIN Code is required.';
} elseif (!preg_match('/^[0-9]{6}$/', $data['pinCode'])) {
    $errors['pinCode'] = 'PIN Code must be exactly 6 digits.';
}

// Qualification
if ($data['qualification'] === '') {
    $errors['qualification'] = 'Please select a Qualification.';
}

// College / Institution Name
if ($data['institution'] === '') {
    $errors['institution'] = 'College / Institution Name is required.';
} elseif (strLength($data['institution']) < 2 || strLength($data['institution']) > 150) {
    $errors['institution'] = 'Institution Name must be between 2 and 150 characters.';
}

// Course
if ($data['course'] === '') {
    $errors['course'] = 'Course is required.';
} elseif (strLength($data['course']) < 2 || strLength($data['course']) > 120) {
    $errors['course'] = 'Course must be between 2 and 120 characters.';
}

// Year of Study
if ($data['yearOfStudy'] === '') {
    $errors['yearOfStudy'] = 'Please select your Year of Study.';
}

// Return validation errors if any
if (!empty($errors)) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'message' => 'Server-side validation failed. Please review the highlighted fields.',
        'errors'  => $errors
    ]);
    exit;
}

// ---------------------------------------------------------------------------
// Process Valid Registration & Generate Registration Number
// ---------------------------------------------------------------------------
date_default_timezone_set('Asia/Kolkata');

$randomCode = strtoupper(bin2hex(random_bytes(3)));
$registrationNumber = 'REG-' . date('Y') . '-' . $randomCode;
$submittedAt = date('d M Y, h:i:s A') . ' IST';

$formattedDob = $data['dob'];
$dobFormattedObj = DateTime::createFromFormat('Y-m-d', $data['dob']);
if ($dobFormattedObj) {
    $formattedDob = $dobFormattedObj->format('d M Y');
}

http_response_code(200);
echo json_encode([
    'success' => true,
    'message' => 'Student registration processed successfully.',
    'data'    => [
        'registrationNumber' => $registrationNumber,
        'submittedAt'        => $submittedAt,
        'fullName'           => $data['fullName'],
        'dob'                => $formattedDob,
        'gender'             => $data['gender'],
        'email'              => strtolower($data['email']),
        'mobile'             => $data['mobile'],
        'address'            => $data['address'],
        'city'               => $data['city'],
        'state'              => $data['state'],
        'pinCode'            => $data['pinCode'],
        'qualification'      => $data['qualification'],
        'institution'        => $data['institution'],
        'course'             => $data['course'],
        'yearOfStudy'        => $data['yearOfStudy'],
    ]
], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
