require('dotenv').config();
const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const pool = require('./db');
const readline = require('readline');
const path = require('path');
const { getAIResponse } = require('./ai');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
    }
});

let qrPrinted = false;

client.on('qr', async (qr) => {
    if (qrPrinted) return;
    qrPrinted = true;
    
    console.log('\n=========================================');
    console.log('PILIHAN 1: SCAN QR CODE DI BAWAH INI');
    console.log('=========================================');
    qrcode.generate(qr, { small: true });
    
    console.log('\n=========================================');
    console.log('PILIHAN 2: GUNAKAN KODE TAUTAN (TANPA SCAN)');
    console.log('=========================================');
    rl.question('Jika ingin pakai Kode Tautan, ketik nomor WA Anda (contoh: 62812xxx) lalu tekan Enter: ', async (phoneNumber) => {
        if (phoneNumber) {
            try {
                const code = await client.requestPairingCode(phoneNumber);
                console.log(`\n>>> KODE TAUTAN ANDA: ${code} <<<`);
                console.log('Buka WA di HP -> Perangkat Tertaut -> Tautkan dengan Nomor Telepon -> Masukkan kode di atas.');
            } catch (err) {
                console.log('Gagal meminta kode tautan. Pastikan nomor benar (gunakan 62...).', err.message);
            }
        }
    });
});

let botStartTime = Math.floor(Date.now() / 1000);

client.on('ready', () => {
    botStartTime = Math.floor(Date.now() / 1000);
    console.log('WhatsApp Bot (Kiara) sudah siap dan terhubung!');
});

// Format Rupiah
const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
};

// --- HELPER FUNCTIONS FOR DATABASE LOGIC ---
async function getKatalogText() {
    try {
        const sql = `
        SELECT 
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
            END as model_name,
            MIN(CAST(pricelist AS UNSIGNED)) as harga_mulai
        FROM pricelist_mobil 
        GROUP BY model_name
        ORDER BY harga_mulai ASC
        `;
        const [rows] = await pool.query(sql);
        
        let replyText = `*KATALOG MOBIL TOYOTA*\n\n_Ketik kode (contoh: *#AGYA*) untuk melihat daftar tipe dan info lengkapnya:_\n\n`;
        rows.forEach((row, index) => {
            const safeCode = row.model_name.replace(/\s+/g, '');
            replyText += `*Toyota ${row.model_name}*\n      Mulai: ${formatRupiah(row.harga_mulai)}\n      Balas: *#${safeCode}*\n\n`;
        });
        replyText += `Ketik *Menu* untuk kembali ke awal.`;
        return replyText;
    } catch (error) {
        console.error(error);
        return 'Maaf, Kiara sedang kesulitan mengakses data Katalog dari server.';
    }
}

async function getPricelistText() {
    try {
        const sql = `
            SELECT 
                order_type, TRIM(model) as model, TRIM(type) as type, TRIM(transmission) as transmisi, pricelist as harga 
            FROM pricelist_mobil 
            ORDER BY CAST(pricelist AS UNSIGNED) ASC 
            LIMIT 20
        `;
        const [rows] = await pool.query(sql);
        let replyText = `*DAFTAR HARGA TOYOTA TERBARU*\n_Menampilkan 20 Tipe Termurah Bulan Ini:_\n\n`;
        rows.forEach((row) => {
            const fullName = `${row.model} ${row.type} ${row.transmisi}`.trim();
            replyText += `*${fullName}*\n      ${formatRupiah(row.harga)}\n      _(Kategori: ${row.order_type || 'Passanger'})_\n\n`;
        });
        replyText += `_(Cek website resmi kami untuk daftar ratusan varian lengkap lainnya)_ \n\nKetik *Menu* untuk kembali.`;
        return replyText;
    } catch (error) {
        console.error(error);
        return 'Maaf, sistem sedang sibuk.';
    }
}

