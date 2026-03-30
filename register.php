<?php
header('Content-Type: application/json');

$host = "localhost";
$db   = "fullstackdev";
$user = "root";
$pass = "";

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    $fullname = $_POST['fullname'] ?? '';
    $email    = $_POST['email'] ?? '';
    $dob      = $_POST['dob'] ?? '';
    $password = $_POST['password'] ?? '';

    if (empty($fullname) || empty($email) || empty($dob) || empty($password)) {
        echo json_encode(['status' => 'error', 'message' => 'All fields required.']);
        exit;
    }

    // Check if user exists
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        echo json_encode(['status' => 'error', 'message' => 'Email already exists.']);
        exit;
    }

    $hashed = password_hash($password, PASSWORD_BCRYPT);
    $stmt = $pdo->prepare("INSERT INTO users (fullname, email, dob, password) VALUES (?, ?, ?, ?)");
    
    if ($stmt->execute([$fullname, $email, $dob, $hashed])) {
        echo json_encode(['status' => 'success', 'message' => 'Registration successful! Please login.']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Database error.']);
    }

} catch (PDOException $e) {
    echo json_encode(['status' => 'error', 'message' => 'Server error: ' . $e->getMessage()]);
}
?>