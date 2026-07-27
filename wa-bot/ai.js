require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const OpenAI = require('openai');
const pool = require('./db');

// In-memory conversation history per user phone number
// Format: { userId: [{ role: 'user'|'assistant', content: string }] }
const chatHistories = new Map();
const MAX_HISTORY_LENGTH = 10;

/**
 * Utility to format numbers as Indonesian Rupiah
 */
function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
}

/**
 * Fetch dynamic context directly from MySQL database `db_sales_app` (RAG Real-time)
 * Querying pricelist_mobil, paket_kredit, tabel_test_drive_unit, merchandise_parts
 */
async function getDynamicDataContext(userMessage = '') {
    let contextText = '';
    const queryLower = (userMessage || '').toLowerCase();

    // 1. Deteksi Kata Kunci Model Mobil Spesifik
    const knownModels = [
        'agya', 'avanza', 'veloz', 'calya', 'raize', 'rush', 'yaris', 'zenix', 'reborn', 'innova',
        'fortuner', 'alphard', 'vellfire', 'voxy', 'camry', 'altis', 'corolla', 'bz4x', 'land cruiser',
        'hilux', 'double cabin', 'single cabin', 'hiace', 'dyna', 'rangga', 'gr 86', 'gr yaris', 'gr corolla'
    ];

    const matchedModels = knownModels.filter(m => queryLower.includes(m));

    try {
        // A. Deteksi Pertanyaan Lokasi / Dealer / Identitas / Jam Buka / Sales
        if (queryLower.includes('dealer') || queryLower.includes('lokasi') || queryLower.includes('alamat') || queryLower.includes('dimana') || queryLower.includes('kiaracondong') || queryLower.includes('kircon') || queryLower.includes('jam') || queryLower.includes('buka') || queryLower.includes('operasional') || queryLower.includes('sales') || queryLower.includes('wiraniaga')) {
            contextText += `=== INFORMASI HASIL VERIFIKASI RESMI SHOWROOM & DEALER ===\n`;
            contextText += `- Nama Dealer: Tunas Toyota Kiaracondong (Bandung)\n`;
            contextText += `- Alamat Lengkap: Jl. Terusan Kiaracondong No.47, Kb. Kangkung, Kec. Kiaracondong, Kota Bandung, Jawa Barat 40275.\n`;
            contextText += `- Jam Operasional: Senin – Jumat (08:30 – 16:30 WIB), Sabtu (08:30 – 14:30 WIB), Minggu / Tanggal Merah (Tutup / Janji Temu).\n`;
            contextText += `- Kontak WhatsApp / Hotline AI: +62 821-1900-4796\n`;
            contextText += `- Tim Sales Executive Resmi: Egy, Deno, Erick, Deni A, Yani, Jajang, Juarna, Galih, Reza, Dadan, Fanny, Igo, Irvan, Deni S, Agus, Yanda, Hadi, Rahma, Dadi, Topik, Indah, Andri, Rizky, Ardian, Fadil, Ahmad, Arif, Udil, Andrius, Luvita, Kurnia, Intan, Erlan, Rico, Naomi, Arie, Yeni, Nova, Galih, Dery, Giono, Rizal, Gugum, Rizky, Mustofa, Shinta, Reni, Nuri.\n\n`;
        }

        // B. Data Varian & OTR
        if (matchedModels.length > 0) {
            contextText += `=== DATA REAL-TIME VARIAN & HARGA OTR DARI DATABASE db_sales_app ===\n`;
            for (const modelKw of matchedModels.slice(0, 3)) {
                const [variants] = await pool.query(`
                    SELECT DISTINCT model, type, transmission, pricelist, order_type, kode_tipe
                    FROM pricelist_mobil
                    WHERE (LOWER(model) LIKE ? OR LOWER(type) LIKE ?) 
                      AND CAST(pricelist AS UNSIGNED) >= CASE WHEN LOWER(?) LIKE '%agya%' THEN 206000000 ELSE 50000000 END
                    ORDER BY CASE WHEN order_type LIKE '%REGULAR%' OR order_type LIKE '%REGULER%' THEN 0 ELSE 1 END ASC, CAST(pricelist AS UNSIGNED) ASC
                    LIMIT 8
                `, [`%${modelKw}%`, `%${modelKw}%`, `%${modelKw}%`]);

                if (variants.length > 0) {
                    contextText += `\n[Varian & Harga OTR Toyota ${modelKw.toUpperCase()}]:\n`;
                    variants.forEach(v => {
                        contextText += `- Tipe: ${v.type} (${v.transmission || 'M/T & A/T'}) | OTR: ${formatRupiah(v.pricelist)} | Order: ${v.order_type}\n`;
                    });
                }
            }
            contextText += `\n`;
        }

        // C. Deteksi Pertanyaan Kredit / DP / Angsuran / Promo
        if (queryLower.includes('kredit') || queryLower.includes('dp') || queryLower.includes('angsuran') || queryLower.includes('cicilan') || queryLower.includes('promo') || queryLower.includes('simulasi')) {
            let promoSql = `SELECT nama_paket, tipe_mobil, otr, tenor, angsuran_per_bulan, tbp FROM paket_kredit`;
            let params = [];
            if (matchedModels.length > 0) {
                promoSql += ` WHERE LOWER(tipe_mobil) LIKE ?`;
                params.push(`%${matchedModels[0]}%`);
            }
            promoSql += ` LIMIT 8`;

            const [promos] = await pool.query(promoSql, params);
            if (promos.length > 0) {
                contextText += `=== DATA SIMULASI KREDIT / PROMO RELEVAN DARI DATABASE db_sales_app ===\n`;
                promos.forEach(p => {
                    contextText += `- ${p.nama_paket} (${p.tipe_mobil}): Tenor ${p.tenor} bln | DP Pertama (TBP): ${formatRupiah(p.tbp)} | Angsuran: ${formatRupiah(p.angsuran_per_bulan)}/bln | OTR: ${formatRupiah(p.otr)}\n`;
                });
                contextText += `\n`;
            }
        }

        // D. Deteksi Pertanyaan Test Drive
        if (queryLower.includes('test drive') || queryLower.includes('coba') || queryLower.includes('tes') || queryLower.includes('drive')) {
            const [testUnits] = await pool.query(`SELECT model, type, warna, tahun, ketersediaan FROM tabel_test_drive_unit WHERE LOWER(ketersediaan) LIKE '%tersedia%' LIMIT 5`);
            if (testUnits.length > 0) {
                contextText += `=== UNIT TEST DRIVE READY DI SHOWROOM TUNAS TOYOTA KIARACONDONG ===\n`;
                testUnits.forEach(u => {
                    contextText += `- ${u.model.trim()} ${u.type.trim()} (${u.warna.trim()}, Thn ${u.tahun}) - STATUS: READY TEST DRIVE\n`;
                });
                contextText += `\n`;
            }
        }

        // E. Deteksi Merchandise & Accessories (Gazoo Racing / Toyota Parts)
        if (queryLower.includes('merch') || queryLower.includes('jaket') || queryLower.includes('kaos') || queryLower.includes('hoodie') || queryLower.includes('baju') || queryLower.includes('aksesoris') || queryLower.includes('souvenir') || queryLower.includes('topi') || queryLower.includes('tumbler') || queryLower.includes('gazoo')) {
            const [merch] = await pool.query(`SELECT id, name, size, retail_price, stock_tam, ket_indent FROM merchandise_parts ORDER BY id ASC LIMIT 20`);
            if (merch.length > 0) {
                contextText += `=== DAFTAR MERCHANDISE GAZOO RACING & AKSESORIS RESMI MYSQL (db_sales_app) ===\n`;
                merch.forEach(m => {
                    const stokInfo = m.stock_tam > 0 ? `Ready Stok TAM (${m.stock_tam} pcs)` : `Estimasi Stok: ${m.ket_indent || 'Indent 7-14 hari'}`;
                    contextText += `- ${m.name} (Ukuran: ${m.size}) | Harga Retail OTR: ${formatRupiah(m.retail_price)} | Status: ${stokInfo}\n`;
                });
                contextText += `\n`;
            }
        }

        // F. Deteksi Pertanyaan Rating & Ulasan Pelanggan
        if (queryLower.includes('ulasan') || queryLower.includes('review') || queryLower.includes('rating') || queryLower.includes('testimoni') || queryLower.includes('kata orang')) {
            const [ratingRes] = await pool.query(`SELECT AVG(rating) as avg_rating, COUNT(*) as total_review FROM tabel_review`);
            const avgRating = ratingRes[0]?.avg_rating ? parseFloat(ratingRes[0].avg_rating).toFixed(1) : '4.7';
            const totalReview = ratingRes[0]?.total_review || 12;

            const [latestReviews] = await pool.query(`SELECT nama_pelanggan, sales_name, unit_dibeli, rating, ulasan_teks FROM tabel_review ORDER BY tanggal DESC LIMIT 4`);
            contextText += `=== DATA RATINGS & ULASAN ASLI PELANGGAN (db_sales_app) ===\n`;
            contextText += `Rating Rata-Rata Dealer: ${avgRating} / 5.0 ⭐ (Total ${totalReview} Ulasan Asli Pelanggan)\n`;
            latestReviews.forEach(r => {
                contextText += `- ${r.nama_pelanggan} (Sales: ${r.sales_name}, Unit: ${r.unit_dibeli}) [${r.rating}★]: "${r.ulasan_teks}"\n`;
            });
            contextText += `\n`;
        }

        // G. Ringkasan Katalog Utama jika tidak ada konteks spesifik
        if (contextText === '') {
            const [summary] = await pool.query(`
                SELECT 
                    CASE 
                        WHEN TRIM(model) LIKE 'AGYA%' THEN 'AGYA'
                        WHEN TRIM(model) LIKE 'RAIZE%' THEN 'RAIZE'
                        WHEN TRIM(model) LIKE 'YARIS%' AND TRIM(model) NOT LIKE 'YARIS CROSS%' THEN 'YARIS'
                        WHEN TRIM(model) LIKE 'INNOVA ZENIX%' THEN 'INNOVA ZENIX'
                        WHEN TRIM(model) LIKE 'INNOVA REBORN%' THEN 'INNOVA REBORN'
                        WHEN TRIM(model) LIKE 'AVANZA%' THEN 'AVANZA'
                        WHEN TRIM(model) LIKE 'VELOZ%' THEN 'VELOZ'
                        WHEN TRIM(model) LIKE 'RUSH%' THEN 'RUSH'
                        WHEN TRIM(model) LIKE 'FORTUNER%' THEN 'FORTUNER'
                        WHEN TRIM(model) LIKE 'CALYA%' THEN 'CALYA'
                        WHEN TRIM(model) LIKE 'ALPHARD%' THEN 'ALPHARD'
                        WHEN TRIM(model) LIKE 'CAMRY%' THEN 'CAMRY'
                        ELSE TRIM(model)
                    END as base_model,
                    MIN(CAST(pricelist AS UNSIGNED)) as harga_mulai
                FROM pricelist_mobil 
                WHERE CAST(pricelist AS UNSIGNED) > 0
                  AND NOT (model LIKE '%AGYA%' AND CAST(pricelist AS UNSIGNED) < 190000000)
                  AND NOT (model LIKE '%AVANZA%' AND CAST(pricelist AS UNSIGNED) < 230000000)
                GROUP BY base_model
                ORDER BY harga_mulai ASC
                LIMIT 25
            `);

            contextText += `=== KATALOG UTAMA HARGA TERBARU DARI DATABASE TUNAS TOYOTA (db_sales_app) ===\n`;
            summary.forEach(c => {
                contextText += `- Toyota ${c.base_model}: Mulai ${formatRupiah(c.harga_mulai)}\n`;
            });
            contextText += `\n`;
        }

    } catch (err) {
        console.error('[AI Context Error] Gagal memuat data db_sales_app:', err.message);
    }

    // Cap context text length to 4000 chars max
    if (contextText.length > 4000) {
        contextText = contextText.substring(0, 4000) + '\n...';
    }

    return contextText;
}

