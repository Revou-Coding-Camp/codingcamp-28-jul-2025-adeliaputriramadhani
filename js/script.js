// Validasi dan alert untuk form Message Us
document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('messageForm');
    var resultDiv = document.getElementById('messageResult');
    var table = document.getElementById('messageTable');
    var tbody = table ? table.querySelector('tbody') : null;
    if (!form) {
        console.error('Form #messageForm tidak ditemukan!');
    }
    if (!resultDiv) {
        console.error('Div #messageResult tidak ditemukan!');
    }
    if (!table) {
        console.error('Table #messageTable tidak ditemukan!');
    }
    // tbody sudah dipastikan ada di HTML, tidak perlu dibuat lewat JS

    // Fungsi untuk render riwayat dari localStorage
    function renderHistory() {
        // Ambil tbody ulang setiap render untuk memastikan tidak null
        var currentTbody = table ? table.querySelector('tbody') : null;
        if (!currentTbody || !table) return;
        currentTbody.innerHTML = '';
        var history = [];
        try {
            var raw = localStorage.getItem('messageHistory');
            if (raw) {
                history = JSON.parse(raw);
            } else {
                history = [];
            }
        } catch (e) {
            console.error('Gagal membaca localStorage:', e);
            history = [];
        }
        console.log('Render riwayat, jumlah pesan:', history.length, history);
        if (Array.isArray(history) && history.length > 0) {
            table.style.display = 'table';
            history.forEach(function (item) {
                var row = document.createElement('tr');
                row.innerHTML = '<td>' + escapeHtml(item.name) + '</td><td>' + escapeHtml(item.email) + '</td><td>' + escapeHtml(item.message) + '</td>';
                currentTbody.appendChild(row);
            });
        } else {
            table.style.display = 'none';
        }
    }

    // Helper untuk mencegah XSS
    function escapeHtml(text) {
        var map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return String(text).replace(/[&<>"']/g, function (m) { return map[m]; });
    }
    renderHistory();

    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            // Ambil tbody ulang agar tidak null
            var currentTbody = table ? table.querySelector('tbody') : null;
            if (!currentTbody) {
                alert('Tabel riwayat pesan tidak ditemukan!');
                return;
            }
            var nameInput = document.getElementById('name');
            var emailInput = document.getElementById('email');
            var messageInput = document.getElementById('message');
            if (!nameInput || !emailInput || !messageInput) {
                alert('Input form tidak ditemukan!');
                return;
            }
            var name = nameInput.value.trim();
            var email = emailInput.value.trim();
            var message = messageInput.value.trim();
            if (name && email && message) {
                // Ambil riwayat lama, lalu tambahkan pesan baru
                var history = [];
                try {
                    var raw = localStorage.getItem('messageHistory');
                    if (raw) {
                        history = JSON.parse(raw);
                    } else {
                        history = [];
                    }
                } catch (e) {
                    console.error('Gagal membaca localStorage:', e);
                    history = [];
                }
                // Tambahkan pesan baru ke array lama
                history.push({ name: name, email: email, message: message });
                try {
                    localStorage.setItem('messageHistory', JSON.stringify(history));
                } catch (e) {
                    alert('Gagal menyimpan pesan ke localStorage!');
                    return;
                }
                console.log('Pesan baru ditambahkan:', { name, email, message });
                renderHistory();
                form.reset();
                resultDiv.style.display = 'block';
                resultDiv.className = 'alert alert-success mt-4';
                resultDiv.innerHTML = '<b>Thank you, ' + escapeHtml(name) + '!</b> Your message has been sent.';
                // Scroll ke riwayat pesan agar user langsung melihat pesan terbaru
                var tableSection = document.getElementById('messageTable');
                if (tableSection) {
                    tableSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            } else {
                resultDiv.style.display = 'block';
                resultDiv.className = 'alert alert-danger mt-4';
                resultDiv.innerHTML = 'Please fill in all fields.';
            }
        });
    }
});
