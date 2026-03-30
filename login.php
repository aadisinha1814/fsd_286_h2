<?php
/**
 * Login handler for the fullstackdev database
 * Aligned with index.html (POST: email, password)
 */
header('Content-Type: application/json');
session_start();

// Database credentials
$host = "localhost";
$db   = "fullstackdev";
$user = "root";
$pass = "";

try {
    // Establishing a secure connection using PDO
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Get the data from the Ajax POST request
    $email    = $_POST['email'] ?? '';
    $password = $_POST['password'] ?? '';

    // Basic validation
    if (empty($email) || empty($password)) {
        echo json_encode(['status' => 'error', 'message' => 'Both email and password are required.']);
        exit;
    }

    // Prepare query to find the user by their email (which acts as the username)
    $stmt = $pdo->prepare("SELECT id, fullname, password FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $userRow = $stmt->fetch(PDO::FETCH_ASSOC);

    // Verify if user exists and if the hashed password matches
    if ($userRow && password_verify($password, $userRow['password'])) {
        // Create session variables to identify the logged-in user
        $_SESSION['user_id']   = $userRow['id'];
        $_SESSION['user_name'] = $userRow['fullname'];
        
        // Return success status for the jQuery redirect logic
        echo json_encode(['status' => 'success']);
    } else {
        // Generic error message for security purposes
        echo json_encode(['status' => 'error', 'message' => 'The email or password you entered is incorrect.']);
    }

} catch (PDOException $e) {
    // Hide specific database errors from the user in production
    echo json_encode(['status' => 'error', 'message' => 'Internal server error. Please try again later.']);
}
?>