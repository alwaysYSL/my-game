# Prompt aset — Nano Banana 3 di Google Flow

Prompt untuk 17 gambar di tabel slot (`README.md`). Deskripsi karakter saya tulis dari apa yang
terlihat di `target-referensi.png`; ubah bagian itu sesuka Anda, tetapi biarkan bagian
komposisi, latar, dan gaya apa adanya supaya hasilnya tetap cocok dengan slot.

Prompt ini belum saya uji di Flow. Buat dulu Langkah 1 dan 2, masukkan ke `art/gen/`, jalankan
`npm run scene`, dan lihat hasil gabungannya sebelum membuat sisanya.

## Kemampuan Nano Banana 3 yang dipakai di sini

Rilis 8 Desember 2026. Sumber: [panduan prompt Google](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana)
dan [ringkasan fitur di Flow](https://dev.to/epifive/nano-banana-3-in-google-flow-features-access-and-how-to-start-4gd3).
Isi di bawah adalah rangkuman dengan kata-kata sendiri.

| Kemampuan | Dipakai untuk |
| --- | --- |
| PNG transparan asli, termasuk bayangan semi-transparan | Semua sprite, potret, lonceng. Latar magenta tidak perlu lagi. |
| Sampai 14 gambar referensi, tiap gambar diberi peran | Menjaga gaya dan identitas karakter antar aset |
| Edit presisi dengan "keep clause" | Memperbaiki satu bagian tanpa mengubah sisanya |
| Dekomposisi layer dan ekstraksi objek | Mengambil latar bersih langsung dari `target-referensi.png` |
| Native 1K/2K, upscale sampai 8K | Buat di 2K, upscale hanya untuk latar |

Yang perlu Anda cek sendiri di akun Flow: editor gambar dan Flow Tools (termasuk dekomposisi
layer) hanya ada di web, dan sebagian fitur lanjutan hanya untuk paket AI Pro dan Ultra. Sumber
di atas tidak merinci fitur mana.

## Pengaturan di Flow

- **Model**: Nano Banana 3.
- **Latar transparan**: nyalakan opsinya kalau ada, dan tetap tulis di prompt. Panduan Google
  menyarankan keduanya sekaligus.
- **Resolusi**: 2K. Sprite tampil kecil di layar HP, jadi 1K pun cukup.
- **Rasio**: sprite berdiri 3:4, Ash Hound 4:3, potret 1:1, lonceng 3:4, gambar kartu 16:9,
  latar 16:9. Rasio sprite tidak kritis: scene memotong ke batas figur. Gambar kartu dipotong
  sedikit di kiri-kanan menjadi 16:10.
- **Thinking level**: tinggi untuk dekomposisi layer (Langkah 6B), kalau Flow menyediakannya.
- Kalau latar transparan tidak tersedia di akun Anda, ganti kalimat
  `isolated on a transparent background` dengan `on a flat solid magenta #FF00FF background`.
  Scene membuang magenta secara otomatis.

## Referensi yang dilampirkan

| Label di prompt | File | Peran |
| --- | --- | --- |
| Image 1 | `target-referensi.png` | Gaya gambar saja |
| Image 2 | Sprite pertama yang sudah Anda setujui (Langkah 1) | Tebal garis, proporsi, cahaya |
| Image 3 | Tergantung prompt: sprite karakter yang sama, atau `backdrop_guide.png` | Identitas atau tata letak |

Panduan Google menekankan dua hal: beri tiap referensi satu peran yang jelas, dan sebutkan apa
yang tidak boleh ditiru. Itu sebabnya setiap prompt dibuka dengan blok peran.

## Blok yang dipakai berulang

Tempel blok ini di tempat yang ditandai `[STYLE]` dan `[REFS]`.

**[STYLE]**

```
Art style: dark gothic fantasy game illustration with confident hand-inked black outlines of
varying weight, heavy solid black shadow shapes, and painterly cel shading in two to three
tones. Palette: charcoal black, cold iron grey and bone white, with deep crimson (#7A1218)
cloth and warm ember orange (#F08A3C) light as the only saturated colours. Surfaces are worn:
chipped steel, frayed cloth, scratched leather. Matte finish, no gloss, no gradients that look
airbrushed, no 3D render look, no photorealism.
```

**[REFS] untuk sprite pertama (hanya Image 1 terlampir)**

```
Image 1 is a style reference only. Match its ink line quality, shading method, colour palette
and level of detail. Do not copy its composition, background, user interface, text, cards or
any specific character pose from it.
```

**[REFS] untuk aset berikutnya (Image 1 dan Image 2 terlampir)**

```
Image 1 is a style reference only: match its ink line quality, shading method and palette. Do
not copy its composition, background, user interface or text.
Image 2 is an approved sprite from the same game: match its outline thickness, body
proportions, camera height and lighting direction exactly. Do not copy its character design.
```

**[SPRITE] aturan komposisi sprite papan**

```
Single character, full body from head to feet, standing upright in a calm ready stance, both
feet flat at the same height as if on level ground. Camera at chest height looking slightly
down, three-quarter side view. The whole figure, including weapon tips, fits inside the frame
with empty margin on every side. Slightly stocky heroic proportions, about five and a half
heads tall. Readable silhouette at small size: large clear shapes, no tiny clutter.
Isolated on a transparent background. No floor, no cast shadow, no scenery, no smoke, no
particles outside the figure, no text, no frame, no health bar.
```

## Langkah 1 — Sprite jangkar: Iron Inquisitor

Buat ini lebih dulu dan ulangi sampai Anda puas. Semua aset lain meniru gayanya.
Lampiran: Image 1. Rasio 3:4. Simpan sebagai `unit_iron_inquisitor.png`.

```
[REFS sprite pertama]

Game sprite of the Iron Inquisitor, a heavy infantry knight of a grim church order.
He wears blackened full plate armour with dented, chipped edges, broad layered pauldrons and
a great helm with a narrow horizontal visor slit and a short central crest. A faint ember
orange glow shows inside the visor. A tattered crimson tabard with a pale long-cross emblem
hangs over the breastplate to the knees. Left arm carries a tall kite shield of dark steel
with a crimson field and the same pale cross. Right hand holds a long spear upright, its
point above his head.
Facing right. Lit by warm ember orange light from the left and behind, giving a thin orange
rim on the left edges of helm, pauldron and shield; the right side falls into black shadow.

[SPRITE]

[STYLE]
```

## Langkah 2 — Unit lain

Lampiran: Image 1, dan Image 2 = `unit_iron_inquisitor.png` yang sudah disetujui. Rasio 3:4.
Semua unit menghadap kanan dengan cahaya yang sama. Untuk tiap unit, pakai kerangka ini dan
ganti paragraf deskripsi:

```
[REFS aset berikutnya]

Game sprite of [DESKRIPSI].
Facing right. Lit by warm ember orange light from the left and behind, giving a thin orange
rim on the left edges; the right side falls into black shadow.

[SPRITE]

[STYLE]
```

**`unit_cinder_acolyte.png`**

```
the Cinder Acolyte, a slender robed priest who tends the sacred embers. A deep ash-grey hood
hides the face in black shadow, with only the lower jaw of a pale bone mask visible. Layered
floor-length charcoal robes with a crimson stole down the front, its hem scorched and
frayed, tied with a knotted rope belt carrying small iron censers. The right hand holds up a
wrought-iron lantern on a short chain; inside it burns a bright ember orange flame that
lights the hand, chest and hood edge. The left hand holds a plain wooden staff
```

Tambahkan satu kalimat sebelum `[SPRITE]`: `The lantern flame and its glow on the figure are
part of the sprite; keep the glow tight to the lantern, with no large halo.`

**`unit_penitent_thrall.png`**

```
the Penitent Thrall, a gaunt barefoot penitent, the weakest and fastest unit. Hunched forward
mid-step as if about to run. A ragged bone-white hooded shroud, torn at the hem and sleeves,
over a thin body wrapped in dirty linen bandages. Broken iron shackles on both wrists trail
short lengths of chain. The face is hidden in the hood's shadow. No weapon, hands half
raised. Smaller and lighter than the knight in Image 2: about four fifths of his height
```

**`unit_plague_arbalester.png`**

```
the Plague Arbalester, a ranged unit. A lean figure in a crimson hood and short crimson
shoulder cape over a long black waxed-leather coat with buckles. The face is covered by a
dark leather plague mask with a short curved beak and round glass lenses. Braced in a firing
stance, aiming a heavy steel crossbow level at shoulder height towards the right, bolt
loaded. A quiver of bolts at the hip; small glass vials of sickly yellow-green fluid
(#B4D43C) hang from a bandolier and are the only green in the image
```

**`unit_hollow_bellringer.png`**

```
the Hollow Bellringer, a tall, broad, heavily armoured bell-bearer and the largest player
unit. A dark hood and mantle over thick blackened plate with brass trim. Under the hood is a
pale skull-faced helm with empty black eye sockets. The right hand swings a large aged-bronze
handbell with a wooden grip, held forward at waist height; the left hand grips a tall
iron-shod staff topped with a small cross. A crimson waist sash and strings of small brass
bells at the belt. Taller and wider than the knight in Image 2 by about one sixth
```

## Langkah 3 — Musuh

Lampiran sama (Image 1 dan Image 2). Semua musuh menghadap **kiri** dan memakai cahaya merah
dari belakang, supaya tetap terbaca di dalam kabut. Kerangka:

```
[REFS aset berikutnya]

Game sprite of [DESKRIPSI].
Facing left. An enemy that stands inside dark smoke: the body is mostly black and dark grey,
edged by a thin, sharp blood-red rim light (#E0301A) along its back and top edges, with
glowing red eyes. No orange light on this figure.

[SPRITE]

[STYLE]
```

**`enemy_ash_hound.png`** — rasio 4:3. Ganti kalimat pertama blok `[SPRITE]` menjadi
`Single creature, full body from snout to tail, all four paws on level ground.` dan hapus
kalimat proporsi "five and a half heads tall".

```
the Ash Hound, a gaunt wolf-like hound made of charred flesh, prowling low with head down
and jaws open in a snarl. Coal-black cracked hide with glowing red ember fissures along the
ribs and spine, jagged bone spikes along the back, a whip-thin tail, and small red eyes.
Red light glows inside the open mouth between pale fangs. About waist height to the knight
in Image 2
```

**`enemy_crypt_brute.png`** — rasio 3:4.

```
the Crypt Brute, a hulking undead juggernaut, twice as wide as the knight in Image 2 and a
head and a half taller. Massive rounded shoulders in thick, crude, pitted grey iron plates
bolted together. A horned helm shaped like a skull with two red eye slits. A torn crimson
loincloth tabard hangs between the legs. The right hand drags a huge spiked iron mace on a
long haft, its head near the ground in front of him; the left hand is a clenched gauntlet.
Short thick legs, wide stance
```

**`enemy_blood_herald.png`** — rasio 3:4.

```
the Blood Herald, an elite enemy: a tall, thin, regal wraith-priest, a head taller than the
knight in Image 2. A jagged black iron crown sits on a hooded head; inside the hood there is
only darkness and two red eyes. Long layered robes of deep crimson with black inner folds,
hems dissolving into ragged strips. One skeletal hand holds a tall ceremonial spear upright,
with a tattered crimson pennant below the blade; the other hand is raised, fingers spread, as
if commanding
```

## Langkah 4 — Commander

**`unit_commander.png`** — lampiran Image 1 dan Image 2, rasio 3:4, kerangka unit dari
Langkah 2 (menghadap kanan, cahaya jingga).

```
the Commander, a veteran warden and the player's avatar. A grim man of about forty-five with
a short grey-flecked beard and a scar across the left cheek, face partly shadowed by a
weathered pale grey hood. Dark steel plate on chest, shoulders and forearms over a quilted
black gambeson. A long tattered crimson cloak falls from the shoulders to the calves. The
right hand rests on the pommel of a longsword whose point touches the ground in front of
him; the left hand hangs relaxed. Same height as the knight in Image 2, leaner
```

**`portrait_commander.png`** — lampiran Image 1, Image 2, dan Image 3 =
`unit_commander.png` yang sudah disetujui. Rasio 1:1.

```
Image 1 is a style reference only: match its ink line quality, shading method and palette. Do
not copy its composition, user interface or text.
Image 2 is an approved sprite from the same game: match its outline thickness and lighting.
Image 3 is the same man as a small full-body sprite. Keep his identity exactly: same hood,
beard, scar, armour and cloak. Do not copy the pose or framing of Image 3.

Bust portrait of the Commander for a game HUD, cut off just below the chest. Three-quarter
view facing right, head slightly lowered, eyes looking out from under the hood towards the
right with a tired, resolute expression. The crimson cloak is gathered over the near shoulder
in heavy folds; one dark steel pauldron and the gorget are visible. One gauntleted hand
enters at the lower right, resting on a sword pommel.
The figure fills the frame: the top of the hood nearly touches the top edge, and the
shoulders run off the left and bottom edges.
Lit by warm ember orange light from the lower left, with deep black shadow on the right side
of the face and inside the hood.
Isolated on a transparent background. No scenery, no frame, no border, no text.

[STYLE]
```

## Langkah 5 — Gambar kartu (opsional)

Kalau slot `cardart_*` kosong, kartu memakai potongan sprite unit, jadi langkah ini boleh
ditunda. Lampiran: Image 1, Image 2, dan Image 3 = sprite unit yang bersangkutan. Rasio 16:9.
Kerangka:

```
Image 1 is a style reference only: match its ink line quality, shading method and palette. Do
not copy its composition, user interface or text.
Image 2 is an approved sprite from the same game: match its outline thickness.
Image 3 is the character to draw. Keep the design exactly: same costume, colours and gear.
Do not copy its pose.

Card illustration, landscape. [ADEGAN]
Waist-up framing, the character centred and occupying the middle half of the width, with
unimportant dark background on the far left and right edges because those edges get cropped.
Background: [LATAR], dark and low in detail so the figure stands out, with a few drifting
orange embers. Full-bleed painting to every edge. No text, no frame, no border, no card
layout.

[STYLE]
```

| File | [ADEGAN] | [LATAR] |
| --- | --- | --- |
| `cardart_cinder_acolyte.png` | `The Cinder Acolyte raises the burning lantern beside the hooded head; the flame is the brightest point and lights the mask and hood from the right.` | `a crypt corridor glowing dull orange` |
| `cardart_penitent_thrall.png` | `The Penitent Thrall lunges forward, shroud and broken chains streaming behind, body leaning hard to the right.` | `cold grey mist with distant gravestones` |
| `cardart_iron_inquisitor.png` | `The Iron Inquisitor stands behind the raised kite shield, spear levelled over its rim, visor glowing.` | `a wall of dark smoke lit red from behind` |
| `cardart_plague_arbalester.png` | `The Plague Arbalester sights down the crossbow straight to the right, one lens catching the light, a green vial glinting on the bandolier.` | `a ruined archway under a blood-red sky` |
| `cardart_hollow_bellringer.png` | `The Hollow Bellringer swings the bronze handbell forward at the viewer's right; faint ring-shaped shock lines spread from the bell.` | `burning orange haze and falling ash` |

## Langkah 6 — Lonceng dan latar

**`bell_last_bell.png`** — lampiran Image 1 dan Image 2. Rasio 3:4.

```
[REFS aset berikutnya]

A single large church bell, seen from the front at eye level, hanging from a short thick
iron yoke at the top. Aged bronze with dark patina in the recesses and worn golden highlights
on the shoulder and lip. A band of engraved crosses around the waist, a hairline crack near
the lip, and a round iron clapper just visible below the rim.
Lit by warm ember orange light from the lower right; the left side falls into shadow.
The whole bell and yoke fit inside the frame with empty margin on every side.
Isolated on a transparent background. No rope, no beam, no wall, no arch, no cast shadow,
no text.

[STYLE]
```

**`bg_backdrop.png`** — ada dua jalan. Coba B dulu: karena tata letak scene diukur dari
`target-referensi.png`, latar yang diambil dari gambar itu otomatis pas dengan papan.

**6B. Ambil dari referensi (dekomposisi layer).** Buka `target-referensi.png` di editor gambar
Flow. Rasio 16:9, thinking level tinggi.

```
Remove every character, creature, health bar, arrow and marker from this image, and remove
all user interface: the logo, the resource bar, the act and wave panel, the gear button, the
parchment note, both text panels, the status legend, the portrait, the health panel, the
five cards and the Tactical Pause button. Also remove the three bells from the arches of the
left tower, the coloured status effects on the floor tiles, and the dark smoke on the right.

Reconstruct everything that was hidden: the empty bell arches, the stone floor tiles, the
broken cliff edge and dark ruins along the bottom, the left tower wall behind the logo and
panels, and the cathedral skyline and night sky on the right continuing in the same style.

Keep the left tower, banners, brazier, parapet, cathedral, moon, sky and floor at their exact
original position, size and perspective. Keep the art style, line work and colours identical.
Change nothing else. Output one flattened image with no text.
```

Lalu upscale hasilnya ke 4K (referensinya hanya 1672×941). Kalau ada sisa objek yang
tertinggal, perbaiki satu per satu dengan prompt pendek yang diakhiri
`Keep everything else identical. Change nothing else.`

**6A. Buat baru dengan panduan tata letak.** Jalankan `npm run guide` di `tools/art`; hasilnya
`art/out/backdrop_guide.png`, yaitu latar kode tanpa unit dan UI. Lampiran: Image 1, dan
Image 2 = `backdrop_guide.png`. Rasio 16:9.

```
Image 1 is a style reference only: match its ink line quality, painterly shading, palette and
density of architectural detail. Do not copy its characters, user interface, cards or text.
Image 2 is a layout guide drawn in flat shapes. Keep the exact position, size and outline of
every element in Image 2: the left belfry and its stepped right edge, the three stacked
arches, the three banners, the torch post, the parapet wall with its small gate, the
cathedral with the glowing window, the moon, and the flat dark floor area. Repaint all of it
in the style of Image 1. Do not copy the flat, simplified look of Image 2.

Background painting for a gothic tower-defence game, wide landscape, no characters.
Left quarter: a massive stone belfry seen from the front, built of large weathered blocks,
with a gabled top and three deep pointed arches stacked vertically. The arches are empty and
dark inside, lit faintly orange from below. Clustered columns, carved capitals, chipped
ledges. Three tattered crimson banners with a pale ring-and-cross emblem hang from iron
poles. A burning torch on a stone post at the tower's right corner.
Top: a night sky of heavy charcoal clouds with red-lit undersides. A large blood-red moon
right of centre. Left of centre, a gothic cathedral with tall spires, pinnacles and one large
pointed window glowing orange. Rows of darker spires and towers along the whole horizon, with
scattered small red and orange lit windows, fading into red haze.
Along the back of the floor: a low stone parapet with square posts and a small dark gate with
candles on top.
Centre and right, below the parapet: a plain flat floor of large dark stone slabs seen in
perspective, empty, evenly lit, with no objects on it.
Bottom strip: the broken edge of the platform, cracked rock faces dropping into darkness.

Lighting: warm ember orange from the lower left around the belfry, cold red from the moon,
everything else dark. No characters, no creatures, no bells, no smoke bank, no user
interface, no text, no frame.

[STYLE]
```

## Setelah generate

1. Simpan dengan nama slot ke `art/gen/`, lalu `npm run scene` di `tools/art`. Baris terakhir
   keluaran menyebut slot mana yang terpakai, dan memberi peringatan kalau latar sebuah gambar
   tidak bisa dibuang.
2. Buka `art/out/target_scene_v4_1024.png` dan periksa: tepi sprite bersih di atas tile terang
   dan gelap, tinggi relatif antar unit masuk akal, arah hadap benar, dan tebal garis seragam.
3. Untuk memperbaiki satu hal pada gambar yang sudah hampir benar, edit gambar itu, jangan
   generate ulang. Tulis satu perubahan per giliran dan akhiri dengan keep clause, misalnya:
   `Make the spear one third shorter. Keep the armour, pose, lighting and outline identical.
   Change nothing else.` Panduan Google menyarankan bercabang 1 sampai 2 langkah dari gambar
   induk yang tajam, bukan rantai edit yang panjang, dan upscale di akhir.
4. Tinggi tiap figur di papan diatur scene (nilai `rows` di `tools/art/scene.mjs`), jadi
   ukuran figur di dalam gambar tidak perlu seragam.
