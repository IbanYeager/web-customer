<?php
$host = "localhost";
$user = "root"; 
$pass = "";     
$db   = "db_sales_app";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    // Jika koneksi gagal, hentikan program dan beri tahu kenapa
    die(json_encode(["ok" => false, "message" => "Database Connection Failed: " . $conn->connect_error]));
}
// Tambahkan ini agar tidak error saat membaca karakter unik
$conn->set_charset("utf8mb4"); 
?>