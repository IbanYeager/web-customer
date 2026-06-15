
<?php
header("Content-Type: application/json; charset=UTF-8");
// Di dalam file api_kirim_komplain.php
require_once __DIR__ . '/koneksi.php'; // Menggunakan __DIR__ memastikan lokasi file benar

// Filter berdasarkan nama customer (untuk demo, disesuaikan nanti dengan sistem login)
$name = $conn->real_escape_string($_GET['name']); 
$sql = "SELECT * FROM complaints WHERE customer_name = '$name' ORDER BY created_at DESC";
$result = $conn->query($sql);

$data = [];
while($row = $result->fetch_assoc()) { $data[] = $row; }
echo json_encode($data);
$conn->close();
?>