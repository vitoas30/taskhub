const http = require('http');

const vito_token = process.argv[2];

if (!vito_token) {
    console.error('Error: Token tidak ditemukan!');
    console.log('Penggunaan: node reminder.js <YOUR_TOKEN>');
    process.exit(1);
}

const vito_options = {
    hostname: '127.0.0.1',
    port: 8080,
    path: '/api/tasks',
    method: 'GET',
    headers: {
        'Authorization': `Bearer ${vito_token}`,
        'Accept': 'application/json'
    }
};

const vito_req = http.request(vito_options, (res) => {
    let vito_data = '';

    res.on('data', (chunk) => {
        vito_data += chunk;
    });

    res.on('end', () => {
        try {
            const vito_response = JSON.parse(vito_data);
            const vito_tasks = vito_response.data || [];

            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const d = String(tomorrow.getDate()).padStart(2, '0');
            const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
            const y = tomorrow.getFullYear();
            const tomorrowStr = `${d}/${m}/${y}`;

            const tomorrowTasks = vito_tasks.filter(t => t.tanggal_deadline === tomorrowStr);
            const overdueTasks = vito_tasks.filter(t => {
                if (t.selesai) return false;
                const [td, tm, ty] = t.tanggal_deadline.split('/');
                const deadlineDate = new Date(ty, tm - 1, td);
                return deadlineDate < today;
            });

            if (overdueTasks.length > 0) {
                console.log('\x1b[31m%s\x1b[0m', `\n!!! PERINGATAN: ADA ${overdueTasks.length} TUGAS TERLAMBAT !!!`);
                overdueTasks.forEach(t => {
                    console.log('\x1b[31m%s\x1b[0m', `[TERLAMBAT] - ${t.judul} (Deadline: ${t.tanggal_deadline})`);
                });
            }

            console.log(`\n--- Pengingat Tugas (Deadline: ${tomorrowStr}) ---`);

            if (tomorrowTasks.length === 0) {
                console.log('Tidak ada tugas untuk besok.');
            } else {
                tomorrowTasks.forEach(task => {
                    const isUrgent = task.butuh_perhatian ||
                        task.judul.toLowerCase().includes('urgent') ||
                        task.judul.toLowerCase().includes('client');

                    if (isUrgent) {
                        console.log('\x1b[31m%s\x1b[0m', `PERHATIAN: [${task.judul}] - Deadline Besok`);
                    } else {
                        console.log(`- [${task.judul}] - Deadline Besok`);
                    }
                });
            }
            console.log('-------------------------------------------\n');

        } catch (e) {
            console.error('Gagal memproses data API:', e.message);
        }
    });
});

vito_req.on('error', (error) => {
    console.error('Gagal terhubung ke API:', error.message);
});

vito_req.end();