async function getPromoText() {
    try {
        const [rows] = await pool.query("SELECT * FROM m_promo LIMIT 3");
        let replyText = `*PROMO TOYOTA TERBARU*\n\n`;
        if (rows.length > 0) {
            rows.forEach((row) => {
                replyText += `*${row.title}*\n${row.description || ''}\n\n`;
            });
        } else {
            replyText += `Saat ini ada promo DP Ringan mulai 10% dan Gratis Asuransi 2 Tahun!\n\n`;
        }
        replyText += `Ketik *Menu* untuk kembali.`;
        return replyText;
    } catch (error) {
         return `*PROMO TOYOTA TERBARU*\n\n*Promo Akhir Tahun*\nDP Ringan mulai 10% & Gratis Asuransi 2 Tahun.\n\nKetik *Menu* untuk kembali.`;
    }
}

function getSalesText() {
    return `Anda dapat menghubungi Sales Consultant kami langsung di nomor ini untuk konsultasi lebih lanjut terkait pembelian, trade-in, atau test drive. \n\nTerima kasih!`;
}

// --- HELPER FOR LEVEL 2 (VARIANTS) ---
async function getModelVariants(modelCode) {
    try {
        const sql = `
            SELECT id, TRIM(model) as model, TRIM(type) as type, TRIM(transmission) as transmisi, pricelist 
            FROM pricelist_mobil 
            WHERE REPLACE(model, ' ', '') LIKE ?
            ORDER BY CAST(pricelist AS UNSIGNED) ASC
        `;
        const [rows] = await pool.query(sql, [`%${modelCode}%`]);
        
        if (rows.length === 0) return null;
        
        let replyText = `*PILIHAN TIPE TOYOTA ${rows[0].model.toUpperCase()}*\n\n_Ketik kode untuk melihat spesifikasi lengkap & brosur:_\n\n`;
        
        rows.forEach((row, index) => {
            replyText += `*${row.model} ${row.type} ${row.transmisi}*\n      Balas: *#${modelCode}-${index + 1}*\n\n`;
        });
        replyText += `Ketik *Menu* untuk kembali.`;
        return replyText;
    } catch (err) {
        console.error(err);
        return 'Terjadi kesalahan saat memuat tipe mobil.';
    }
}

// --- HELPER FOR LEVEL 3 (DETAILS) ---
async function getVariantDetails(modelCode, index) {
    try {
        const sql = `
            SELECT TRIM(model) as model, TRIM(type) as type, TRIM(transmission) as transmisi, pricelist, additional, accessories 
            FROM pricelist_mobil 
            WHERE REPLACE(model, ' ', '') LIKE ?
            ORDER BY CAST(pricelist AS UNSIGNED) ASC
        `;
        const [rows] = await pool.query(sql, [`%${modelCode}%`]);
        
        if (rows.length === 0 || index < 1 || index > rows.length) return null;
        
        const car = rows[index - 1];
        const fullName = `${car.model} ${car.type} ${car.transmisi}`.trim();
        
        const [brosurRows] = await pool.query(`SELECT pdf_url FROM tabel_brosur WHERE REPLACE(nama, ' ', '') LIKE ? LIMIT 1`, [`%${modelCode}%`]);
        let mediaPath = null;
        let brosurStatus = 'Belum tersedia';
        
        if (brosurRows.length > 0) {
            const relativePath = brosurRows[0].pdf_url;
            mediaPath = path.join(__dirname, relativePath);
            brosurStatus = 'Tersedia (akan dikirimkan sebagai file PDF)';
        }
        
        let replyText = `*SPESIFIKASI LENGKAP*\n\n`;
        replyText += `*Varian:* ${fullName}\n`;
        replyText += `*Harga OTR:* ${formatRupiah(car.pricelist)}\n`;
        replyText += `*Transmisi:* ${car.transmisi}\n\n`;
        
        if (car.additional) replyText += `*Tambahan:* ${car.additional}\n`;
        if (car.accessories) replyText += `*Aksesoris:* ${car.accessories}\n\n`;
        
        replyText += `*Brosur:* ${brosurStatus}\n\n`;
        replyText += `_(Harga dapat berubah sewaktu-waktu)_\n\nKetik *Menu* untuk kembali.`;
        
        return { text: replyText, mediaPath: mediaPath };
    } catch (err) {
        console.error(err);
        return { text: 'Terjadi kesalahan meumat detail mobil.', mediaPath: null };
    }
}

