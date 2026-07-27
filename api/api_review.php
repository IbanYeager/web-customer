<?php
/**
 * API Review / Ulasan Pelanggan
 * Tunas Toyota Kiaracondong
 */
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'koneksi.php';

// Buat direktori upload jika belum ada
$uploadDir = __DIR__ . '/../uploads/reviews/';
if (!file_exists($uploadDir)) {
    @mkdir($uploadDir, 0777, true);
}

// Buat tabel jika belum ada
$sqlTable = "CREATE TABLE IF NOT EXISTS tabel_review (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    subtitle VARCHAR(150) NULL,
    rating DECIMAL(3,1) NOT NULL DEFAULT 5.0,
    ulasan TEXT NOT NULL,
    foto_url VARCHAR(255) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;";
$conn->query($sqlTable);

// ── GET: Ambil Semua Review ──
if ($method === 'GET') {
    // Auto-seed data dummy jika tabel kurang dari 8 review
    $checkRes = $conn->query("SELECT COUNT(*) AS total FROM tabel_review");
    $totalRows = 0;
    if ($checkRes && $row = $checkRes->fetch_assoc()) {
        $totalRows = (int)$row['total'];
    }

    if ($totalRows < 8) {
        $defaultReviews = [
            [
                'nama' => 'Budi Santoso',
                'subtitle' => 'Innova Zenix V Hybrid',
                'rating' => 5.0,
                'ulasan' => 'Mantap euy salesnya ramah pisan, Kang Erick ngebantu banget dari pengajuan berkas ampe unit Zenix dikirim ke rumah pas 3 hari. Bonus kaca film ama karpetnya juga komplit. Hatur nuhun Tunas Toyota Kircon!'
            ],
            [
                'nama' => 'Siti Aminah',
                'subtitle' => 'Tukar Tambah Avanza ke Veloz',
                'rating' => 4.5,
                'ulasan' => 'Niatnya cuma mau tanya2 promo trade in Avanza lama, malah kepikat penawaran harga tukar tambah dari Mas Galih yang lumayan tinggi dibanding tempat lain. Prosesnya ga ribet walau nunggu pengurusan berkas agak ramai pas weekend. Sukses terus!'
            ],
            [
                'nama' => 'Rizky Aditya',
                'subtitle' => 'Service Berkala Yaris Cross',
                'rating' => 5.0,
                'ulasan' => 'Pertama kali servis berkala di sini via booking web. Pas dateng gaperlu antri lama, pengerjaan cepet dan mekaniknya jelasin detail kondisi oli ama rem. Ruang tunggu nyaman dingin gratis kopi juga 👍'
            ],
            [
                'nama' => 'Ahmad Dahlan',
                'subtitle' => 'Fortuner 2.8 VRZ',
                'rating' => 5.0,
                'ulasan' => 'Proses kredit Fortuner di sini paling gercep dibantu Pak Deni A. Data dibantu sampe approve leasing cuma 2 hari. Unit dateng mulus kinclong. Recomended lah dealer kiaracondong.'
            ],
            [
                'nama' => 'Dewi Kartika',
                'subtitle' => 'Raize 1.0 Turbo G',
                'rating' => 5.0,
                'ulasan' => 'Mobil pertama akuuu 🥳 Mba Rahma salesnya sabar bgt ngejelasin fitur2 Raize pas test drive. STNK ama plat nomer juga terbit sesuai janji. Makasih banyak yaaa'
            ],
            [
                'nama' => 'Hendra Wijaya',
                'subtitle' => 'Service & Cat Body Repair',
                'rating' => 4.0,
                'ulasan' => 'Servis rutin plus benerin bemper lecet beres dalam 3 hari. Hasil pengerjaan cat nya rapi ga belang. Cuma pas ambil unit antrian kasir agak padat aja pas jam makan siang, sisanya ok bgt.'
            ],
            [
                'nama' => 'Melani Putri',
                'subtitle' => 'Agya GR Sport',
                'rating' => 4.5,
                'ulasan' => 'Awalnya ragu bisa acc kredit karena pas-pasan, tp Kang Deno pinter nyarikan solusi DP & angsuran yg pas dikantong. Sekarang udah bisa bawa Agya jalan-jalan 😁'
            ],
            [
                'nama' => 'Agus Setiawan',
                'subtitle' => 'Service Berkala Rush',
                'rating' => 5.0,
                'ulasan' => 'Servis berkala 20ribu km lancar jaya. Dibantu Mba Indah ramah dan komunikatif jelasin estimasi biaya sebelum dikerjain. Tempatnya bersih & teratur.'
            ],
            [
                'nama' => 'Farhan Ramadhan',
                'subtitle' => 'Pembelian Fleet Hilux',
                'rating' => 5.0,
                'ulasan' => 'Beli 2 unit Hilux buat operasional kantor, pengurusan faktur ama surat-surat lancar jaya dibantu Mas Reza sales fleet. Mantap profesional bgt.'
            ],
            [
                'nama' => 'Maya Salsabila',
                'subtitle' => 'Veloz Q CVT',
                'rating' => 4.5,
                'ulasan' => 'Pelayanan dari awal dateng ke showroom kircon dibantu Kang Gugum sampe serah terima mobil memuaskan bgt. Diskon OTR nya paling jos dibanding dealer lain di Bandung.'
            ],
            [
                'nama' => 'Andi Pratama',
                'subtitle' => 'Calya G MT',
                'rating' => 4.0,
                'ulasan' => 'Ambil Calya buat taksi online, dibantu Mba Luvita kredit cepat & angsuran terjangkau. Proses STNK agak nunggu beberapa hari krn samsat ramai tp pelayanan sales tetep komunikatif.'
            ],
            [
                'nama' => 'Dian Lestari',
                'subtitle' => 'Yaris Cross Hybrid',
                'rating' => 5.0,
                'ulasan' => 'Suka banget pelayanannya Mas Fadil, respon WA cepet walaupun udah malem tetep dijawab ramah. Unit Yaris Cross dikirim sesuai estimasi bonusnya komplit!'
            ]
        ];

        $stmtSeed = $conn->prepare("INSERT INTO tabel_review (nama, subtitle, rating, ulasan) VALUES (?, ?, ?, ?)");
        foreach ($defaultReviews as $dr) {
            $stmtSeed->bind_param("ssds", $dr['nama'], $dr['subtitle'], $dr['rating'], $dr['ulasan']);
            $stmtSeed->execute();
        }
        $stmtSeed->close();
    }

    $res = $conn->query("SELECT * FROM tabel_review ORDER BY id DESC");
    $data = [];
    if ($res && $res->num_rows > 0) {
        while ($row = $res->fetch_assoc()) {
            $data[] = [
                'id' => (int)$row['id'],
                'nama' => $row['nama'],
                'subtitle' => $row['subtitle'] ?? 'Pelanggan Setia',
                'rating' => (float)$row['rating'],
                'ulasan' => $row['ulasan'],
                'created_at' => $row['created_at']
            ];
        }
    }

    $avgRating = 5.0;
    if (count($data) > 0) {
        $sum = array_sum(array_column($data, 'rating'));
        $avgRating = round($sum / count($data), 1);
    }

    echo json_encode([
        'ok' => true,
        'total' => count($data),
        'avg_rating' => $avgRating,
        'data' => $data
    ]);
    exit();
}

