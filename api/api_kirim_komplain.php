<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");

// Jika request OPTIONS (CORS preflight), kirim respons kosong dan selesai
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') exit;

require_once 'koneksi.php';

$data = json_decode(file_get_contents("php://input"));

if (isset($data->customer_name) && isset($data->message)
    && trim($data->customer_name) !== '' && trim($data->message) !== '') {

    $name = trim($data->customer_name);
    $type = isset($data->complaint_type) && trim($data->complaint_type) !== ''
        ? trim($data->complaint_type) : 'Layanan';
    $msg  = trim($data->message);

    $stmt = $conn->prepare(
        "INSERT INTO complaints (customer_name, complaint_type, message, status)
         VALUES (?, ?, ?, 'Menunggu')"
    );
    $stmt->bind_param('sss', $name, $type, $msg);

    if ($stmt->execute()) {
        echo json_encode(["ok" => true, "message" => "Komplain berhasil dikirim!"]);
    } else {
        http_response_code(500);
        echo json_encode(["ok" => false, "message" => "Gagal menyimpan komplain."]);
    }
    $stmt->close();
} else {
    http_response_code(400);
    echo json_encode(["ok" => false, "message" => "Data tidak lengkap"]);
}
$conn->close();
?>
