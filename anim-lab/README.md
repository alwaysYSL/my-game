# Anim lab

Uji animasi kode: setiap karakter hanya satu gambar diam, semua gerakan dari kode Phaser 4.
Bukan game: tidak ada kartu, ekonomi, menang atau kalah. Pertarungan berulang otomatis.

- `src/actor.js` — pustaka animasinya (`Actor`): idle, jalan (4 gaya: biped, heavy, hound, float),
  `melee`, `shoot`, `toll`, `kindle`, `hit`, `die`. Bagian ini yang nanti dipakai game.
- `src/board.js` — geometri grid 9x5 di atas backdrop.
- `src/main.js` — skenario demo.
- `assets/` — dibuat dari `art/gen/` dengan `npm run export` di `tools/art`.

Menjalankan: `npm start`, lalu buka http://localhost:8765 (Phaser diambil dari CDN, perlu internet).
Rekaman: `npm run capture` di `tools/art` menulis `art/out/anim_preview.webp`.
