var root = document.documentElement;
var kurangiGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Menu untuk layar HP
var tombol = document.querySelector('.menu-toggle');
var menu = document.getElementById('menu-utama');
if (tombol && menu) {
    tombol.addEventListener('click', function () {
        var buka = menu.classList.toggle('open');
        tombol.setAttribute('aria-expanded', buka ? 'true' : 'false');
    });
}

// Bayangan header saat halaman digulir
var header = document.querySelector('header');
// Gerak halus oval dan stiker di hero
var hero = document.querySelector('.hero-photo');
var menunggu = false;
function saatGulir() {
    if (menunggu) return;
    menunggu = true;
    requestAnimationFrame(function () {
        var y = window.scrollY;
        if (header) header.classList.toggle('scrolled', y > 8);
        if (hero && !kurangiGerak && y < 900) {
            hero.style.setProperty('--py', (y * -0.08) + 'px');
            hero.style.setProperty('--py2', (y * 0.1) + 'px');
        }
        menunggu = false;
    });
}
window.addEventListener('scroll', saatGulir, { passive: true });
saatGulir();

// Elemen muncul saat masuk layar
var elemen = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !kurangiGerak) {
    var pengamat = new IntersectionObserver(function (daftar) {
        daftar.forEach(function (d) {
            if (d.isIntersecting) {
                d.target.classList.add('in-view');
                pengamat.unobserve(d.target);
            }
        });
    }, { threshold: 0.15 });
    elemen.forEach(function (el) { pengamat.observe(el); });
} else {
    elemen.forEach(function (el) { el.classList.add('in-view'); });
}

// Formulir pemesanan: membuka WhatsApp dengan pesan yang sudah terisi
var form = document.getElementById('form-pesan');
if (form) {
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var data = new FormData(form);
        var baris = [
            'Halo Wemba Store, saya mau pesan.',
            'Nama: ' + data.get('nama'),
            'Produk: ' + data.get('produk'),
            'Pembayaran: ' + data.get('pembayaran')
        ];
        if (data.get('email')) baris.push('Surel: ' + data.get('email'));
        baris.push('Catatan: ' + (data.get('catatan') || '-'));
        var status = document.getElementById('status-form');
        if (status) status.textContent = 'Membuka WhatsApp dengan pesan pesanan yang sudah terisi...';
        window.open('https://wa.me/6285876072340?text=' + encodeURIComponent(baris.join('\n')), '_blank', 'noopener');
    });
}

// Pilih warna: ganti foto produk sesuai warna
document.querySelectorAll('[data-gallery]').forEach(function (kartu) {
    var foto = kartu.querySelector('.product-photo img');
    var tombolWarna = kartu.querySelectorAll('.swatch');
    tombolWarna.forEach(function (btn) {
        btn.addEventListener('click', function () {
            if (btn.getAttribute('aria-pressed') === 'true') return;
            tombolWarna.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
            btn.setAttribute('aria-pressed', 'true');
            foto.classList.add('swap');
            setTimeout(function () {
                foto.src = btn.dataset.src;
                foto.alt = btn.dataset.alt;
                foto.style.objectPosition = btn.dataset.pos;
                foto.onload = function () { foto.classList.remove('swap'); };
                setTimeout(function () { foto.classList.remove('swap'); }, 600);
            }, kurangiGerak ? 0 : 200);
        });
    });
});

