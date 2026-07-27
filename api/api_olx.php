<?php
/**
 * API Mobil Bekas / OLX
 * Mengambil dan menyimpan data mobil bekas dari database MySQL (tabel_trade_in & sales_accounts)
 */

header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once 'koneksi.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    // Query data mobil bekas dari tabel_trade_in
    // Menggabungkan dengan sales_accounts untuk mengambil nomor HP / WA penjual/sales
    $sql = "SELECT 
                t.id,
                t.nama_kendaraan,
                t.jenis_type,
                t.tahun,
                t.warna,
                t.harga_estimasi,
                t.lokasi_kecamatan,
                t.deskripsi_kondisi,
                t.foto_paths,
                t.created_at,
                t.status,
                t.sales_account_id,
                COALESCE(sa.no_hp, '081234567890') as no_hp,
                COALESCE(sa.nama_lengkap, 'Sales Tunas Toyota') as nama_sales
            FROM tabel_trade_in t
            LEFT JOIN sales_accounts sa ON t.sales_account_id = sa.id
            ORDER BY t.id DESC";

    $result = $conn->query($sql);

    $listings = [];

    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            // Decode foto_paths JSON array
            $photos = [];
            if (!empty($row['foto_paths'])) {
                $decoded = json_decode($row['foto_paths'], true);
                if (is_array($decoded)) {
                    $photos = $decoded;
                } else if (is_string($row['foto_paths'])) {
                    // split comma if stored as comma-separated
                    $photos = array_map('trim', explode(',', $row['foto_paths']));
                }
            }

            // Resolve photos properly from disk or fallback to model matching
            $resolvedPhotos = [];
            if (!empty($photos)) {
                foreach ($photos as $p) {
                    if (str_starts_with($p, 'http') || str_starts_with($p, 'data:')) {
                        $resolvedPhotos[] = $p;
                    } else {
                        // Check if file exists in customer_pov, sales_pov, or sft
                        $pathInCustomer = __DIR__ . '/../' . ltrim($p, '/');
                        $pathInSales = __DIR__ . '/../../sales_pov/' . ltrim($p, '/');
                        $pathInSft = __DIR__ . '/../../sft/' . ltrim($p, '/');
                        
                        if (file_exists($pathInCustomer)) {
                            $resolvedPhotos[] = ltrim($p, '/');
                        } else if (file_exists($pathInSales)) {
                            $resolvedPhotos[] = '../sales_pov/' . ltrim($p, '/');
                        } else if (file_exists($pathInSft)) {
                            $resolvedPhotos[] = '../sft/' . ltrim($p, '/');
                        }
                    }
                }
            }

            // Jika tidak ada foto valid dari upload, cocokkan dengan gambar resmi Toyota sesuai nama kendaraan
            if (empty($resolvedPhotos)) {
                $namaLower = strtolower($row['nama_kendaraan']);
                if (strpos($namaLower, 'avanza') !== false) {
                    $resolvedPhotos[] = 'image/mobil/avanza.webp';
                } else if (strpos($namaLower, 'innova') !== false || strpos($namaLower, 'reborn') !== false) {
                    $resolvedPhotos[] = 'image/mobil/innova-reborn.webp';
                } else if (strpos($namaLower, 'zenix') !== false) {
                    $resolvedPhotos[] = 'image/mobil/zenix.webp';
                } else if (strpos($namaLower, 'agya') !== false) {
                    $resolvedPhotos[] = 'image/mobil/agya.webp';
                } else if (strpos($namaLower, 'fortuner') !== false) {
                    $resolvedPhotos[] = 'image/mobil/fortuner.webp';
                } else if (strpos($namaLower, 'calya') !== false) {
                    $resolvedPhotos[] = 'image/mobil/calya.webp';
                } else if (strpos($namaLower, 'rush') !== false) {
                    $resolvedPhotos[] = 'image/mobil/rush.webp';
                } else if (strpos($namaLower, 'veloz') !== false) {
                    $resolvedPhotos[] = 'image/mobil/veloz.webp';
                } else if (strpos($namaLower, 'raize') !== false) {
                    $resolvedPhotos[] = 'image/mobil/raize.webp';
                } else if (strpos($namaLower, 'yaris') !== false) {
                    $resolvedPhotos[] = 'image/mobil/yaris.webp';
                } else if (strpos($namaLower, 'alphard') !== false) {
                    $resolvedPhotos[] = 'image/mobil/alphard.webp';
                } else {
                    $resolvedPhotos[] = 'image/mobil/avanza.webp';
                }
            }

            // Normalisasi harga (jika di DB terinput 150 atau 200, otomatis dikali 1.000.000 menjadi 150.000.000 / 200.000.000 Rupiah)
            $hargaRaw = (float)$row['harga_estimasi'];
            if ($hargaRaw > 0 && $hargaRaw < 10000) {
                $hargaRaw = $hargaRaw * 1000000;
            }

            // Normalisasi objek listing untuk frontend
            $listings[] = [
                'id' => (int)$row['id'],
                'name' => $row['nama_kendaraan'],
                'type' => $row['jenis_type'],
                'year' => (int)$row['tahun'],
                'color' => $row['warna'],
                'transmisi' => strpos(strtolower($row['nama_kendaraan']), 'at') !== false || strpos(strtolower($row['nama_kendaraan']), 'cvt') !== false ? 'Automatic' : 'Manual',
                'mileage' => '20.000 - 50.000',
                'price' => $hargaRaw,
                'location' => $row['lokasi_kecamatan'],
                'desc' => $row['deskripsi_kondisi'],
                'wa' => $row['no_hp'],
                'sales_name' => $row['nama_sales'],
                'photos' => $resolvedPhotos,
                'status' => $row['status'],
                'created_at' => $row['created_at']
            ];
        }
    }

    echo json_encode([
        'ok' => true,
        'status' => 'success',
        'total' => count($listings),
        'data' => $listings
    ]);

} else if ($method === 'POST') {
    // Terima pengajuan mobil bekas baru dari tradein.html
    $inputJSON = file_get_contents('php://input');
    $postData = json_decode($inputJSON, true);

    if (!$postData) {
        $postData = $_POST;
    }

    $sales_id = isset($postData['sales_account_id']) ? (int)$postData['sales_account_id'] : 1;
    $nama = trim($postData['name'] ?? $postData['nama_kendaraan'] ?? '');
    $jenis = trim($postData['type'] ?? $postData['jenis_type'] ?? '');
    $tahun = (int)($postData['year'] ?? $postData['tahun'] ?? 0);
    $warna = trim($postData['color'] ?? $postData['warna'] ?? '');
    $harga = (float)($postData['price'] ?? $postData['harga_estimasi'] ?? 0);
    if ($harga > 0 && $harga < 10000) {
        $harga = $harga * 1000000;
    }
    $lokasi = trim($postData['location'] ?? $postData['lokasi_kecamatan'] ?? '');
    $deskripsi = trim($postData['desc'] ?? $postData['deskripsi_kondisi'] ?? '');
    $wa = trim($postData['wa'] ?? $postData['no_hp'] ?? '');
    $photos = $postData['photos'] ?? [];

    if (empty($nama) || empty($jenis) || $tahun <= 0 || $harga <= 0) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'message' => 'Data tidak lengkap (nama, tipe, tahun, harga wajib diisi).']);
        exit;
    }

    $foto_json = is_array($photos) ? json_encode($photos) : $photos;

    $stmt = $conn->prepare("INSERT INTO tabel_trade_in (sales_account_id, nama_kendaraan, jenis_type, tahun, warna, harga_estimasi, lokasi_kecamatan, deskripsi_kondisi, foto_paths, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Approved')");
    
    if ($stmt) {
        $stmt->bind_param("issisisss", $sales_id, $nama, $jenis, $tahun, $warna, $harga, $lokasi, $deskripsi, $foto_json);
        if ($stmt->execute()) {
            echo json_encode([
                'ok' => true,
                'status' => 'success',
                'message' => 'Data mobil bekas berhasil disimpan ke database!',
                'insert_id' => $stmt->insert_id
            ]);
        } else {
            http_response_code(500);
            echo json_encode(['ok' => false, 'message' => 'Gagal menyimpan ke database: ' . $stmt->error]);
        }
        $stmt->close();
    } else {
        http_response_code(500);
        echo json_encode(['ok' => false, 'message' => 'Gagal menyiapkan query: ' . $conn->error]);
    }
}

$conn->close();
?>
