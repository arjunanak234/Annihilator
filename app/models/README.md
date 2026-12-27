Model: player, enemy/fighter1, enemy/fighter2, debris, asteroid, station_start, station_end (.glb)
Skala 1 unit = 1 meter, Y ke atas, hidung ke +Z.
asteroid.glb: 3-5 mesh variasi, radius sekitar 1 m, di-reset transform-nya.

station_start / station_end: animasi pintu bernama door_open (tertutup -> terbuka), Empty bernama dock di lantai hangar, bukaan minimal 9 x 6 m menghadap atas.
Opsional: Empty bernama jet, jet.001, dst. di bawah station menentukan posisi api jet.

## Model yang belum dibuat
Sudah didukung kode (tinggal upload): debris.glb, asteroid.glb.

Perlu disambungkan di kode setelah diupload:
| File | Isi | Ukuran kira-kira |
|---|---|---|
| boss.glb | kapal induk; track NLA idle, cage_charge, missile_open, death; Empty port_1..port_6 | lebar 26 m |
| missile.glb | missile pemain, hidung +Z | panjang 1,5 m |
| missile_boss.glb | missile boss, hidung +Z | panjang 2,2 m |
| black_hole.glb | black hole alami | radius 1 m (diskalakan game) |
| neutron_star.glb | neutron star | radius 1 m (diskalakan game) |
| pocket_black_hole.glb | item black hole | radius 1 m |
| pickup_hp.glb, pickup_power.glb, pickup_rocket.glb | item jatuhan | 1 m |
| gamma_ray_burst.glb, nano_armor.glb | opsional, untuk tampilan item | 1 m |

## Musuh (models/enemy/, hidung +Z)
| File | Status | Perilaku |
|---|---|---|
| enemy/fighter1.glb | ada | mengejar/mengitari, menembak peluru |
| enemy/fighter2.glb | belum ada | seperti fighter1, lebih tebal, menembak: 1 missile pengejar lalu 2 peluru |
