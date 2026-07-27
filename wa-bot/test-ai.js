require('dotenv').config();
const readline = require('readline');
const { getAIResponse } = require('./ai');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log('\n======================================================');
console.log('🤖 SIMULATOR CHAT AI KIARA (UJI COBA TANPA WHATSAPP)');
console.log('======================================================');
console.log('Anda dapat mencoba kemampuan kecerdasan AI Kiara di sini.');
console.log('Ketik pertanyaan Anda (contoh: "Agya irit bensin ga?")');
console.log('Ketik "exit" atau "keluar" untuk menutup simulator.\n');

function askQuestion() {
    rl.question('\nPelanggan: ', async (userInput) => {
        const text = userInput.trim();
        if (text.toLowerCase() === 'exit' || text.toLowerCase() === 'keluar') {
            console.log('\nTerima kasih! Uji coba simulator selesai. 🙏');
            rl.close();
            process.exit(0);
        }

        if (!text) {
            askQuestion();
            return;
        }

        console.log('Kiara sedang berpikir... 💭');
        try {
            const aiReply = await getAIResponse('test_user_123', text);
            console.log(`\nKiara (AI):\n${aiReply}`);
        } catch (err) {
            console.error('Error:', err.message);
        }
        askQuestion();
    });
}

askQuestion();
