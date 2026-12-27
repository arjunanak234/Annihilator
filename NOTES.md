# Annihilator: catatan proyek

Game shooter luar angkasa (Electron + three.js, `app/`). Pemilik berbahasa Indonesia, santai; ia belajar Blender.
Kalau catatan ini beda dengan kode, kode yang benar. Perbarui file ini tiap ada keputusan desain baru.

## Alur kerja
- Push ke `main`, GitHub Actions membuat installer di Releases. Naikkan `version` di `package.json`.
- Android: `.github/workflows/android.yml` membuat APK (Capacitor; folder `android/` dibuat saat build). Kontrol sentuh dan pengganti `preload.js` ada di `app/android.js`. Save tidak terenkripsi, hanya di penyimpanan privat app (backup dimatikan).
- Cek `git fetch` dulu: pemilik sering upload model lewat web GitHub.
- Tes juga di Electron bila menyentuh `preload.js` (nama global di sana bentrok dengan `const` di halaman, pernah bikin menu gagal dimuat).
- Log pemain: `%APPDATA%\Annihilator\annihilator.log`.

## Keputusan desain
- Mode: Campaign dan Survival Endless (market di awal dan tiap 5 menit). Load Game dan Continue untuk game belum selesai.
- POINT dipakai selama main. Saat game selesai: jadi Score, dan 1/10 jadi POINT Accumulated (permanen, save terenkripsi per akun Windows, tidak boleh bisa dipindah).
- Item dibeli di Abandoned Space Market (ASM). Black hole dan GRB maks 5. NMA tidak stack: tahan 1 serangan + kebal 3 detik, kecuali black hole.
- Armor Upgrade mengurangi damage. Harga upgrade (armor dan senjata) naik per level.
- ASM (survival): fast travel, masuk dock, belanja, platform + pesawat berputar sambil naik 0,036 satuan model (gerakan dari kode), keluar. Survival hanya tersimpan di market, tanpa jeda `P`. Model diskalakan 57x (`app/shop.js`).
- Toko: tab Items dan Upgrades, beli lewat keranjang + Konfirmasi (tidak bisa dibatalkan setelahnya). Survival mulai hanya dengan Machine Gun; upgrade hanya di toko. Harga senjata mengikuti jumlah yang dimiliki (punya 1: 1000, 2: 5000, 3: 10000, 4: 15000), karena banyak senjata berarti bisa menghindari overheat. Hadron kena tarikan black hole dan terhenti neutron star; bar charge-nya menggantikan bar panas di atas pesawat. Instances maks: MG 5, Plasma 5, Laser 3 (moncong 1, lalu 4+5, lalu 1+4+5), GRW 3, Hadron 2.
- Survival (`app/survival.js`): boss tiap 5 menit, lalu market mendekat dari kiri/kanan. Musuh +10% per menit (compound), berhenti saat boss. Neutron star +1 per 10 menit (maks 5), black hole makin kuat. Boss 1 kapal induk, HP 1800, 3 fase (100-65: gun+missile; 65-30: +kurungan hadron, missile bergelombang; 30-0: merah, dua skill, interval missile -20%, GRB hanya efek). GRB hanya bila didekati. Pindah fase kebal 3 detik. Batas damage 2,5% HP/detik (tabungan 6%), kelebihan dihitung 20%. Missile boss hancur kena Gamma Wave dan GRB; peluncurnya tidak bisa dihancurkan. Black hole & neutron star diberi gelombang peringatan 2,5 detik. Sabuk asteroid survival: HP 900, maju konstan 4/detik. `PORTS` masih sementara, menunggu koordinat dari pemilik. Turn rate dibatasi saat Hadron menembak. Boss membidik player, dinding hadron sejajar hidungnya. Missile boss meledak hanya saat kena atau berhasil dihindari. Hadron maks 2 instances (gun 2 dan 3); bola charge player dan boss 4 tahap.
- Arc Tempest (nama sementara, senjata ke-6): auto target di kipas depan, jangkauan seperti Gamma Wave, per target = damage Gamma Wave setara + 24/detik dibagi rata, maks 4/6/8/10/12 target, jangkauan +20% per instances (5 level), cabang acak hanya hiasan.
- Absolute Zero (senjata ke-7): hanya bisa saat panas 0, lalu panas 100. Cincin merah mengecil ke pesawat, musuh melambat 5 detik. Total 200/325/450% dibagi jumlah musuh, minimal 50/62,5/75%, maksimal 100% (boss maks 50%). Tidak punya upgrade damage/speed.
- Panas: turun konstan 8/detik; di 100 terkunci 2 detik, lalu tembak 50% sampai 80. Nilai panas per senjata ada di `HEAT` (game.js).
- Biji kuning hanya menaikkan senjata yang sedang dipakai.
- Laser tembus. Hadron: charge 1-10 lalu lepas, damage kuadratik, bertahan 1 detik (1-5) atau 3 detik (6-10).

- Campaign punya pemilih level. Level 1: sabuk asteroid. Level 2: fighter1, lalu fighter2 diperkenalkan (detik 45), lalu gabungan; debris sedikit; tanpa sabuk; selesai setelah musuh habis.
- Musuh: debris (ukuran 2x), fighter1 (3 HP, peluru), fighter2 (8 HP, pola 1 missile1 lalu 2 peluru, dimulai dari missile; missile1 mengejar, meledak setelah 5 detik). Missile boss (missile2): harus mendekat lalu dihindari.
- Fighter: menembak tiap 1 detik, peluru 32, missile1 44, gerak maju 34 (pirate) / 24, mundur 16, menyamping 12.
- Mati: semua senjata tetap dimiliki, level turun 1, tidak di bawah level dasar (1, atau yang dibeli di toko).
- Gamma Wave dan Arc Tempest tidak menembus sabuk asteroid, black hole, dan neutron star (pocket black hole boleh). GRB menembus sabuk dan neutron star, tapi tertahan black hole asli.
- Peluru musuh tidak hilang karena waktu, hanya bila keluar arena. Fighter hanya menembak dalam jarak 40x radius hitbox. Missile boss dianggap "dekat" pada jarak 18.
- Ikon drop dimiringkan acak maksimal 35 derajat, tidak pernah terbalik.
- NMA aktif: hanya cahaya biru mengikuti kontur pesawat. `misc/nanomachine_armor` adalah gambar item di toko, bukan efek di pesawat.

## Rencana (belum dibuat)
- Senjata hanya bisa dibeli di ASM; tombol 1-5 dihapus, pakai next/previous.
- Level 2: ASM di campaign (sementara ini E di campaign beli langsung pakai POINT).
- Pesawat player1, player2, dst.
- Base musuh, lalu ke Bumi melawan alien dan bos terakhir.
- Shop di space station, tachyon particles membuka booster.
- Tekstur PNG untuk senjata.
- Station raksasa: hanya lengan dermaganya yang terlihat.

## Model (`app/models/`)
`enemy/fighter1`, `enemy/fighter2` (belum ada, sementara fighter1 jingga).
`weaponry/missile1` (missile pesawat), `weaponry/missile2` (missile boss): hidung ke atas (Z di Blender). `misc/hp_drop`, `misc/power_drop`, `misc/missile1_drop`: ikon menghadap sumbu X, animasinya diputar terus.

Lihat `app/models/README.md`. 1 unit = 1 m, hidung ke +Z. Station: animasi pintu `door_open`, Empty `dock`.
