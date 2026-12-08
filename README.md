# Student Online Registration Web Application

A clean, responsive Student Online Registration Web Application built for **Web Programming Assignment 2** using **HTML5, CSS3, JavaScript, jQuery, and PHP**.

## Introduction

This application allows students to enter their personal, address, and educational details through a structured registration form. Both client-side validation (JavaScript + jQuery) and server-side validation (PHP) verify every input before generating a unique registration number and rendering a formatted, printable registration acknowledgment summary in the browser.

## Technologies Used

- **HTML5**: Semantic form structure with appropriate input types (`text`, `date`, `email`, `tel`, `textarea`, `radio`, and `select` dropdowns).
- **CSS3**: Responsive navy-blue and lavender theme, aligned CSS Grid form layout, validation states, and `@media print` formatting.
- **JavaScript (ES6+)**: Validation logic, `Fetch API` HTTP `POST` integration with PHP, `sessionStorage` data handoff, and dynamic endpoint selection.
- **jQuery (3.7.1)**: Live field validation on `blur`/`change`, numeric input filtering, live completion counter, alert/error state management, reset handling, and summary table rendering.
- **PHP (8.x)**: Genuine server-side `POST` processing (`backend/register.php`), server-side validation, CORS headers, unique registration number generation (`REG-YYYY-XXXXXX`), and JSON response output.

## Features

- Three organized form sections:
  - **Personal Information**: Full Name, Date of Birth, Gender (radio buttons), Email, Mobile Number
  - **Address Details**: Address, City, State (dropdown), PIN Code
  - **Educational Details**: Qualification (dropdown), College/Institution Name, Course, Year of Study (dropdown)
- Real-time client-side validation (required fields, email format, 10-digit mobile number, 6-digit PIN code, valid past Date of Birth)
- Live completed-field counter and Reset button that clears all fields and validation states
- Genuine server-side validation and Registration Number generation in `backend/register.php`
- Dedicated printable result page (`frontend/result.html`) with **Print Summary** and **Back to Form** buttons

## Folder Structure

```text
Web-assignment2/
├── frontend/
│   ├── index.html      # Student registration form
│   ├── result.html     # Formatted registration summary & print page
│   ├── style.css       # Navy blue & lavender responsive styles + print CSS
│   └── script.js       # Vanilla JS + jQuery validation & PHP POST integration
├── backend/
│   └── register.php    # PHP POST handler, server-side validator & reg no. generator
├── netlify.toml        # Netlify build configuration (publishes frontend/)
├── .gitignore
└── README.md
```

## Local Setup & Testing

Because this application uses PHP to process the form, run it using a local PHP server (e.g., PHP CLI or XAMPP):

### Option 1: PHP Built-in Development Server

1. Ensure PHP (8.0 or newer) is installed (`php -v`).
2. From the `Web-assignment2` root folder, start the PHP server:
   ```bash
   php -S localhost:8000
   ```
3. Open your browser and visit:
   ```text
   http://localhost:8000/frontend/index.html
   ```
4. Test form validation, reset, submission, and the `result.html` Print/Back buttons.

### Option 2: XAMPP (Windows)

1. Copy the `Web-assignment2` folder into `C:\xampp\htdocs\`.
2. Start **Apache** from the XAMPP Control Panel.
3. Open `http://localhost/Web-assignment2/frontend/index.html` in your browser.

## GitHub Push Instructions

```bash
git status
git add .
git commit -m "Build Student Online Registration application"
git push -u origin main
```

Repository: `https://github.com/sushma34m/Web-assignment2`

## Online Hosting Instructions (Netlify + External PHP Host)

**Important:** Netlify hosts static sites (`frontend/`) and cannot execute standard PHP files like `backend/register.php`. Therefore, the static frontend is hosted on Netlify while `backend/register.php` is hosted on a PHP-compatible HTTPS provider.

### Step 1: Host `backend/register.php` on a PHP HTTPS Provider

Deploy `backend/register.php` to any PHP-enabled HTTPS host (for example: **InfinityFree**, **000webhost**, **Render (Docker + PHP)**, **Railway**, or college/cPanel PHP hosting):

1. Upload `backend/register.php` to your PHP hosting space (e.g., inside `htdocs/register.php` or `public_html/register.php`).
2. Verify it is reachable over HTTPS by opening `https://your-php-host.example.com/register.php` in a browser. You should see:
   ```json
   {"success":true,"status":"ready","message":"Student Registration PHP backend is active. Submit form data via HTTP POST."}
   ```
3. *(Optional)* Once your Netlify URL is ready, you can replace `*` in `header('Access-Control-Allow-Origin: *');` inside `backend/register.php` with your exact Netlify site URL (`https://your-site.netlify.app`).

### Step 2: Connect Frontend to Hosted PHP Endpoint

1. Open `frontend/script.js`.
2. Replace `PRODUCTION_PHP_URL` with your live HTTPS PHP endpoint:
   ```js
   const API_CONFIG = {
     LOCAL_PHP_URL: "../backend/register.php",
     PRODUCTION_PHP_URL: "https://your-php-host.example.com/register.php"
   };
   ```
3. Commit and push the change to GitHub `main`.

### Step 3: Deploy Static Frontend on Netlify (with GitHub Auto-Deploy)

1. Sign in to [Netlify](https://app.netlify.com/) and click **Add new site → Import an existing project**.
2. Choose **GitHub** and select `sushma34m/Web-assignment2`.
3. Netlify reads `netlify.toml` automatically:
   - **Branch to deploy:** `main`
   - **Publish directory:** `frontend`
   - **Build command:** *(leave blank)*
4. Click **Deploy site**. Every push to `main` will automatically redeploy the frontend.
