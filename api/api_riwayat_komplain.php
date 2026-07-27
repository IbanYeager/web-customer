<?php
header("Content-Type: application/json; charset=UTF-8");
require_once __DIR__ . '/koneksi.php';

// Filter berdasarkan nama customer (untuk demo, disesuaikan nanti dengan sistem login)
$name = isset($_GET['name']) ? trim($_GET['name']) : '';
if ($name === '') { echo json_encode([]); exit; }

$stmt = $conn->prepare(
    "SELECT * FROM complaints WHERE customer_name = ? ORDER BY created_at DESC"
);
$stmt->bind_param('s', $name);
$stmt->execute();
$result = $stmt->get_result();

$data = [];
while ($row = $result->fetch_assoc()) { $data[] = $row; }
echo json_encode($data);

$stmt->close();
$conn->close();
?>
