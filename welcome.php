<?php
/**
 * Welcome/Dashboard Page for 'fullstackdev' application
 */
session_start();

// Redirect to login if user is not authenticated
if (!isset($_SESSION['user_id'])) {
    header("Location: index.html");
    exit();
}

$fullname = $_SESSION['user_name'];
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard | Welcome</title>
    <!-- Tailwind CSS for modern styling -->
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Inter', sans-serif; background-color: #f8fafc; }
    </style>
</head>
<body class="min-h-screen">

    <!-- Navigation Bar -->
    <nav class="bg-white border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between h-16">
                <div class="flex items-center">
                    <span class="text-xl font-bold text-blue-600 tracking-tight">FullStackPortal</span>
                </div>
                <div class="flex items-center space-x-4">
                    <span class="text-sm text-gray-500 hidden sm:block">Logged in as: <strong><?php echo htmlspecialchars($fullname); ?></strong></span>
                    <a href="logout.php" class="bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-lg text-sm font-semibold transition">
                        Logout
                    </a>
                </div>
            </div>
        </div>
    </nav>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        <div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <div class="p-8 md:p-12 text-center">
                <div class="inline-flex items-center justify-center w-20 h-20 bg-blue-100 text-blue-600 rounded-full mb-6">
                    <svg class="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                    </svg>
                </div>
                <h1 class="text-3xl font-extrabold text-gray-900 mb-2">Welcome back, <?php echo htmlspecialchars($fullname); ?>!</h1>
                <p class="text-gray-600 max-w-lg mx-auto mb-8">
                    You have successfully authenticated with the <span class="font-semibold text-blue-600">fullstackdev</span> portal. Your session is now active and secure.
                </p>
                
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                    <div class="p-6 bg-gray-50 rounded-xl border border-gray-100">
                        <h3 class="font-bold text-gray-800 mb-2">Profile Status</h3>
                        <p class="text-sm text-gray-500 italic">Your profile is currently active and verified.</p>
                    </div>
                    <div class="p-6 bg-gray-50 rounded-xl border border-gray-100">
                        <h3 class="font-bold text-gray-800 mb-2">Session Info</h3>
                        <p class="text-sm text-gray-500">ID: <?php echo session_id(); ?></p>
                    </div>
                    <div class="p-6 bg-gray-50 rounded-xl border border-gray-100">
                        <h3 class="font-bold text-gray-800 mb-2">Quick Actions</h3>
                        <a href="view_users.php" class="text-sm text-blue-600 hover:underline">View Registered Users →</a>
                    </div>
                </div>
            </div>
        </div>
    </main>

</body>
</html>