// In-memory Human Takeover tracker: Map<userId, lastSalesReplyTimestamp>
const humanTakeover = new Map();
const TAKEOVER_PAUSE_MINUTES = parseInt(process.env.HUMAN_TAKEOVER_MINUTES || '5', 10);
const TAKEOVER_PAUSE_MS = TAKEOVER_PAUSE_MINUTES * 60 * 1000; // Jeda otomatis (Default: 5 Menit)

// Deteksi saat Sales/Manusia membalas chat secara manual dari HP / WhatsApp Web
client.on('message_create', async msg => {
    // Jika pesan dikirim oleh kita sendiri (fromMe) dan bukan grup
    if (msg.fromMe && msg.to && !msg.to.endsWith('@g.us')) {
        // Catat waktu terakhir Sales membalas
        humanTakeover.set(msg.to, Date.now());
        console.log(`[Human Takeover] Sales membalas manual ke ${msg.to}. AI diistirahatkan selama ${TAKEOVER_PAUSE_MINUTES} menit.`);
    }
});

// --- MESSAGE LISTENER (TEXT) ---
client.on('message', async msg => {
    // 0. ABAIKAN SEMUA PESAN DARI GRUP WHATSAPP
    if (msg.from.endsWith('@g.us') || (msg.id && msg.id.remote && msg.id.remote.endsWith('@g.us')) || msg.isGroupMsg) {
        return;
    }

    // 0b. CEK HUMAN TAKEOVER (Apakah Sales baru saja membalas dalam X menit terakhir?)
    if (humanTakeover.has(msg.from)) {
        const lastSalesReplyTime = humanTakeover.get(msg.from);
        const timePassed = Date.now() - lastSalesReplyTime;

        if (timePassed < TAKEOVER_PAUSE_MS) {
            const minutesLeft = Math.ceil((TAKEOVER_PAUSE_MS - timePassed) / 60000);
            console.log(`[Human Takeover Aktif] Sales baru membalas ${Math.floor(timePassed / 1000)}s lalu. AI diam (sisa jeda: ${minutesLeft}m).`);
            return;
        } else {
            // Sudah lewat dari batas jeda (misal 5 menit) tanpa balasan Sales, AI Kiara kembali mengambil alih!
            console.log(`[AI Takeover Kembali] Sales tidak membalas selama >${TAKEOVER_PAUSE_MINUTES} menit. AI Kiara mengambil alih kembali untuk ${msg.from}.`);
            humanTakeover.delete(msg.from);
        }
    }

    // 1. Abaikan pesan lama yang masuk sebelum bot dinyalakan (riwayat sync WhatsApp)
    if (msg.timestamp && msg.timestamp < botStartTime) {
        return;
    }

    const text = msg.body ? msg.body.toLowerCase().trim() : '';
    if (!text) return;

    // Cek hashtag (Sistem Kode Pintar Level 2 & 3)
    if (text.startsWith('#')) {
        const code = text.substring(1).toUpperCase();
        
        // Level 3 (#AGYA-1)
        if (code.includes('-')) {
            const parts = code.split('-');
            const modelCode = parts[0];
            const typeIndex = parseInt(parts[1], 10);
            
            const result = await getVariantDetails(modelCode, typeIndex);
            if (result) {
                await msg.reply(result.text);
                if (result.mediaPath) {
                    try {
                        const media = MessageMedia.fromFilePath(result.mediaPath);
                        await client.sendMessage(msg.from, media, { sendMediaAsDocument: true });
                    } catch (mediaErr) {
                        console.error('Failed to send media:', mediaErr);
                        await client.sendMessage(msg.from, '_(Maaf, file brosur gagal dimuat dari server)_');
                    }
                }
            } else {
                await msg.reply('Maaf, kode tipe mobil tidak ditemukan. Silakan cek kembali.');
            }
            return;
        } 
        // Level 2 (#AGYA)
        else {
            const variants = await getModelVariants(code);
            if (variants) await msg.reply(variants);
            else await msg.reply('Maaf, kode model mobil tidak ditemukan. Silakan ketik *1* untuk melihat Katalog.');
            return;
        }
    }

    // MENU UTAMA KAKU (Deteksi Angka / Perintah Eksplisit)
    if (text === 'menu' || text === 'p' || text === 'ping') {
        const menuMessage = `*Halo! Saya Kiara, Asisten Virtual Tunas Toyota.* 😊\n\nKetik angka pilihan di bawah ini atau *tanyakan langsung apa saja* kepada Kiara:\n\n*1.* Katalog Mobil\n*2.* Cek Harga Terbaru\n*3.* Promo Terbaru\n*4.* Bantuan Sales & Trade-In\n*5.* Layanan Komplain`;
        await msg.reply(menuMessage);
    }
    // 1. Katalog Mobil
    else if (text === '1') {
        await msg.reply(await getKatalogText());
    }
    // 2. Cek Harga
    else if (text === '2') {
        await msg.reply(await getPricelistText());
    }
    // 3. Promo Terbaru
    else if (text === '3') {
        await msg.reply(await getPromoText());
    }
    // 4. Bantuan Sales
    else if (text === '4') {
        await msg.reply(getSalesText());
    }
    // 5. Komplain Pelanggan
    else if (text === '5') {
        const form = `*LAYANAN KOMPLAIN PELANGGAN*\n\nMohon maaf atas ketidaknyamanan yang Anda alami. Agar Kiara bisa segera memproses keluhan Anda, silakan *Copy* dan lengkapi data di bawah ini lalu kirimkan kembali:\n\n--- COPY DARI SINI ---\n*Nama Lengkap:* \n*No. Polisi/Tipe Mobil:* \n*Keluhan Anda:* \n--- SAMPAI SINI ---`;
        await msg.reply(form);
    }
    // Mendeteksi jika pelanggan membalas dengan form yang sudah diisi
    else if (text.includes('nama lengkap:') && text.includes('keluhan anda:')) {
        const balasan = `Terima kasih! 🙏\n\nLaporan komplain Anda telah Kiara terima dan langsung diteruskan ke tim terkait (Customer Relation). Tim kami akan segera menindaklanjuti keluhan Anda secepatnya.\n\nMohon ditunggu ya! Jika ada informasi tambahan, Anda bisa langsung membalas chat ini.`;
        await msg.reply(balasan);
    }
    // Permintaan khusus ke tim CRC (Customer Relation Center)
    else if (text === 'crc') {
        const crcMessage = `Baik, mohon tunggu sebentar ya. 🙏\n\nChat Anda saat ini sedang dialihkan ke tim *Customer Relation Center (CRC)* Tunas Toyota. Agen kami mebalas pesan Anda pada jam operasional (08:00 - 17:00).\n\nTerima kasih atas kesabarannya!`;
        await msg.reply(crcMessage);
    }
    // CEKERDASAN ARTIFISIAL (AI KIARA): Hanya jawab pesan personal yang relevan dengan pertanyaan/customer
    else {
        // Kata kunci otomotif/customer untuk memfilter agar tidak membalas chat pribadi teman/keluarga acak
        const customerKeywords = [
            'toyota', 'agya', 'avanza', 'innova', 'calya', 'rush', 'fortuner', 'zenix', 
            'reborn', 'veloz', 'yaris', 'alphard', 'hilux', 'hiace', 'camry', 'corolla', 
            'raize', 'vellfire', 'harga', 'promo', 'kredit', 'sales', 'beli', 'unit', 
            'brosur', 'servis', 'trade in', 'tradein', 'dp', 'cicilan', 'angsuran', 
            'tunas', 'otr', 'simulasi', 'dealer', 'showroom', 'spesifikasi', 'fitur', 
            'diskon', 'cash', 'tukar tambah', 'test drive', 'testdrive', 'katalog', 'kiara', 'bot'
        ];

        const isCustomerIntent = customerKeywords.some(keyword => text.includes(keyword));

        // Hanya proses AI jika mengandung kata kunci customer / pertanyaan seputar sales/servis Toyota
        if (isCustomerIntent) {
            try {
                // Indikator mengetik (typing status)
                msg.getChat().then(c => { if (c && c.sendStateTyping) c.sendStateTyping(); }).catch(() => {});

                // Dapatkan respon dari AI
                const aiReply = await getAIResponse(msg.from, msg.body);
                await msg.reply(aiReply);
            } catch (aiErr) {
                console.error('[AI Handler Error]:', aiErr);
            }
        } else {
            console.log(`[Pesan Diabaikan]: Chat dari ${msg.from} bukan pertanyaan customer ("${msg.body}")`);
        }
    }
});

client.initialize();
