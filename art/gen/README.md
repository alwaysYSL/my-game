# art/gen — slot untuk gambar hasil generate

Taruh gambar di folder ini dengan nama slot di bawah (`.png`, `.webp`, atau `.jpg`), lalu jalankan
`npm run scene` di `tools/art`. Scene otomatis memakai gambar itu menggantikan placeholder kode.
Slot yang kosong tetap memakai placeholder. Tidak ada kode yang perlu diubah.

## Slot

| File | Isi | Rasio / ukuran saran | Latar |
| --- | --- | --- | --- |
| `unit_commander` | Commander di papan, seluruh badan | 3:4 | transparan |
| `unit_cinder_acolyte` | Unit di papan, seluruh badan | 3:4 | transparan |
| `unit_penitent_thrall` | sama | 3:4 | transparan |
| `unit_iron_inquisitor` | sama | 3:4 | transparan |
| `unit_plague_arbalester` | sama | 3:4 | transparan |
| `unit_hollow_bellringer` | sama | 3:4 | transparan |
| `enemy_ash_hound` | Musuh berkaki empat | 4:3 | transparan |
| `enemy_crypt_brute` | Musuh besar, seluruh badan | 3:4 | transparan |
| `enemy_blood_herald` | Musuh elite, seluruh badan | 3:4 | transparan |
| `portrait_commander` | Potret commander, dada ke atas | ±1:1 | transparan |
| `bell_last_bell` | Satu lonceng | 3:4 | transparan |
| `cardart_cinder_acolyte` | Ilustrasi jendela kartu | 16:9 | bebas (tidak dipotong) |
| `cardart_penitent_thrall` | sama | 16:9 | bebas |
| `cardart_iron_inquisitor` | sama | 16:9 | bebas |
| `cardart_plague_arbalester` | sama | 16:9 | bebas |
| `cardart_hollow_bellringer` | sama | 16:9 | bebas |
| `bg_backdrop` | Langit, katedral, dan menara lonceng kiri | 16:9 | bebas (tidak dipotong) |

## Aturan gambar

- **Sprite papan, potret, lonceng**: PNG transparan (Nano Banana 3 bisa menghasilkannya
  langsung). Cadangan: satu warna polos magenta `#FF00FF`, yang dibuang otomatis termasuk
  bayangan lembut di lantai. Hijau `#00FF00` juga bisa, tapi jangan untuk Plague Arbalester
  karena botol racunnya hijau. Latar gelap, abu-abu, atau motif kotak-kotak "transparan palsu"
  tidak dibuang; scene akan memberi peringatan.
- Rasio di tabel hanya saran. Sprite dipotong ke batas figurnya, gambar kartu dan latar dipotong
  menutupi bidangnya (jendela kartu 16:10, latar 16:9).
- Seluruh badan harus masuk gambar, kaki terlihat, tanpa terpotong tepi. Ukuran dan posisi di
  dalam gambar bebas: sprite dipotong ke batas figurnya lalu kakinya ditaruh di tile.
- Unit menghadap **kanan**, musuh menghadap **kiri**.
- Tanpa teks, tanpa bingkai, tanpa health bar. Semua itu digambar oleh game.
- Kalau `cardart_*` kosong tetapi `unit_*` terisi, kartu memakai potongan bagian atas sprite unit.
- `bg_backdrop` menggantikan langit, katedral, dan menara kiri sekaligus. Papan, parapet, lonceng,
  dan anglo tetap digambar di atasnya, jadi lengkungan lonceng di menara harus **kosong** dan
  area tengah-bawah gambar akan tertutup papan. Acuan posisi: `art/out/target_scene_v4_1024.png`.

## Prompt

Prompt lengkap per aset, urutan pengerjaan, dan pengaturan Flow ada di [`PROMPTS.md`](PROMPTS.md).

## Catatan `bg_backdrop`

Kalau `bg_backdrop` terisi, lantai, parapet, tebing dan brazier diambil dari gambar itu; kode
hanya menggambar overlay status, lonceng, unit, asap dan UI di atasnya. Grid 9x5 lalu memakai
`QUAD_PAINTED` di `tools/art/scene/arena.mjs` (diukur dari garis ubin gambar yang sekarang) dan
lonceng memakai `BELLS_PAINTED` di `scene/background.mjs`. Kalau backdrop diganti dengan gambar
yang tata letaknya berbeda, dua konstanta itu harus diukur ulang.
