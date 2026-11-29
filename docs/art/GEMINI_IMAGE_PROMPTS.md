# Bộ Prompt Chuẩn Sinh Ảnh Trên Gemini Chrome (HD-2D Illustrated Pack)

> **Mục đích:** Tạo bộ ảnh nền **17 Sàn Đấu Battle (16:9)** và **6 Công Trình Landmark Overworld** bằng gói Gemini Web đang mở sẵn trên Chrome, sau đó chạy `npm run import:art` để tự động tách nền, chuẩn hóa kích thước và đồng bộ sang cả PC (`client-pc`) & Mobile (`client-mobile`).

---

## Quy Trình Thực Hiện (3 Bước)

1. Mở tab **Gemini** trên Chrome, copy từng Prompt bên dưới để tạo ảnh.
2. Lưu ảnh tải về (định dạng `.png`) vào đúng thư mục đích:
   - Phông nền trận đấu → `assets/art_inbox/battle_bg/<tên-biome>.png`
   - Tòa nhà Overworld → `assets/art_inbox/landmarks/<tên-công-trình>.png`
3. Chạy lệnh trong terminal tại thư mục gốc dự án:
   ```bash
   npm run import:art
   ```
   *(Có thể chạy `python scripts/import-custom-art.py --dry-run` để kiểm tra trước khi xuất).*

---

## Phần 1: 17 Phông Nền Sàn Đấu Battle (`assets/art_inbox/battle_bg/<biome>.png`)

> **Lưu ý chung:** Tất cả ảnh Battle BG nên chọn tỷ lệ ngang **16:9**. Trong prompt đã khóa sẵn yêu cầu **không vẽ nhân vật, không vẽ Pokémon, không chữ/UI** để ghép mượt vào sân đấu.

### Style Keyword Dùng Chung
`Warm sunlit HD-2D RPG illustrated battle background, clean painterly brushwork with crisp ink contours, Pokémon HeartGold/modern 2D anime game aesthetic, wide 16:9 landscape view, clear open flat ground in lower half for battle arena, no characters, no monsters, no text, no UI.`

1. **`town.png`** (`town` — Đô thị yên bình)
   > Warm sunlit HD-2D RPG illustrated battle background, peaceful countryside town courtyard with cobblestone plaza, cozy red-roofed cottages in soft distance, blossoming trees, clear blue sky with fluffy clouds, open flat stone-and-grass ground in lower half, clean painterly brushwork, 16:9, no characters, no monsters, no text.

2. **`route.png`** (`route` — Đồng cỏ & Đường mòn)
   > Warm sunlit HD-2D RPG illustrated battle background, lush green meadow trail with wildflowers, gentle rolling hills and distant forest treeline, bright clear daytime sky with soft clouds, open grassy clearing in lower half, clean painterly brushwork, 16:9, no characters, no monsters, no text.

3. **`forest.png`** (`forest` — Rừng rậm)
   > Warm sunlit HD-2D RPG illustrated battle background, enchanted dense emerald forest clearing, tall ancient oak and pine trees with sunbeams filtering through leafy canopy, mossy forest floor clearing in foreground, clean painterly brushwork, 16:9, no characters, no monsters, no text.

4. **`cave.png`** (`cave` — Hang động)
   > Atmospheric HD-2D RPG illustrated battle background, deep subterranean crystal cavern, jagged stone stalactites hanging from ceiling, subtle glowing blue mineral veins on distant rock walls, flat rocky cave floor in lower half, warm ambient lantern rim light, 16:9, no characters, no monsters, no text.

5. **`water.png`** (`water` — Biển & Sông hồ)
   > Warm sunlit HD-2D RPG illustrated battle background, sparkling azure ocean horizon with calm sunlit ripples, distant rocky sea stacks and tropical clouds, shallow turquoise water surface in lower half, clean painterly brushwork, 16:9, no characters, no monsters, no text.

6. **`indoor.png`** (`indoor` — Trong nhà / Hội quán)
   > Warm HD-2D RPG illustrated battle background, spacious polished indoor training hall and arena interior, tall sunlit glass windows along stone-and-wood paneled walls, gleaming tiled battle floor in foreground, 16:9, no characters, no monsters, no text.

