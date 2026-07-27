<?php
// Set header agar output dibaca sebagai JSON dan mengizinkan request API
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");

// Panggil koneksi database
require_once 'koneksi.php';

$dataMobil = [];
$sql = "SELECT * FROM pricelist_mobil 
        WHERE NOT (model LIKE '%AGYA%' AND CAST(pricelist AS UNSIGNED) < 190000000)
        AND NOT (model LIKE '%AVANZA%' AND CAST(pricelist AS UNSIGNED) < 230000000)
        AND NOT (model LIKE '%CALYA%' AND CAST(pricelist AS UNSIGNED) < 170000000)
        ORDER BY order_type ASC, model ASC, type ASC";
$result = $conn->query($sql);

if ($result && $result->num_rows > 0) {
    // Aggregate baris dengan order_type, model, dan type yang sama
    $aggregated = [];
    
    while ($row = $result->fetch_assoc()) {
        $order_type = trim($row['order_type'] ?? '');
        $model = trim($row['model'] ?? '');
        $type = trim($row['type'] ?? '');
        
        $key = $order_type . '|' . $model . '|' . $type;
        
        if (!isset($aggregated[$key])) {
            $aggregated[$key] = [
                'order_type' => $order_type,
                'model' => $model,
                'type' => $type,
                'harga_mt' => 0,
                'harga_at' => 0,
                'kode_tipe_mt' => '',
                'kode_tipe_at' => '',
                'gambar' => isset($row['gambar']) ? $row['gambar'] : ''
            ];
        }
        
        $trans = trim($row['transmission'] ?? '');
        $price = (int)$row['pricelist'];
        $kode_tipe = trim($row['kode_tipe'] ?? '');
        
        if (strtoupper($trans) === 'M/T' || strtoupper($trans) === 'MT') {
            if ($aggregated[$key]['harga_mt'] == 0 || $price == 206500000 || $price == 212700000) {
                $aggregated[$key]['harga_mt'] = $price;
                $aggregated[$key]['kode_tipe_mt'] = $kode_tipe;
            }
        } else if (strtoupper($trans) === 'A/T' || strtoupper($trans) === 'AT' || strtoupper($trans) === 'CVT') {
            if ($aggregated[$key]['harga_at'] == 0 || $price == 206500000) {
                $aggregated[$key]['harga_at'] = $price;
                $aggregated[$key]['kode_tipe_at'] = $kode_tipe;
            }
        } else {
            if ($aggregated[$key]['harga_mt'] == 0) {
                $aggregated[$key]['harga_mt'] = $price;
                $aggregated[$key]['kode_tipe_mt'] = $kode_tipe;
            }
        }
    }
    
    foreach ($aggregated as $key => $item) {
        $h_mt = $item['harga_mt'];
        $h_at = $item['harga_at'];
        $harga_mulai = 0;
        
        if ($h_mt > 0 && $h_at > 0) {
            $harga_mulai = min($h_mt, $h_at);
        } else if ($h_mt > 0) {
            $harga_mulai = $h_mt;
        } else if ($h_at > 0) {
            $harga_mulai = $h_at;
        }

        // Logika Gambar (Otomatis deteksi dari nama model)
        $modelClean = strtolower(trim($item['model']));
        // Ubah spasi dan karakter non-alfanumerik menjadi tanda strip (-)
        $modelClean = preg_replace('/[^a-z0-9]+/', '-', $modelClean); 
        
        $pathUrl = "../sales_pov/assets/img/mobil/" . $modelClean . ".webp";

        if (!empty($item['gambar'])) {
            $urlGambar = "../sales_pov/assets/img/mobil/" . $item['gambar'];
        } else {
            $urlGambar = $pathUrl;
        }

        $dataMobil[] = [
            "kategori_order" => $item['order_type'],
            "model"          => $item['model'],
            "tipe_paket"     => $item['type'],
            "nama"           => $item['model'] . " " . $item['type'],
            "tipe"           => $item['model'],
            "harga_mt"       => $h_mt,
            "harga_at"       => $h_at,
            "kode_tipe_mt"   => $item['kode_tipe_mt'],
            "kode_tipe_at"   => $item['kode_tipe_at'],
            "harga"          => $harga_mulai,
            "img"            => $urlGambar
        ];
    }
}

$conn->close();

echo json_encode([
    "ok"   => true,
    "data" => $dataMobil
]);
?>
