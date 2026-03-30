<?php
/**
 * Central Database Connection for 'fullstackdev'
 * This file is included in login.php, register.php, and others.
 */

// Enable error reporting for debugging (Remove in production)
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Database configuration
$host     = "localhost";
$dbname   = "fullstackdev";
$username = "root";
$password = ""; // Default password for XAMPP is empty

try {
    // Establishing a connection using PHP Data Objects (PDO)
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    
    // Set the PDO error mode to exception to catch errors
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Set default fetch mode to associative array
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

} catch (PDOException $e) {
    // If connection fails, return a JSON error
    header('Content-Type: application/json');
    http_response_code(500); // Set error code so Ajax knows it failed
    die(json_encode([
        "status" => "error", 
        "message" => "Database connection failed: " . $e->getMessage()
    ]));
}
?>