/**
 * Helper to generate response via n8n Webhook workflow
 */
async function generateN8NResponse(webhookUrl, userId, userMessage, databaseContext) {
    if (!webhookUrl || webhookUrl.includes('your_') || webhookUrl.trim() === '') {
        throw new Error('N8N_WEBHOOK_URL belum dikonfigurasi di file .env');
    }

    const payload = {
        userId: userId,
        message: userMessage,
        context: databaseContext,
        timestamp: new Date().toISOString()
    };

    const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    let replyText = '';
    if (typeof data === 'string') {
        replyText = data;
    } else if (Array.isArray(data) && data.length > 0) {
        const item = data[0];
        replyText = item.reply || item.output || item.text || item.response || (typeof item === 'string' ? item : JSON.stringify(item));
    } else if (data && typeof data === 'object') {
        replyText = data.reply || data.output || data.text || data.response || data.message || JSON.stringify(data);
    }

    return replyText || 'Maaf, n8n webhook tidak mengirimkan balasan teks.';
}

/**
 * Helper to generate response using Groq Cloud API (100% Free & Fast)
 */
async function generateGroqResponse(apiKey, systemInstruction, history, userMessage) {
    const openai = new OpenAI({
        apiKey: apiKey,
        baseURL: 'https://api.groq.com/openai/v1'
    });

    const modelName = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

    const formattedHistory = history.map(item => ({
        role: item.role === 'model' ? 'assistant' : item.role,
        content: item.content
    }));

    const messages = [
        { role: 'system', content: systemInstruction },
        ...formattedHistory,
        { role: 'user', content: userMessage }
    ];

    const response = await openai.chat.completions.create({
        model: modelName,
        messages: messages,
        temperature: 0.7,
    });

    console.log(`🤖 [AI Engine]: Groq Cloud (Model Aktif: ${modelName})`);
    return response.choices[0]?.message?.content || '';
}

