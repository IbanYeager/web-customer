<?php
/**
 * API Promo Full
 * Mengambil daftar seluruh data promo untuk simulasi
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once 'koneksi.php';

$sql = "SELECT * FROM paket_kredit ORDER BY nama_paket ASC, tipe_mobil ASC, tenor ASC";
$result = $conn->query($sql);

$data = [];
if ($result) {
    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
}

$conn->close();

echo json_encode([
    'ok' => true,
    'total' => count($data),
    'data' => $data
]);
?>
