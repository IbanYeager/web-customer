<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

// Jika request OPTIONS (CORS preflight), kirim respons kosong dan selesai
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') exit;

require_once 'koneksi.php'; // Pakai require_once

$data = json_decode(file_get_contents("php://input"));

if (isset($data->customer_name) && isset($data->message)) {
    $name = $conn->real_escape_string($data->customer_name);
    $type = isset($data->complaint_type) ? $conn->real_escape_string($data->complaint_type) : 'Layanan';
    $msg  = $conn->real_escape_string($data->message);

    $sql = "INSERT INTO complaints (customer_name, complaint_type, message, status) 
            VALUES ('$name', '$type', '$msg', 'Menunggu')";

    if ($conn->query($sql) === TRUE) {
        echo json_encode(["ok" => true, "message" => "Komplain berhasil dikirim!"]);
    } else {
        echo json_encode(["ok" => false, "message" => "Query Error: " . $conn->error]);
    }
} else {
    echo json_encode(["ok" => false, "message" => "Data tidak lengkap"]);
}
$conn->close();
?>