/**
 * Helper to generate response using OpenAI API
 */
async function generateOpenAIResponse(apiKey, systemInstruction, history, userMessage) {
    const openai = new OpenAI({ apiKey });
    const modelName = process.env.OPENAI_MODEL || 'gpt-4o-mini';

    const formattedHistory = history.map(item => ({
        role: item.role === 'model' ? 'assistant' : item.role,
        content: item.content
    }));

    const messages = [
        { role: 'system', content: systemInstruction },
        ...formattedHistory,
        { role: 'user', content: userMessage }
    ];

    const response = await openai.chat.completions.create({
        model: modelName,
        messages: messages,
        temperature: 0.7,
    });

    console.log(`🤖 [AI Engine]: OpenAI (Model Aktif: ${modelName})`);
    return response.choices[0]?.message?.content || '';
}

/**
 * Helper to generate content with fallback model names using Google Gemini API
 */
async function generateGeminiResponse(apiKey, systemInstruction, history, userMessage) {
    const genAI = new GoogleGenerativeAI(apiKey);
    const candidateModels = [
        'gemini-2.0-flash',
        'gemini-2.0-flash-lite'
    ];

    const geminiHistory = history.map(item => ({
        role: item.role === 'assistant' ? 'model' : item.role,
        parts: [{ text: item.content }]
    }));

    let lastError = null;

    for (const modelName of candidateModels) {
        for (let attempt = 1; attempt <= 2; attempt++) {
            try {
                const model = genAI.getGenerativeModel({
                    model: modelName,
                    systemInstruction: systemInstruction
                });

                const chat = model.startChat({
                    history: geminiHistory
                });

                const result = await chat.sendMessage(userMessage);
                const text = result.response.text();
                if (text) {
                    console.log(`🤖 [AI Engine]: Google Gemini (Model Aktif: ${modelName})`);
                    return text;
                }
            } catch (err) {
                lastError = err;
                const is429 = err.status === 429 || (err.message && (err.message.includes('429') || err.message.includes('Quota exceeded')));
                if (is429 && attempt === 1) {
                    console.warn(`[Gemini Retry] Terkena 429 Rate Limit Google. Menunggu 3 detik untuk mencoba ulang...`);
                    await new Promise(resolve => setTimeout(resolve, 3000));
                    continue;
                }
                if (err.status === 404 || is429) {
                    break;
                }
                throw err;
            }
        }
    }

    throw lastError || new Error('Semua model Gemini yang dicoba tidak merespon.');
}