// ── POST: Tambah Review Baru ──
if ($method === 'POST') {
    $nama = trim($_POST['nama'] ?? $_POST['revNama'] ?? '');
    $subtitle = trim($_POST['subtitle'] ?? $_POST['revSubtitle'] ?? 'Pelanggan Setia');
    $rating = (int)($_POST['rating'] ?? $_POST['revRating'] ?? 5);
    $ulasan = trim($_POST['ulasan'] ?? $_POST['revUlasan'] ?? '');

    if (empty($nama) || empty($ulasan)) {
        echo json_encode(['ok' => false, 'message' => 'Nama dan ulasan wajib diisi!']);
        exit();
    }

    if ($rating < 1) $rating = 1;
    if ($rating > 5) $rating = 5;

    $fotoUrl = '';

    // Handle Upload Foto
    if (isset($_FILES['foto']) && $_FILES['foto']['error'] === UPLOAD_ERR_OK) {
        $fileTmp = $_FILES['foto']['tmp_name'];
        $fileName = $_FILES['foto']['name'];
        $ext = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
        $allowed = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

        if (in_array($ext, $allowed)) {
            $newFileName = 'rev_' . time() . '_' . substr(md5(uniqid()), 0, 6) . '.' . $ext;
            $targetPath = $uploadDir . $newFileName;
            if (move_uploaded_file($fileTmp, $targetPath)) {
                $fotoUrl = 'uploads/reviews/' . $newFileName;
            }
        }
    }

    $stmt = $conn->prepare("INSERT INTO tabel_review (nama, subtitle, rating, ulasan, foto_url) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("ssiss", $nama, $subtitle, $rating, $ulasan, $fotoUrl);

    if ($stmt->execute()) {
        $newId = $stmt->insert_id;
        echo json_encode([
            'ok' => true,
            'message' => 'Terima kasih! Ulasan Anda berhasil dipublikasikan.',
            'data' => [
                'id' => $newId,
                'nama' => $nama,
                'subtitle' => $subtitle,
                'rating' => $rating,
                'ulasan' => $ulasan,
                'foto' => $fotoUrl,
                'created_at' => date('Y-m-d H:i:s')
            ]
        ]);
    } else {
        echo json_encode(['ok' => false, 'message' => 'Gagal menyimpan ulasan ke database.']);
    }
    $stmt->close();
    $conn->close();
    exit();
}