7. **`volcano.png`** (`volcano` — Núi lửa)
   > Dramatic HD-2D RPG illustrated battle background, active volcanic caldera, dark basalt cliffs, glowing rivers of molten orange lava in the distance, rising glowing embers against smoky crimson sky, flat obsidian stone floor in lower half, 16:9, no characters, no monsters, no text.

8. **`ice.png`** (`ice` — Băng tuyết)
   > Crisp HD-2D RPG illustrated battle background, serene snowy alpine glacier valley, glistening ice crystal spires and snow-capped peaks under pale arctic blue sky, flat packed snow and translucent ice ground in lower half, 16:9, no characters, no monsters, no text.

9. **`island.png`** (`island` — Đảo nhiệt đới Sevii / Alola)
   > Warm sunlit HD-2D RPG illustrated battle background, tropical paradise island beach, swaying palm trees framing turquoise bay, golden sandy shoreline in lower half, bright sunny sky with cumulus clouds, 16:9, no characters, no monsters, no text.

10. **`league.png`** (`league` — Liên Minh Indigo / Đấu trường Vô địch)
    > Grand HD-2D RPG illustrated battle background, majestic Indigo League champion colosseum interior, towering marble pillars, golden banners, dramatic stadium spotlights shining down onto polished royal slate battle floor, 16:9, no characters, no monsters, no text.

11. **`desert.png`** (`desert` — Sa mạc)
    > Warm sunlit HD-2D RPG illustrated battle background, vast golden sand dunes under shimmering clear desert sky, distant sandstone mesas and sparse desert cacti, flat wind-rippled golden sand clearing in lower half, 16:9, no characters, no monsters, no text.

12. **`swamp.png`** (`swamp` — Đầm lầy)
    > Atmospheric HD-2D RPG illustrated battle background, misty twilight marshland, gnarled willow trees draped with hanging moss, murky olive-green shallow water and lily pads, flat muddy moss-covered bank in lower half, 16:9, no characters, no monsters, no text.

13. **`ruins.png`** (`ruins` — Di tích cổ)
    > Atmospheric HD-2D RPG illustrated battle background, ancient overgrown stone temple ruins, weathered carved rune pillars covered in emerald vines, warm golden sunbeams piercing temple arches, flat cracked flagstone floor in lower half, 16:9, no characters, no monsters, no text.

14. **`city_metro.png`** (`city_metro` — Đô thị hiện đại)
    > Vibrant HD-2D RPG illustrated battle background, bustling modern metropolis rooftop battle court at golden hour, sleek glass skyscrapers and glowing city billboards in background, clean paved urban battle terrace in foreground, 16:9, no characters, no monsters, no text.

15. **`canyon.png`** (`canyon` — Hẻm núi đá đỏ)
    > Warm sunlit HD-2D RPG illustrated battle background, dramatic red terracotta canyon gorge, layered sandstone cliff walls under bright afternoon sky, flat dusty ochre canyon floor in foreground, 16:9, no characters, no monsters, no text.

16. **`ultra_space.png`** (`ultra_space` — Không gian Ultra Space)
    > Surreal HD-2D RPG illustrated battle background, cosmic astral dimension, deep violet-indigo nebula sky with floating translucent amethyst crystal shards and aurora ribbons, glowing crystalline void platform in foreground, 16:9, no characters, no monsters, no text.

17. **`area_zero.png`** (`area_zero` — Hố Khổng Lồ Area Zero)
    > Ethereal HD-2D RPG illustrated battle background, mysterious subterranean crater paradise, bioluminescent cyan-emerald crystal formations and misty waterfalls along towering chasm walls, glowing ancient stone and crystal floor in foreground, 16:9, no characters, no monsters, no text.

---

## Phần 2: 6 Công Trình Landmark Overworld (`assets/art_inbox/landmarks/<kind>.png`)