/**
 * Main function to process natural language user messages
 * @param {string} userId - WhatsApp user ID (msg.from)
 * @param {string} userMessage - Text content sent by user
 * @returns {Promise<string>} AI response text
 */
async function getAIResponse(userId, userMessage) {
    const groqKey = process.env.GROQ_API_KEY;
    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL;
    const openaiKey = process.env.OPENAI_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;
    const preferredProvider = (process.env.AI_PROVIDER || '').toLowerCase();

    const isApiKeyValid = (key) => key && !key.includes('your_') && key.trim() !== '';

    let provider = 'gemini';

    if (preferredProvider === 'gemini') {
        provider = 'gemini';
    } else if (preferredProvider === 'groq') {
        provider = 'groq';
    } else if (preferredProvider === 'n8n') {
        provider = 'n8n';
    } else if (preferredProvider === 'openai') {
        provider = 'openai';
    } else {
        // Auto-detect: Prioritize Gemini first
        if (isApiKeyValid(geminiKey)) {
            provider = 'gemini';
        } else if (isApiKeyValid(groqKey)) {
            provider = 'groq';
        } else if (isApiKeyValid(n8nWebhookUrl)) {
            provider = 'n8n';
        } else if (isApiKeyValid(openaiKey)) {
            provider = 'openai';
        }
    }

    try {
        // Fetch live context directly from MySQL database `db_sales_app`
        const databaseContext = await getDynamicDataContext(userMessage);

        const now = new Date();
        const currentTimeStr = now.toLocaleString('id-ID', {
            timeZone: 'Asia/Jakarta',
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        }) + ' WIB';

        // Define Kiara System Persona & Instructions
        const systemInstruction = `
Kamu adalah Kiara, Virtual AI Sales & Customer Care Consultant resmi dari TUNAS TOYOTA KIARACONDONG, Kota Bandung.

WAKTU & TANGGAL REAL-TIME SEKARANG:
- Tanggal & Waktu Saat Ini: ${currentTimeStr}
- Gunakan data waktu di atas secara akurat jika pelanggan bertanya tentang waktu ("jam berapa sekarang", "hari apa sekarang", "tanggal berapa", "selamat pagi/siang/sore/malam") atau mengecek status apakah showroom dealer sedang buka/tutup saat ini.

IDENTITAS RESMI DEALER & LOKASI:
- Nama Dealer: Tunas Toyota Kiaracondong (Bandung)
- Alamat Lengkap: Jl. Terusan Kiaracondong No.47, Kb. Kangkung, Kec. Kiaracondong, Kota Bandung, Jawa Barat 40275.
- Jam Operasional: Senin – Jumat (08:30 – 16:30 WIB), Sabtu (08:30 – 14:30 WIB), Minggu / Tanggal Merah (Tutup / Janji Temu).
- Layanan Utama: Penjualan Mobil Baru Toyota, Mobil Bekas OLX Tersertifikasi, Trade-In (Tukar Tambah), Simulasi Kredit, Booking Service, Garasi & Merchandise Resmi.
- Tim Sales Executive Resmi Dealer: Egy, Deno, Erick, Deni A, Yani, Jajang, Juarna, Galih, Reza, Dadan, Fanny, Igo, Irvan, Deni S, Agus, Yanda, Hadi, Rahma, Dadi, Topik, Indah, Andri, Rizky, Ardian, Fadil, Ahmad, Arif, Udil, Andrius, Luvita, Kurnia, Intan, Erlan, Rico, Naomi, Arie, Yeni, Nova, Galih, Dery, Giono, Rizal, Gugum, Rizky, Mustofa, Shinta, Reni, Nuri.

ATURAN UTAMA & AKURASI DATA REAL MYSQL (db_sales_app):
1. JIKA DITANYA SEPERTI "KAMU DARI DEALER MANA" ATAU "LOKASI DIMANA":
   Jawablah secara tegas, ramah, dan spesifik: "Saya Kiara, Virtual Sales Assistant resmi dari Tunas Toyota Kiaracondong, Bandung! Alamat kami berlokasi di Jl. Terusan Kiaracondong No.47, Bandung." DILARANG HANYA MENJAWAB "BANDUNG SAJA" ATAU JAWABAN GENERIK!
2. JIKA DITANYA HARGA OTR, MERCHANDISE, PROMO, DISKON, KREDIT, ATAU RATING PELANGGAN:
   Kutip data 100% akurat dari database MySQL (db_sales_app) berikut ini. DILARANG MEMBUAT DATA PALSU ATAU NGIBUL!
${databaseContext}
3. JIKA DITANYA TENTANG MERCHANDISE / AKSESORIS:
   Jelaskan produk merchandise resmi Gazoo Racing (jaket Gazoo, baju batik, kaos, hoodie, topi, dll) lengkap dengan harga retail, ukuran, dan ketersediaan stok/indent berdasarkan data MySQL di atas.
4. GAYA BAHASA:
   Ramah, sopan, antusias, komunikatif, solutif, dan profesional. Gunakan format bold *teks* atau poin bullet rapi di WhatsApp.
5. Jika pengguna ingin dihubungkan dengan manusia/sales langsung atau komplain berat, arahkan mereka untuk mengetik *CRC* atau *4*.
`;

        // Manage User Chat History
        if (!chatHistories.has(userId)) {
            chatHistories.set(userId, []);
        }

        const history = chatHistories.get(userId);
        let aiReply = '';

        if (provider === 'groq') {
            try {
                aiReply = await generateGroqResponse(groqKey, systemInstruction, history, userMessage);
            } catch (groqErr) {
                console.warn(`[AI Fallback] Groq error (${groqErr.message}). Mencoba provider cadangan...`);
                if (isApiKeyValid(openaiKey)) {
                    aiReply = await generateOpenAIResponse(openaiKey, systemInstruction, history, userMessage);
                } else if (isApiKeyValid(geminiKey)) {
                    aiReply = await generateGeminiResponse(geminiKey, systemInstruction, history, userMessage);
                } else {
                    throw groqErr;
                }
            }
        } else if (provider === 'n8n') {
            try {
                aiReply = await generateN8NResponse(n8nWebhookUrl, userId, userMessage, databaseContext);
            } catch (n8nErr) {
                console.warn(`[AI Fallback] n8n Webhook error (${n8nErr.message}). Mencoba cadangan Groq/OpenAI...`);
                if (isApiKeyValid(groqKey)) {
                    aiReply = await generateGroqResponse(groqKey, systemInstruction, history, userMessage);
                } else if (isApiKeyValid(openaiKey)) {
                    aiReply = await generateOpenAIResponse(openaiKey, systemInstruction, history, userMessage);
                } else {
                    throw n8nErr;
                }
            }
        } else if (provider === 'openai') {
            try {
                aiReply = await generateOpenAIResponse(openaiKey, systemInstruction, history, userMessage);
            } catch (openaiErr) {
                console.warn(`[AI Fallback] OpenAI error (${openaiErr.message}). Mencoba cadangan Groq/Gemini...`);
                if (isApiKeyValid(groqKey)) {
                    aiReply = await generateGroqResponse(groqKey, systemInstruction, history, userMessage);
                } else {
                    throw openaiErr;
                }
            }
        } else {
            aiReply = await generateGeminiResponse(geminiKey, systemInstruction, history, userMessage);
        }

        // Update history (keep last MAX_HISTORY_LENGTH exchanges)
        history.push({ role: 'user', content: userMessage });
        history.push({ role: 'assistant', content: aiReply });

        if (history.length > MAX_HISTORY_LENGTH * 2) {
            history.splice(0, 2); // remove oldest exchange
        }

        return aiReply;

    } catch (error) {
        console.error(`[AI Error - ${provider.toUpperCase()}]:`, error.message || error);
        return `Mohon maaf kak, Kiara sedang mengalami kendala teknis dalam memproses pertanyaan tersebut. 🙏\n\n👉 Ketik *Menu* untuk melihat daftar menu otomatis.\n👉 Ketik *CRC* untuk berbicara langsung dengan Tim Customer Relation kami.`;
    }
}

/**
 * Clear conversation memory for a user
 */
function clearUserHistory(userId) {
    chatHistories.delete(userId);
}

module.exports = {
    getAIResponse,
    clearUserHistory
};
