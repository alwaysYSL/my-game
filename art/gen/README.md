# art/gen — slot untuk gambar hasil generate

Taruh gambar di folder ini dengan nama slot di bawah (`.png`, `.webp`, atau `.jpg`), lalu jalankan
`npm run scene` di `tools/art`. Scene otomatis memakai gambar itu menggantikan placeholder kode.
Slot yang kosong tetap memakai placeholder. Tidak ada kode yang perlu diubah.

## Slot

| File | Isi | Rasio / ukuran saran | Latar |
| --- | --- | --- | --- |
| `unit_commander` | Commander di papan, seluruh badan | 2:3, ±1024×1536 | magenta polos |
| `unit_cinder_acolyte` | Unit di papan, seluruh badan | 2:3 | magenta polos |
| `unit_penitent_thrall` | sama | 2:3 | magenta polos |
| `unit_iron_inquisitor` | sama | 2:3 | magenta polos |
| `unit_plague_arbalester` | sama | 2:3 | magenta polos |
| `unit_hollow_bellringer` | sama | 2:3 | magenta polos |
| `enemy_ash_hound` | Musuh berkaki empat | 3:2 | magenta polos |
| `enemy_crypt_brute` | Musuh besar, seluruh badan | 2:3 | magenta polos |
| `enemy_blood_herald` | Musuh elite, seluruh badan | 2:3 | magenta polos |
| `portrait_commander` | Potret commander, dada ke atas | ±1:1 | magenta polos |
| `bell_last_bell` | Satu lonceng | 3:4 | magenta polos |
| `cardart_cinder_acolyte` | Ilustrasi jendela kartu | 16:10 | bebas (tidak dipotong) |
| `cardart_penitent_thrall` | sama | 16:10 | bebas |
| `cardart_iron_inquisitor` | sama | 16:10 | bebas |
| `cardart_plague_arbalester` | sama | 16:10 | bebas |
| `cardart_hollow_bellringer` | sama | 16:10 | bebas |
| `bg_backdrop` | Langit, katedral, dan menara lonceng kiri | 16:9 | bebas (tidak dipotong) |

## Aturan gambar

- **Sprite papan, potret, lonceng**: latar harus transparan, atau satu warna polos magenta
  `#FF00FF` (hijau `#00FF00` juga bisa, tapi jangan untuk Plague Arbalester dan tile Blight karena
  warnanya hijau). Latar polos dibuang otomatis, termasuk bayangan lembut di lantai. Latar gelap,
  abu-abu, atau motif kotak-kotak "transparan palsu" tidak dibuang; scene akan memberi peringatan.
- Seluruh badan harus masuk gambar, kaki terlihat, tanpa terpotong tepi. Ukuran dan posisi di
  dalam gambar bebas: sprite dipotong ke batas figurnya lalu kakinya ditaruh di tile.
- Unit menghadap **kanan**, musuh menghadap **kiri**.
- Tanpa teks, tanpa bingkai, tanpa health bar. Semua itu digambar oleh game.
- Kalau `cardart_*` kosong tetapi `unit_*` terisi, kartu memakai potongan bagian atas sprite unit.
- `bg_backdrop` menggantikan langit, katedral, dan menara kiri sekaligus. Papan, parapet, lonceng,
  dan anglo tetap digambar di atasnya, jadi lengkungan lonceng di menara harus **kosong** dan
  area tengah-bawah gambar akan tertutup papan. Acuan posisi: `art/out/target_scene_v4_1024.png`.

## Prompt

Lampirkan `target-referensi.png` sebagai referensi gaya di setiap generate supaya semua aset
seragam. Blok gaya yang dipakai di semua prompt:

> dark gothic fantasy game art, hand-inked outlines with heavy black shadows, painterly
> shading, desaturated charcoal and iron greys with deep crimson accents and warm ember-orange
> rim light, gritty weathered detail, same style as the attached reference

Sprite papan (ganti bagian dalam kurung):

> [Iron Inquisitor: a knight in blackened plate armour with a crested helm, kite shield and
> spear], full body, standing on the ground, three-quarter view facing right, feet visible,
> single character centred with empty margin on all sides, flat solid magenta #FF00FF
> background, no ground, no cast shadow, no text, no frame. [blok gaya]

Musuh: sama, dengan `facing left` dan `glowing red eyes, thin red rim light`.

Potret:

> Bust portrait of the commander: a grim hooded man in a grey hood, red tattered cloak and
> dark plate pauldrons, three-quarter view facing right, cut off below the chest, flat solid
> magenta #FF00FF background, no frame, no text. [blok gaya]

Ilustrasi kartu:

> [Cinder Acolyte holding a burning lantern], waist-up, centred, dark crypt background with
> embers, 16:10 landscape, no text, no frame. [blok gaya]

Backdrop:

> Wide 16:9 background for a gothic tower-defense game. Left quarter: a stone belfry seen from
> the front with three empty pointed arches stacked vertically, red banners, torch light.
> Top: night sky with dark clouds, a large blood-red moon right of centre, a gothic cathedral
> with a glowing orange window left of centre, spires across the horizon. Lower two thirds
> right of the belfry: plain dark stone floor, nothing on it. No characters, no UI, no text.
> [blok gaya]
