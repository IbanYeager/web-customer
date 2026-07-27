<?php
/**
 * API Katalog Mobil
 * Mengambil daftar model unik dari pricelist_mobil
 * Menampilkan 1 card per model dengan harga terendah
 * 
 * Query params:
 *   ?limit=5         → batasi jumlah model
 *   ?kategori=Reguler → filter by kategori_order
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once 'koneksi.php';

$where = '';
$params = [];
$types = '';

if (!empty($_GET['kategori'])) {
    $kat = trim($_GET['kategori']);
    if (strcasecmp($kat, 'reguler') === 0 || strcasecmp($kat, 'regular') === 0) {
        $where = " WHERE (order_type LIKE '%REGULAR%' OR order_type LIKE '%REGULER%')";
    } else {
        $where = " WHERE order_type LIKE ?";
        $params[] = '%' . $kat . '%';
        $types .= 's';
    }
}

// Ambil daftar model unik dengan harga terendah, disatukan berdasarkan base_model
$sql = "SELECT 
            CASE 
                WHEN TRIM(model) LIKE 'AGYA%' THEN 'AGYA'
                WHEN TRIM(model) LIKE 'RAIZE%' THEN 'RAIZE'
                WHEN TRIM(model) LIKE 'YARIS%' AND TRIM(model) NOT LIKE 'YARIS CROSS%' THEN 'YARIS'
                WHEN TRIM(model) LIKE 'INNOVA ZENIX%' THEN 'INNOVA ZENIX'
                WHEN TRIM(model) LIKE 'INNOVA REBORN%' THEN 'INNOVA REBORN'
                WHEN TRIM(model) LIKE 'COROLLA ALTIS%' THEN 'COROLLA ALTIS'
                WHEN TRIM(model) LIKE 'COROLLA CROSS%' THEN 'COROLLA CROSS'
                WHEN TRIM(model) LIKE 'CAMRY%' THEN 'CAMRY'
                WHEN TRIM(model) LIKE 'ALPHARD%' THEN 'ALPHARD'
                WHEN TRIM(model) LIKE 'VELLFIRE%' THEN 'VELLFIRE'
                WHEN TRIM(model) LIKE 'HILUX SINGLE%' THEN 'HILUX SINGLE CABIN'
                WHEN TRIM(model) LIKE 'HILUX DOUBLE%' THEN 'HILUX DOUBLE CABIN'
                WHEN TRIM(model) LIKE 'HIACE%' THEN 'HIACE'
                WHEN TRIM(model) LIKE 'VELOZ%' THEN 'VELOZ'
                WHEN TRIM(model) LIKE 'AVANZA%' THEN 'AVANZA'
                WHEN TRIM(model) LIKE 'RUSH%' THEN 'RUSH'
                WHEN TRIM(model) LIKE 'FORTUNER%' THEN 'FORTUNER'
                WHEN TRIM(model) LIKE 'CALYA%' THEN 'CALYA'
                ELSE TRIM(model)
            END as model,
            COALESCE(
                MIN(CASE WHEN order_type LIKE '%Reguler%' OR order_type LIKE '%Regular%' THEN CAST(pricelist AS UNSIGNED) END),
                MIN(CAST(pricelist AS UNSIGNED))
            ) as harga_mulai,
            MAX(CAST(pricelist AS UNSIGNED)) as harga_tertinggi,
            COUNT(*) as jumlah_tipe,
            MIN(order_type) as kategori_order
        FROM pricelist_mobil
        $where
        GROUP BY 
            CASE 
                WHEN TRIM(model) LIKE 'AGYA%' THEN 'AGYA'
                WHEN TRIM(model) LIKE 'RAIZE%' THEN 'RAIZE'
                WHEN TRIM(model) LIKE 'YARIS%' AND TRIM(model) NOT LIKE 'YARIS CROSS%' THEN 'YARIS'
                WHEN TRIM(model) LIKE 'INNOVA ZENIX%' THEN 'INNOVA ZENIX'
                WHEN TRIM(model) LIKE 'INNOVA REBORN%' THEN 'INNOVA REBORN'
                WHEN TRIM(model) LIKE 'COROLLA ALTIS%' THEN 'COROLLA ALTIS'
                WHEN TRIM(model) LIKE 'COROLLA CROSS%' THEN 'COROLLA CROSS'
                WHEN TRIM(model) LIKE 'CAMRY%' THEN 'CAMRY'
                WHEN TRIM(model) LIKE 'ALPHARD%' THEN 'ALPHARD'
                WHEN TRIM(model) LIKE 'VELLFIRE%' THEN 'VELLFIRE'
                WHEN TRIM(model) LIKE 'HILUX SINGLE%' THEN 'HILUX SINGLE CABIN'
                WHEN TRIM(model) LIKE 'HILUX DOUBLE%' THEN 'HILUX DOUBLE CABIN'
                WHEN TRIM(model) LIKE 'HIACE%' THEN 'HIACE'
                WHEN TRIM(model) LIKE 'VELOZ%' THEN 'VELOZ'
                WHEN TRIM(model) LIKE 'AVANZA%' THEN 'AVANZA'
                WHEN TRIM(model) LIKE 'RUSH%' THEN 'RUSH'
                WHEN TRIM(model) LIKE 'FORTUNER%' THEN 'FORTUNER'
                WHEN TRIM(model) LIKE 'CALYA%' THEN 'CALYA'
                ELSE TRIM(model)
            END
        ORDER BY model ASC";

$stmt = $conn->prepare($sql);

if (count($params) > 0) {
    $stmt->bind_param($types, ...$params);
}

$stmt->execute();
$result = $stmt->get_result();

$data = [];
while ($row = $result->fetch_assoc()) {
    // Tentukan kategori kendaraan berdasarkan nama model
    $modelUpper = strtoupper(trim($row['model']));
    $jenis = 'Lainnya';
    
    if (in_array($modelUpper, ['AVANZA', 'VELOZ', 'CALYA', 'INNOVA ZENIX', 'VOXY', 'ALPHARD', 'VELLFIRE'])) {
        $jenis = 'MPV';
    } elseif (in_array($modelUpper, ['RUSH', 'RAIZE', 'YARIS CROSS', 'COROLLA CROSS', 'FORTUNER', 'BZ4X', 'LAND CRUISER', 'LAND CRUISER 250'])) {
        $jenis = 'SUV';
    } elseif (in_array($modelUpper, ['AGYA', 'AGYA GR-S', 'YARIS', 'GR YARIS'])) {
        $jenis = 'Hatchback';
    } elseif (in_array($modelUpper, ['VIOS', 'COROLLA ALTIS', 'CAMRY', 'GR 86', 'SUPRA'])) {
        $jenis = 'Sedan';
    } elseif (in_array($modelUpper, ['HILUX', 'HILUX RANGGA', 'HIACE', 'HIACE PREMIO', 'DYNA'])) {
        $jenis = 'Commercial';
    }
    
    $row['jenis'] = $jenis;
    $data[] = $row;
}

// Apply limit if specified
if (!empty($_GET['limit'])) {
    $limit = intval($_GET['limit']);
    $data = array_slice($data, 0, $limit);
}

$stmt->close();

// Also fetch brosur data to map PDF links to models
$brosurMap = [];
$sqlBrosur = "SELECT nama, pdf_url, gambar_url FROM tabel_brosur ORDER BY id DESC";
$resultBrosur = $conn->query($sqlBrosur);
if ($resultBrosur) {
    while ($bRow = $resultBrosur->fetch_assoc()) {
        $key = strtoupper(trim($bRow['nama']));
        if (!isset($brosurMap[$key])) {
            // Fix relative paths
            $pdfUrl = $bRow['pdf_url'];
            $gambarUrl = $bRow['gambar_url'];
            if (!empty($pdfUrl) && !str_starts_with($pdfUrl, 'http')) {
                $pdfUrl = '../sales_pov/' . preg_replace('#^(\.\./)+#', '', $pdfUrl);
            }
            if (!empty($gambarUrl) && !str_starts_with($gambarUrl, 'http')) {
                $gambarUrl = '../sales_pov/' . preg_replace('#^(\.\./)+#', '', $gambarUrl);
            }
            $brosurMap[$key] = [
                'pdf_url' => $pdfUrl,
                'gambar_url' => $gambarUrl
            ];
        }
    }
}

// Merge brosur info into model data
foreach ($data as &$item) {
    $modelKey = strtoupper(trim($item['model']));
    if (isset($brosurMap[$modelKey])) {
        $item['brosur_pdf'] = $brosurMap[$modelKey]['pdf_url'];
        $item['brosur_gambar'] = $brosurMap[$modelKey]['gambar_url'];
    } else {
        $item['brosur_pdf'] = null;
        $item['brosur_gambar'] = null;
    }
}

$conn->close();

echo json_encode([
    'ok' => true,
    'total' => count($data),
    'data' => $data
]);
?>