> **Lưu ý quan trọng:** Toàn bộ ảnh Landmark cần đứng trên **nền xanh lá trơn `#00FF00` (chroma green) hoặc trắng tinh `#FFFFFF`**, góc nhìn **3/4 top-down RPG (kiểu Pokémon HeartGold / Link's Awakening 2D)**, không vẽ cỏ hay đất xung quanh để script `import-custom-art.py` tách nền trong suốt sạch sẽ.

1. **`pokecenter.png`** (`pokecenter` — Trung tâm Pokémon)
   > Single standalone 2D top-down 3/4 view RPG building sprite of a cozy Pokémon Center, iconic rounded crimson red roof with a large white Poké Ball emblem on top, warm cream walls, glowing cyan automatic glass sliding doors, flower planter boxes, crisp dark ink outline, clean HD-2D RPG game art, isolated on solid flat pure white #FFFFFF background, no ground grass, no cast shadow on background, no text.

2. **`pokemart.png`** (`pokemart` — Cửa hàng PokéMart)
   > Single standalone 2D top-down 3/4 view RPG building sprite of a tidy PokéMart shop, bright cobalt blue sloped roof with clean white "MART" roof sign, crisp white walls, welcoming blue glass sliding door and shop awning, crisp dark ink outline, clean HD-2D RPG game art, isolated on solid flat pure white #FFFFFF background, no ground grass, no cast shadow on background, no text besides MART.

3. **`gym.png`** (`gym` — Hội quán Gym)
   > Single standalone 2D top-down 3/4 view RPG building sprite of a grand Pokémon Gym arena, ornate dark slate and golden trimmed roof with "GYM" crest plaque, classical stone pillars flanking wooden double doors, crisp dark ink outline, clean HD-2D RPG game art, isolated on solid flat pure white #FFFFFF background, no ground grass, no cast shadow on background.

4. **`house.png`** (`house` — Nhà dân Kanto)
   > Single standalone 2D top-down 3/4 view RPG building sprite of a charming Kanto countryside house, warm terracotta shingle roof with brick chimney, cream plaster walls, warm lit paned windows with flower boxes, wooden front door, crisp dark ink outline, clean HD-2D RPG game art, isolated on solid flat pure white #FFFFFF background, no ground grass, no cast shadow on background.

5. **`oak_lab.png`** (`oak_lab` — Phòng Nghiên Cứu Giáo Sư)
   > Single standalone 2D top-down 3/4 view RPG building sprite of a Pokémon Professor Research Laboratory, wide sage-green and slate roof with skylight dome and spinning rooftop anemometer, warm cream walls with tall lab windows, crisp dark ink outline, clean HD-2D RPG game art, isolated on solid flat pure white #FFFFFF background, no ground grass, no cast shadow on background.

6. **`tower.png`** (`tower` — Tháp Cổ / Đài Kỷ Niệm)
   > Single standalone 2D top-down 3/4 view RPG building sprite of a traditional mystical stone-and-pagoda Pokémon Tower, tiered dark indigo roofs with golden spire, stone lantern doorway, crisp dark ink outline, clean HD-2D RPG game art, isolated on solid flat pure white #FFFFFF background, no ground grass, no cast shadow on background.


---

## Phần 3: 8 Bộ Texture Mặt Đất Seamless (`assets/art_inbox/terrains/`)

*(Tỷ lệ `1:1` — full-bleed lặp 4 cạnh để `npm run import:art` cắt `88%` bỏ góc watermark, hòa rìa liền mạch và chia lưới `128×128` 4×4 ô `32×32px`).*

1. `assets/art_inbox/terrains/grass.png`
   > Seamless top-down 2D RPG meadow grass terrain tile texture, soft painterly olive-green and sage moss tufts with subtle soil speckles and scattered tiny clover leaves, warm sunlit HD-2D game ground texture, flat straight overhead view, uniform tiling surface with no horizon, no objects, no border, no text.

2. `assets/art_inbox/terrains/tall_grass.png`
   > Seamless top-down 2D RPG lush wild tall grass encounter patch texture, dense layered emerald and olive grass blades softly swaying in sunlight with dark mossy shadows underneath, painterly HD-2D game ground texture, flat overhead view, no characters, no monsters, no border, no text.

3. `assets/art_inbox/terrains/dirt_path.png`
   > Seamless top-down 2D RPG countryside dirt trail ground texture, warm packed ochre-tan earth with fine sand grain, tiny smooth pebbles and subtle warm sunlight mottling, painterly HD-2D game ground texture, flat overhead view, uniform surface, no border, no text.

4. `assets/art_inbox/terrains/stone_plaza.png`
   > Seamless top-down 2D RPG town cobblestone plaza pavement texture, weathered warm cream and sandstone flagstones with gentle mossy crevices and hand-painted stone grain, painterly HD-2D game ground texture, flat overhead view, no border, no text.

5. `assets/art_inbox/terrains/sand.png`
   > Seamless top-down 2D RPG golden sandy shore and desert ground texture, fine warm wind-rippled sand grains with tiny shell fragments and soft shadow undulations, painterly HD-2D game ground texture, flat overhead view, no border, no text.

6. `assets/art_inbox/terrains/snow.png`
   > Seamless top-down 2D RPG alpine packed snow ground texture, soft ivory-white snow drifts with subtle cool pale-blue shadow pockets and crisp sparkling frost grain, painterly HD-2D game ground texture, flat overhead view, no border, no text.

7. `assets/art_inbox/terrains/water.png`
   > Seamless top-down 2D RPG clear cerulean pond and river water surface texture, gentle translucent turquoise-blue ripples and soft sunlight caustics, painterly HD-2D game ground texture, flat overhead view, no shoreline, no fish, no border, no text.

8. `assets/art_inbox/terrains/wood_bridge.png`
   > Seamless top-down 2D RPG rustic wooden bridge plank flooring texture, weathered oak timber planks laid horizontally with hand-painted wood grain, knots, iron nail heads and thin dark gaps between boards, painterly HD-2D game ground texture, flat overhead view, no railing, no text.

---

## Phần 4: 9 Vật Thể Thiên Nhiên & Gỗ Đá (`assets/art_inbox/props/`)

*(Tỷ lệ `1:1` trên nền trắng `#FFFFFF` — cùng nét mực tối vẽ tay với 6 Landmark để tách nền trong suốt).*

1. `assets/art_inbox/props/tree.png`
   > Single standalone 2D top-down 3/4 view RPG broadleaf oak tree sprite, lush layered sage-and-emerald leafy canopy with warm sunlit crown clusters, sturdy textured brown bark trunk and roots, crisp dark ink outline, clean HD-2D RPG game art matching cozy hand-painted town buildings, isolated on solid flat pure white #FFFFFF background, no ground grass, no cast shadow, no text.

2. `assets/art_inbox/props/pine_tree.png`
   > Single standalone 2D top-down 3/4 view RPG evergreen pine conifer tree sprite, multi-tiered spiky forest-green needle boughs with warm sunlit highlights and rugged bark trunk, crisp dark ink outline, clean HD-2D RPG game art matching hand-painted buildings, isolated on solid flat pure white #FFFFFF background, no ground grass, no cast shadow, no text.

3. `assets/art_inbox/props/palm_tree.png`
   > Single standalone 2D top-down 3/4 view RPG tropical coconut palm tree sprite, curved textured ringed trunk topped with lush arching emerald palm fronds and clusters of coconuts, crisp dark ink outline, clean HD-2D RPG game art, isolated on solid flat pure white #FFFFFF background, no ground grass, no cast shadow, no text.

4. `assets/art_inbox/props/bush.png`
   > Single standalone 2D top-down 3/4 view RPG leafy shrub bush sprite, rounded dense sage-green foliage cluster with tiny wildflowers and visible branch texture inside, crisp dark ink outline, clean HD-2D RPG game art, isolated on solid flat pure white #FFFFFF background, no ground grass, no cast shadow, no text.

5. `assets/art_inbox/props/fence.png`
   > Single standalone 2D top-down 3/4 view RPG rustic wooden picket fence segment sprite spanning horizontally, weathered warm oak wooden rails and posts with visible wood grain and iron nails, crisp dark ink outline, clean HD-2D RPG game art matching hand-painted cottages, isolated on solid flat pure white #FFFFFF background, no ground grass, no cast shadow, no text.

6. `assets/art_inbox/props/sign.png`
   > Single standalone 2D top-down 3/4 view RPG rustic wooden town signpost sprite, sturdy oak wooden post holding a weathered timber signboard with horizontal wood grain and carved blank plaque (no letters), crisp dark ink outline, clean HD-2D RPG game art, isolated on solid flat pure white #FFFFFF background, no ground grass, no cast shadow, no text.

7. `assets/art_inbox/props/rock.png`
   > Single standalone 2D top-down 3/4 view RPG weathered granite boulder rock sprite, craggy warm slate-and-brown stone facets with patches of soft green moss along the crevices, crisp dark ink outline, clean HD-2D RPG game art, isolated on solid flat pure white #FFFFFF background, no ground grass, no cast shadow, no text.

8. `assets/art_inbox/props/statue.png`
   > Single standalone 2D top-down 3/4 view RPG ornate Gym monument stone pillar statue sprite, carved limestone pedestal topped with a golden Poké-crest sphere ornament and subtle moss accents, crisp dark ink outline, clean HD-2D RPG game art, isolated on solid flat pure white #FFFFFF background, no ground grass, no cast shadow, no text.

9. `assets/art_inbox/props/flowers.png`
   > Single standalone 2D top-down 3/4 view RPG wildflower garden cluster sprite, delicate blossoms in warm cream, soft coral pink, and buttercup yellow nestled among natural green leaves, crisp dark ink outline, clean HD-2D RPG game art, isolated on solid flat pure white #FFFFFF background, no ground grass, no cast shadow, no text.

---

## Phần 5: 6 Bảng Sheet `2×2` (8 Vật Cản `BFS`, 12 Prop Sinh Cảnh, `portal_mat` & 4 Bẫy Battle) + `zero_crystal`

> **Quy chuẩn Grid `2×2` (`assets/art_inbox/sheets/*.png`):** Tỷ lệ `1:1` trên **nền trắng tinh `#FFFFFF`**, chia đều 4 góc phần tư tách biệt hoàn toàn (khoảng trắng rộng ở giữa chữ thập, không chạm mép, không vẽ đường kẻ khung, không chữ/nhãn). Script `import-custom-art.py` sẽ tự động cắt 4 ô, xóa nền trắng và chuẩn hóa kích thước.

1. **`assets/art_inbox/sheets/bfs_a.png`** (`bfs_cut`, `bfs_flash`, `bfs_rock_smash`, `bfs_fly_pad`)
   > 2x2 grid sprite sheet of 4 separate 2D top-down 3/4 view RPG map obstacles cleanly spaced in 4 quadrants on a solid pure white #FFFFFF background with generous empty white margin between each object and no grid lines, no labels, no text, crisp dark ink outline, clean HD-2D hand-painted RPG game art: Top-Left: dense thorny bramble bush with sharp dark thorns blocking a trail (Cut obstacle); Top-Right: weathered ancient stone pedestal holding an unlit glowing golden light orb crystal (Flash beacon); Bottom-Left: cracked warm grey-brown granite boulder revealing glowing amber mineral fissures inside (Rock Smash rock); Bottom-Right: circular carved stone wind-compass medallion pad with subtle cyan-gold wing emblem (Fly fast-travel pad).

2. **`assets/art_inbox/sheets/bfs_b.png`** (`bfs_surf_edge`, `bfs_strength`, `bfs_waterfall`, `bfs_whirlpool`)
   > 2x2 grid sprite sheet of 4 separate 2D top-down 3/4 view RPG map obstacles cleanly spaced in 4 quadrants on a solid pure white #FFFFFF background with generous empty white margin between each object and no grid lines, no labels, no text, crisp dark ink outline, clean HD-2D hand-painted RPG game art: Top-Left: rustic wooden water-launch dock step with small cerulean splashing wave crest at water edge (Surf launch edge); Top-Right: massive heavy round mossy granite boulder with ancient carved grooves (Strength push boulder); Bottom-Left: vertical rushing blue-white waterfall cascade pouring over rocky cliff ledge with foamy mist at base (Waterfall obstacle); Bottom-Right: swirling deep cerulean ocean whirlpool vortex with white seafoam spirals (Whirlpool/Dive obstacle).

3. **`assets/art_inbox/sheets/biome_nature.png`** (`desert_cactus`, `swamp_tree`, `ruins_pillar`, `ice_pillar`)
   > 2x2 grid sprite sheet of 4 separate 2D top-down 3/4 view RPG environment props cleanly spaced in 4 quadrants on a solid pure white #FFFFFF background with generous empty white margin between each object and no grid lines, no labels, no text, crisp dark ink outline, clean HD-2D hand-painted RPG game art: Top-Left: tall green ribbed desert saguaro cactus with small yellow cactus flower on top; Top-Right: gnarled dark-bark marshland willow tree draped with hanging olive-green moss strands; Bottom-Left: weathered ancient carved stone temple pillar wrapped in creeping emerald vines and moss; Bottom-Right: tall translucent faceted arctic glacier ice crystal spire with crisp sky-blue highlights.

4. **`assets/art_inbox/sheets/biome_stone.png`** (`canyon_rock`, `volcano_rock`, `cave_wall`, `portal_mat`)
   > 2x2 grid sprite sheet of 4 separate 2D top-down 3/4 view RPG environment props cleanly spaced in 4 quadrants on a solid pure white #FFFFFF background with generous empty white margin between each object and no grid lines, no labels, no text, crisp dark ink outline, clean HD-2D hand-painted RPG game art: Top-Left: layered red-ochre sandstone canyon rock formation; Top-Right: jagged dark basalt volcanic rock with subtle warm glowing ember cracks at base; Bottom-Left: rugged subterranean slate cave boulder wall cluster with small blue mineral flecks; Bottom-Right: flat top-down glowing cyan-and-gold carved stone runic travel portal pad with soft arcane ring.

5. **`assets/art_inbox/sheets/biome_urban.png`** (`lamp_post`, `metro_lamp`, `metro_planter`, `ultra_crystal`)
   > 2x2 grid sprite sheet of 4 separate 2D top-down 3/4 view RPG environment props cleanly spaced in 4 quadrants on a solid pure white #FFFFFF background with generous empty white margin between each object and no grid lines, no labels, no text, crisp dark ink outline, clean HD-2D hand-painted RPG game art: Top-Left: classic wrought-iron Victorian town streetlamp with warm glowing amber glass lantern; Top-Right: sleek modern steel metropolis streetlight with glowing cyan LED lamp head; Bottom-Left: modern stone city planter box filled with trimmed green shrubs and pink-yellow blossoms; Bottom-Right: floating faceted violet-magenta cosmic crystal shard cluster (Ultra Space crystal).

6. **`assets/art_inbox/sheets/battle_hazards.png`** (`hazard_stealth_rock`, `hazard_spikes`, `hazard_toxic_spikes`, `hazard_sticky_web`)
   > 2x2 grid sprite sheet of 4 separate 2D RPG battle field hazard effects cleanly spaced in 4 quadrants on a solid pure white #FFFFFF background with generous empty white margin between each object and no grid lines, no labels, no text, crisp dark ink outline, clean HD-2D hand-painted RPG game art: Top-Left: cluster of sharp jagged floating brown-gold levitating stone shards (Stealth Rock); Top-Right: metallic silver-steel sharp caltrop ground spikes pointing upward (Spikes); Bottom-Left: purple-tipped venomous caltrop thorns oozing glowing violet poison droplets (Toxic Spikes); Bottom-Right: flat perspective sticky white-silver spider web net spread across ground (Sticky Web).

7. **`assets/art_inbox/props/zero_crystal.png`** (Ảnh đơn `1:1` trên nền trắng `#FFFFFF`)
   > Single standalone 2D top-down 3/4 view RPG crystal formation sprite, radiant translucent cyan-turquoise Terastal quartz crystal cluster with crisp geometric facets and bright inner glow, crisp dark ink outline, clean HD-2D RPG game art, isolated on solid flat pure white #FFFFFF background, no ground grass, no cast shadow, no text.

---

## Phần 6: 11 Texture Mặt Đất Sinh Cảnh Mới (`assets/art_inbox/terrains/`) — Ảnh Đơn `1:1` Seamless

1. `assets/art_inbox/terrains/cave_floor.png`
   > Seamless top-down 2D RPG subterranean cave ground texture, packed slate-brown cavern stone with small scattered pebbles and natural mineral speckles, painterly HD-2D game ground texture, flat straight overhead view, uniform tiling surface, no border, no text.
2. `assets/art_inbox/terrains/volcano_floor.png`
   > Seamless top-down 2D RPG volcanic ash and dark basalt stone ground texture, charcoal-brown cooled igneous rock cracks with faint warm ember dust, painterly HD-2D game ground texture, flat straight overhead view, uniform tiling surface, no border, no text.
3. `assets/art_inbox/terrains/lava.png`
   > Seamless top-down 2D RPG molten volcanic lava surface texture, glowing bright orange-gold magma rivers swirling around dark crusted basalt magma plates, painterly HD-2D game ground texture, flat straight overhead view, uniform tiling surface, no border, no text.
4. `assets/art_inbox/terrains/ice_floor.png`
   > Seamless top-down 2D RPG smooth frozen glacier ice sheet texture, translucent sky-blue frozen lake ice with delicate pale white frost fractures and soft specular sheen, painterly HD-2D game ground texture, flat straight overhead view, uniform tiling surface, no border, no text.
5. `assets/art_inbox/terrains/indoor_floor.png`
   > Seamless top-down 2D RPG warm polished stone and cream marble tile flooring texture, clean grid of smooth ivory-beige tiles with subtle warm grout lines, painterly HD-2D game ground texture, flat straight overhead view, uniform tiling surface, no border, no text.
6. `assets/art_inbox/terrains/league_carpet.png`
   > Seamless top-down 2D RPG royal Indigo League grand hall crimson velvet carpet texture with subtle woven ornate gold-thread border pattern, painterly HD-2D game ground texture, flat straight overhead view, uniform tiling surface, no border, no text.
7. `assets/art_inbox/terrains/swamp_water.png`
   > Seamless top-down 2D RPG murky olive-emerald marshland bog water surface texture with gentle ripples, floating duckweed patches and tiny lily pads, painterly HD-2D game ground texture, flat straight overhead view, uniform tiling surface, no border, no text.
8. `assets/art_inbox/terrains/ruins_floor.png`
   > Seamless top-down 2D RPG ancient weathered temple flagstone pavement texture, carved stone slabs with mossy cracks and subtle faint ancient rune lines, painterly HD-2D game ground texture, flat straight overhead view, uniform tiling surface, no border, no text.
9. `assets/art_inbox/terrains/metro_road.png`
   > Seamless top-down 2D RPG clean modern city slate-asphalt street pavement texture with subtle stone aggregate grain and faint urban tile seams, painterly HD-2D game ground texture, flat straight overhead view, uniform tiling surface, no border, no text.
10. `assets/art_inbox/terrains/ultra_floor.png`
    > Seamless top-down 2D RPG cosmic Ultra Space crystalline void floor texture, deep indigo-violet faceted mineral tiles with soft glowing magenta energy veins, painterly HD-2D game ground texture, flat straight overhead view, uniform tiling surface, no border, no text.
11. `assets/art_inbox/terrains/zero_floor.png`
    > Seamless top-down 2D RPG Area Zero ancient crater floor texture, dark teal-slate stone plates inlaid with glowing cyan-turquoise crystal veins and moss specks, painterly HD-2D game ground texture, flat straight overhead view, uniform tiling surface, no border, no text.

---

## Phần 7: 4 Lớp Phủ Địa Hình Sân Đấu Battle (`assets/art_inbox/battle_fx/`) — Ảnh Đơn `16:9`

> - **`terrain_grassy.png`:** Sinh trên **nền trắng `#FFFFFF`** để tách nền giữ nét mực cho cụm hoa cỏ mọc quanh sân.
> - **`terrain_electric.png`, `terrain_psychic.png`, `terrain_misty.png`:** Sinh trên **nền đen tuyền `#000000`** để script chuyển độ sáng thành kênh Alpha phát sáng (*luminance-alpha glow*), hòa trộn mượt lên nền `battle_bg` hiện tại.

1. `assets/art_inbox/battle_fx/terrain_grassy.png` (`#FFFFFF`)
   > Wide 16:9 perspective lower-ground RPG battle arena overlay of lush sunlit emerald grass tufts, clover patches and small wildflowers arranged near the bottom half foreground, clean HD-2D hand-painted RPG game art with crisp ink outlines, isolated on solid flat pure white #FFFFFF background, upper half completely pure white, no characters, no monsters, no text.
2. `assets/art_inbox/battle_fx/terrain_electric.png` (`#000000`)
   > Wide 16:9 perspective glowing golden-yellow electric energy circuit lines and crackling lightning arcs spreading across a flat invisible ground plane in the lower half, radiant neon yellow-gold sparks, isolated on pure solid pitch-black #000000 background, upper half completely pure black, no characters, no monsters, no text.
3. `assets/art_inbox/battle_fx/terrain_psychic.png` (`#000000`)
   > Wide 16:9 perspective glowing magenta-violet psychic arcane magic circle rings, floating luminous runes and stardust aura spreading across a flat ground plane in the lower half, isolated on pure solid pitch-black #000000 background, upper half completely pure black, no characters, no monsters, no text.
4. `assets/art_inbox/battle_fx/terrain_misty.png` (`#000000`)
   > Wide 16:9 perspective ethereal pastel pink-and-lavender glowing fairy mist ribbons and sparkling magic dust swirls drifting low across the ground in the lower half, isolated on pure solid pitch-black #000000 background, upper half completely pure black, no characters, no monsters, no text.