// ===== Versi 5: animasi tambahan =====
(function () {
    // Bilah kemajuan gulir
    var bar = document.createElement('div');
    bar.id = 'progres';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    window.addEventListener('scroll', function () {
        var tinggi = root.scrollHeight - window.innerHeight;
        bar.style.setProperty('--p', tinggi > 0 ? Math.min(window.scrollY / tinggi, 1) : 0);
    }, { passive: true });

    // Tombol WhatsApp melayang
    var wa = document.createElement('a');
    wa.className = 'wa-float';
    wa.href = 'https://wa.me/6285876072340?text=Halo%20Wemba%20Store%2C%20saya%20mau%20tanya%20produk';
    wa.target = '_blank';
    wa.rel = 'noopener';
    wa.title = 'Chat lewat WhatsApp';
    wa.setAttribute('aria-label', 'Chat lewat WhatsApp');
    wa.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.300 1.200-1.800 1.200-.5.100-1 .2-3.200-.7-2.700-1.100-4.400-3.800-4.600-4-.1-.2-1.100-1.500-1.100-2.800s.7-2 1-2.300c.2-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.2.1.400 0 .5l-.4.600c-.1.200-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.200 1 2.100 1.300 2.400 1.500.3.100.4.100.6-.1l.8-1c.2-.3.400-.2.600-.1l1.900.9c.3.100.5.200.5.300.1.200.1.700-.1 1.400z"/></svg>';
    document.body.appendChild(wa);

    if (kurangiGerak) return;

    // Harga menghitung naik saat terlihat
    function format(n) { return 'Rp' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
    function hitung(el) {
        var teks = el.textContent, n = parseInt(teks.replace(/\D/g, ''), 10);
        if (!n) return;
        var mulai = performance.now();
        (function langkah(w) {
            var p = Math.min((w - mulai) / 1100, 1), e = 1 - Math.pow(1 - p, 3);
            el.textContent = p < 1 ? format(Math.round(n * e)) : teks;
            if (p < 1) requestAnimationFrame(langkah);
        })(mulai);
    }
    if ('IntersectionObserver' in window) {
        var po = new IntersectionObserver(function (d) {
            d.forEach(function (x) { if (x.isIntersecting) { hitung(x.target); po.unobserve(x.target); } });
        }, { threshold: 0.6 });
        document.querySelectorAll('.price-tag, .hero-chip b').forEach(function (el) { po.observe(el); });
    }

    // Cahaya mengikuti kursor pada kartu
    document.querySelectorAll('.bento-card, .fact, .steps li').forEach(function (k) {
        k.classList.add('spot');
        k.addEventListener('pointermove', function (e) {
            var r = k.getBoundingClientRect();
            k.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            k.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
    });

    // Foto hero miring mengikuti kursor
    var foto = document.querySelector('.hero-photo');
    if (foto && window.matchMedia('(hover: hover)').matches) {
        foto.addEventListener('pointermove', function (e) {
            var r = foto.getBoundingClientRect();
            foto.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 12) + 'deg');
            foto.style.setProperty('--rx', (((e.clientY - r.top) / r.height - .5) * -10) + 'deg');
        });
        foto.addEventListener('pointerleave', function () {
            foto.style.setProperty('--ry', '0deg');
            foto.style.setProperty('--rx', '0deg');
        });
    }
})();

// ===== Versi 5.1: angka menghitung dan filter produk =====
(function () {
    // Angka statistik menghitung naik
    var angka = document.querySelectorAll('[data-count]');
    if ('IntersectionObserver' in window && !kurangiGerak) {
        var ob = new IntersectionObserver(function (d) {
            d.forEach(function (x) {
                if (!x.isIntersecting) return;
                var el = x.target, n = +el.dataset.count, t0 = performance.now();
                (function f(w) {
                    var p = Math.min((w - t0) / 1200, 1);
                    el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3)));
                    if (p < 1) requestAnimationFrame(f);
                })(t0);
                ob.unobserve(el);
            });
        }, { threshold: 0.6 });
        angka.forEach(function (el) { ob.observe(el); });
    }

    // Filter produk (halaman Produk)
    var grid = document.querySelector('main > .product-grid');
    if (!grid) return;
    var kartu = Array.prototype.slice.call(grid.querySelectorAll('.product-card'));
    var bar = document.createElement('div');
    bar.className = 'chip-bar';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Filter produk');
    [['Semua', ''], ['Pendek', 'Pendek'], ['Panjang', 'Panjang'], ['Kargo', 'Kargo']].forEach(function (c, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.textContent = c[0];
        b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
        b.addEventListener('click', function () {
            bar.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
            b.setAttribute('aria-pressed', 'true');
            kartu.forEach(function (k) {
                var cocok = !c[1] || k.querySelector('h3').textContent.indexOf(c[1]) > -1;
                k.classList.toggle('hide', !cocok);
                k.classList.remove('tampil');
                if (cocok) { void k.offsetWidth; k.classList.add('tampil'); k.classList.add('in-view'); }
            });
        });
        bar.appendChild(b);
    });
    grid.parentNode.insertBefore(bar, grid);
})();
