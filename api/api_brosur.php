<?php
/**
 * API Brosur
 * Mengambil data brosur dari tabel tabel_brosur
 * 
 * Query params:
 *   ?kategori=MPV    → filter by kategori
 *   ?nama=Avanza     → filter by nama mobil
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once 'koneksi.php';

$where = [];
$params = [];
$types = '';

// Filter by kategori
if (!empty($_GET['kategori'])) {
    $where[] = "kategori = ?";
    $params[] = trim($_GET['kategori']);
    $types .= 's';
}

// Filter by nama
if (!empty($_GET['nama'])) {
    $where[] = "nama LIKE ?";
    $params[] = '%' . trim($_GET['nama']) . '%';
    $types .= 's';
}

$sql = "SELECT id, nama, deskripsi, kategori, gambar_url, pdf_url, created_at 
        FROM tabel_brosur";

if (count($where) > 0) {
    $sql .= " WHERE " . implode(' AND ', $where);
}

$sql .= " ORDER BY kategori ASC, nama ASC";

$stmt = $conn->prepare($sql);

if (count($params) > 0) {
    $stmt->bind_param($types, ...$params);
}

$stmt->execute();
$result = $stmt->get_result();

$data = [];
while ($row = $result->fetch_assoc()) {
    // Fix relative paths — brosur PDF paths reference sales_pov
    if (!empty($row['pdf_url']) && !str_starts_with($row['pdf_url'], 'http')) {
        $row['pdf_url'] = '../sales_pov/' . preg_replace('#^(\.\./)+#', '', $row['pdf_url']);
    }
    if (!empty($row['gambar_url']) && !str_starts_with($row['gambar_url'], 'http')) {
        $row['gambar_url'] = '../sales_pov/' . preg_replace('#^(\.\./)+#', '', $row['gambar_url']);
    }
    $data[] = $row;
}

$stmt->close();
$conn->close();

echo json_encode([
    'ok' => true,
    'total' => count($data),
    'data' => $data
]);
?>
