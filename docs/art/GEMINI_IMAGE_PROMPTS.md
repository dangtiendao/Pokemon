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

---

## Phần 8: 6 Bộ Lễ Phục Đặc Biệt (`assets/art_inbox/characters/special_*_sheet.png`) — Turnaround 3 Hướng

> **Quy chuẩn Sprite Nhân Vật Turnaround (`16:9` hoặc `3:2` nằm ngang):** Vẽ 3 tư thế đứng tách biệt đều nhau từ trái sang phải trên **nền trắng tinh `#FFFFFF`** (không đổ bóng đất, không nền cảnh, không chữ/nhãn), nét viền mực nâu sẫm đậm `crisp dark charcoal-brown ink outline` chuẩn Chibi HD-2D Pokémon Trainer (~2.5 đầu thân người):
> 1. **Trái:** Nhìn thẳng về trước (`down`).
> 2. **Giữa:** Nghiêng sang trái hoàn toàn (`left`, mặt và chân hướng sang trái ảnh).
> 3. **Phải:** Quay lưng về sau (`up`).
> Script `python scripts/import_hd2d_extras.py` sẽ tự động cắt 3 tư thế, xóa nền trắng giữ viền mực và đồng bộ sang `characters/special_*_{down,left,up}.png` cho cả PC & Mobile.

1. **`assets/art_inbox/characters/special_red_leaf_sheet.png`** (`special-red-leaf` — Trang Phục Huyền Thoại Red / Leaf)
   > 3-pose horizontal RPG character turnaround sheet spaced evenly on a solid pure white #FFFFFF background (1. Left: front view, 2. Middle: side profile facing strictly LEFT, 3. Right: back view), matching chibi HD-2D Pokémon trainer proportions (~2.5 head-to-body ratio), bold crisp dark charcoal-brown ink outlines, zero cast floor shadow, zero text, zero labels: Legendary Kanto Champion trainer wearing iconic crimson red cap with white front arc, red high-collar battle jacket over white tee, dark indigo denim jeans, red-and-white sneakers, and a sturdy leather adventurer backpack on back.

2. **`assets/art_inbox/characters/special_prismatic_master_sheet.png`** (`special-prismatic-master` — Bộ Lễ Phục Đại Sư 18 Hệ)
   > 3-pose horizontal RPG character turnaround sheet spaced evenly on a solid pure white #FFFFFF background (1. Left: front view, 2. Middle: side profile facing strictly LEFT, 3. Right: back view), matching chibi HD-2D Pokémon trainer proportions (~2.5 head-to-body ratio), bold crisp dark charcoal-brown ink outlines, zero cast floor shadow, zero text, zero labels: Grandmaster Martial Aura Trainer wearing a deep indigo-and-gold trimmed martial tunic, golden belt sash, sleek dark trousers with gold shin guards, a glowing prismatic sapphire forehead circlet band, and a flowing deep-blue-and-gold martial cape draped neatly on back.

3. **`assets/art_inbox/characters/special_kanto_professor_sheet.png`** (`special-kanto-professor` — Bộ Áo Blouse Giáo Sư Kanto)
   > 3-pose horizontal RPG character turnaround sheet spaced evenly on a solid pure white #FFFFFF background (1. Left: front view, 2. Middle: side profile facing strictly LEFT, 3. Right: back view), matching chibi HD-2D Pokémon trainer proportions (~2.5 head-to-body ratio), bold crisp dark charcoal-brown ink outlines, zero cast floor shadow, zero text, zero labels: Young Kanto Pokémon Research Professor with neat chestnut hair (no hat), slim scholar glasses, crisp long off-white laboratory coat over a burgundy polo shirt, khaki slacks, brown leather shoes, and carrying a neat leather field research satchel on back.

4. **`assets/art_inbox/characters/special_mythic_professor_sheet.png`** (`special-mythic-professor` — Lễ Phục Giáo Sư Huyền Thoại)
   > 3-pose horizontal RPG character turnaround sheet spaced evenly on a solid pure white #FFFFFF background (1. Left: front view, 2. Middle: side profile facing strictly LEFT, 3. Right: back view), matching chibi HD-2D Pokémon trainer proportions (~2.5 head-to-body ratio), bold crisp dark charcoal-brown ink outlines, zero cast floor shadow, zero text, zero labels: Mythic Senior Scholar Trainer wearing an ornate ivory-white and royal violet arcane research mantle coat with gold filigree trim, subtle golden laurel headpiece, dark navy ceremonial trousers, and an indigo-gold scholarly mantle draped cleanly across back.

5. **`assets/art_inbox/characters/special_genesis_mew_sheet.png`** (`special-genesis-mew` — Bộ Lễ Phục Khởi Nguyên Mew)
   > 3-pose horizontal RPG character turnaround sheet spaced evenly on a solid pure white #FFFFFF background (1. Left: front view, 2. Middle: side profile facing strictly LEFT, 3. Right: back view), matching chibi HD-2D Pokémon trainer proportions (~2.5 head-to-body ratio), bold crisp dark charcoal-brown ink outlines, zero cast floor shadow, zero text, zero labels: Celestial Mew Genesis Trainer wearing a luminous pastel rose-pink and pearl-cream ceremonial tunic, cute stylized pale-pink Mew-ear crystal tiara headband, rosy boots with white cuffs, and translucent iridescent sky-blue/pink ribbon tails flowing softly from back shoulders.

6. **`assets/art_inbox/characters/special_tower_sovereign_sheet.png`** (`special-tower-sovereign` — Bộ Trang Phục Quán Quân Tháp Bí Cảnh)
   > 3-pose horizontal RPG character turnaround sheet spaced evenly on a solid pure white #FFFFFF background (1. Left: front view, 2. Middle: side profile facing strictly LEFT, 3. Right: back view), matching chibi HD-2D Pokémon trainer proportions (~2.5 head-to-body ratio), bold crisp dark charcoal-brown ink outlines, zero cast floor shadow, zero text, zero labels: Battle Tower Sovereign Champion wearing a regal royal-indigo and metallic gold diamond-crest armored jacket, ornate golden Battle Tower crown, dark slate-gold armored greaves/boots, and a rich crimson-and-gold sovereign mantle cape hanging neatly from back.

---

## Phần 9: Bộ `32` Sprite Sheet Lưới `4×3` Toàn Diện (`assets/art_inbox/characters/*_grid_sheet.png`)

> **Chuẩn Lưới Tỷ Lệ Vàng `4×3` (`3:4` hoặc `1:1` trên nền `#FFFFFF`):**
> - **1 ảnh duy nhất cho mỗi nhân vật / trang phục**, chia thoáng đều **4 hàng × 3 cột** (không kẻ đường viền lưới, không chữ/số, không đổ bóng đất):
>   - **Hàng 1 (`down`):** `[Đứng thẳng | Bước chân trái về trước | Bước chân phải về trước]`
>   - **Hàng 2 (`left`):** `[Đứng nghiêng TRÁI | Sải trái bước 1 | Sải trái bước 2]` (mặt, mũi chân & mũ quay hẳn sang TRÁI)
>   - **Hàng 3 (`right`):** `[Đứng nghiêng PHẢI | Sải phải bước 1 | Sải phải bước 2]` (mặt, mũi chân & mũ quay hẳn sang PHẢI)
>   - **Hàng 4 (`up`):** `[Quay lưng LÊN TRÊN | Bước trái quay lưng lộ đế giày | Bước phải quay lưng lộ đế giày]`
> - **Mở rộng vô hạn:** Về sau khi muốn thêm NPC hoặc Trang phục mới, chỉ cần bỏ file `<role_moi>_grid_sheet.png` theo chuẩn này vào `assets/art_inbox/characters/` rồi chạy `python scripts/import_hd2d_extras.py`. Script tự cắt lưới, khử quầng viền alpha-bleed, thu nhỏ đa tầng Lanczos + viền nét về **`504×864`** (`168×216` / ô — tỷ lệ `7:9`) và đồng bộ `manifest.characterSheets` sang PC & Mobile.

### Khung Template Prompt Chuẩn `4×3`
`A crisp 2D HD-2D RPG character sprite sheet arranged in a strict 4-row by 3-column grid (12 evenly spaced poses) on a solid pure white #FFFFFF background with generous empty white margin around every sprite, NO grid lines, NO borders, NO text, NO labels, NO cast ground shadows, matching chibi Pokémon trainer proportions (~2.5 head-to-body ratio) with clean bold dark charcoal-brown #241C18 ink outlines and balanced cel-shading: Row 1 (facing straight DOWN): idle stand, left-leg-forward walk step, right-leg-forward walk step; Row 2 (facing strictly LEFT profile): idle stand, wide left-stride walk step 1, opposite left-stride walk step 2; Row 3 (facing strictly RIGHT profile): idle stand, wide right-stride walk step 1, opposite right-stride walk step 2; Row 4 (facing straight UP back view): idle back stand, left-foot-forward back walk step showing raised shoe sole, right-foot-forward back walk step showing raised shoe sole. Identical character proportions, head size, face, and outfit details across all 12 poses: [MÔ TẢ NHÂN VẬT / TRANG PHỤC].`

### Đợt 1 (`7` sheet): Alt Player & 6 Bộ Lễ Phục Đặc Biệt
1. `player_alt_grid_sheet.png` — Kanto female Pokémon trainer wearing pink-and-white classic cap with blue visor accent, burgundy-coral zipped athletic jacket over cream top, slim charcoal shorts over sky-blue tights, pink-white sneakers, chestnut hair ponytail, and tan backpack.
2. `special_red_leaf_grid_sheet.png` — Legendary Kanto Champion trainer wearing iconic crimson red cap with white front arc, red high-collar battle jacket over white tee, dark indigo denim jeans, red-and-white sneakers, dark brown spiky hair, and sturdy brown leather backpack.
3. `special_prismatic_master_grid_sheet.png` — Grandmaster Martial Aura Trainer wearing deep indigo-and-gold trimmed martial tunic, golden belt sash, sleek dark trousers with gold shin guards, glowing prismatic sapphire forehead circlet band, silver-white hair, and flowing deep-blue-and-gold cape on back.
4. `special_kanto_professor_grid_sheet.png` — Young Kanto Pokémon Research Professor with neat chestnut hair (no hat), slim scholar glasses, crisp long off-white laboratory coat over burgundy polo shirt, khaki slacks, brown leather shoes, and brown leather field research satchel on one shoulder.
5. `special_mythic_professor_grid_sheet.png` — Mythic Senior Scholar Trainer with silver-grey hair (no hat), golden laurel headband, ornate ivory-white and royal-violet arcane research mantle coat with gold filigree trim, dark navy trousers, and deep indigo-gold cape draped neatly on back.
6. `special_genesis_mew_grid_sheet.png` — Celestial Mew Genesis Trainer with pastel lilac-pink bob hair, pale-pink Mew-ear crystal tiara headband, pearl-cream & rose-pink ceremonial tunic skirt, rosy fur-cuff boots, and soft translucent sky-blue/pink ribbon tails flowing symmetrically behind shoulders.
7. `special_tower_sovereign_grid_sheet.png` — Battle Tower Sovereign Champion with neat dark navy hair, ornate golden Battle Tower crown, royal-indigo and metallic gold diamond-crest armored jacket, dark slate-gold armored greaves/boots, and crimson-and-gold sovereign mantle cape on back.

### Đợt 2 (`9` sheet): 9 Bộ Trang Phục Hệ Đầu (`Normal` → `Ground`)
8. `outfit_normal_grid_sheet.png` — Classic Kanto Traveler Set (`Bộ Lữ Khách Nguyên Bản`): warm cream-and-tan safari adventurer cap, rugged khaki canvas explorer jacket with brown leather pockets, cargo shorts & padded running sneakers, neck bandana, and tan expedition backpack.
9. `outfit_fire_grid_sheet.png` — Magma Vanguard Set (`Bộ Tiên Phong Dung Nham`): crimson-orange explorer cap topped with brass-rimmed ash goggles, heat-resistant basalt-black and ember-orange armored jacket, alloy knee-pad ash boots, and glowing magma-orange shoulder scarf/cape.
10. `outfit_water_grid_sheet.png` — Tidal Diver Set (`Bộ Kình Ngư Triều Dâng`): sleek cerulean dive hood with cyan pressure goggles, cobalt-blue hydro-scale diving suit jacket with silver chest trim, navy aerodynamic wetsuit pants with hydro-fin boots, and translucent silver-blue wave cape.
11. `outfit_grass_grid_sheet.png` — Verdant Sage Set (`Bộ Hiền Giả Rừng Xanh`): woven emerald vine & leaf sun hat with small cream flower, mossy botanical herbalist coat over warm beige tunic, thorn-guard forest leggings & root boots, and leather satchel holding glowing spore vials & flowers on back.
12. `outfit_electric_grid_sheet.png` — Volt Engineer Set (`Bộ Kỹ Sư Xung Điện`): yellow-and-black insulated headphones & amber frequency visor goggles, rubberized volt-yellow and charcoal capacitor jacket, grounded navy pants & spark-sole sneakers, and compact glowing copper-and-cyan Tesla coil pack on back.
13. `outfit_ice_grid_sheet.png` — Glacier Sentinel Set (`Bộ Hộ Vệ Băng Hà`): sky-blue arctic fur-trimmed hood with frost goggles, crystalline ice-blue insulated winter parka coat, fleece-lined navy snow trousers & cleated ice boots, and shimmering pale-cyan frost-crystal cape/scarf.
14. `outfit_fighting_grid_sheet.png` — Aura Martial Master Set (`Bộ Võ Sư Cực Đạo`): crimson flame-tail martial headband, steel-threaded charcoal-and-crimson sleeveless martial gi over wrapped forearms, wide dark martial hakama pants & grip tabi shoes, and flowing golden-sash master belt tail behind waist.
15. `outfit_poison_grid_sheet.png` — Venom Alchemist Set (`Bộ Giả Kim Độc Vụ`): deep purple alchemist hood with brass beak-filter mask & lime-green goggles, dark plum corrosion-proof leather trench coat, marshland waterproof boots, and belt/back rack holding glowing violet venom serum vials.
16. `outfit_ground_grid_sheet.png` — Desert Nomad Set (`Bộ Du Mục Sa Mạc`): ochre-tan desert keffiyeh scarf wrap & sandstorm amber goggles, sandstone-brown lizard-scale armor vest, padded knee desert trousers & sand-strider boots, and golden-sand cape with a small archaeological digger spade strapped on back.

### Đợt 3 (`9` sheet): 9 Bộ Trang Phục Hệ Sau (`Flying` → `Fairy`)
17. `outfit_flying_grid_sheet.png` — Gale Aviator Set (`Bộ Không Kỵ Trường Phong`): azure-blue leather aviator cap with sky goggles, ultralight white-and-sky-blue aerodynamic pilot jacket, parachute-harness cargo pants & cushioned landing boots, and neat mechanical feather glider wings folded neatly on back.
18. `outfit_psychic_grid_sheet.png` — Astral Seer Set (`Bộ Tiên Tri Tinh Tú`): ornate golden psychic crown circlet with glowing magenta gem, flowing violet-magenta arcane astral robe etched with gold celestial runes, zero-gravity silk boots, and luminous golden-pink spinning rune halo ring floating behind shoulders.
19. `outfit_bug_grid_sheet.png` — Chitin Ranger Set (`Bộ Thợ Săn Giáp Trùng`): lime-green ranger pith cap with multifaceted magnifying bug-eye goggles, olive-and-lime chitin plate light armor jacket, tree-climber grip boots, and glowing emerald net-catcher pole & nectar canister worn cleanly on back.
20. `outfit_rock_grid_sheet.png` — Granite Delver Set (`Bộ Thợ Mỏ Cự Thạch`): sturdy amber-and-slate miner helmet with warm glowing headlamp gemstone, heavy granite-brown stone-plate work vest, reinforced mining overalls & stone-toe boots, and compact rock-drill pack & geologist hammer strapped on back.
21. `outfit_ghost_grid_sheet.png` — Spectral Shrine Medium Set (`Bộ Linh Mục U Ảnh`): violet hooded cloak & cute white-and-purple Kitsune spirit mask worn tilted on temple/side of head, obsidian-and-indigo haori priest coat embroidered with glowing cyan spirit wisps, silent dark hakama & tabi sandals, and floating spectral paper lantern carried neatly behind/at hip.
22. `outfit_dragon_grid_sheet.png` — Imperial Dragon Knight Set (`Bộ Long Kỵ Hoàng Gia`): draconic horned slate-and-gold knight helm/crest exposing anime eyes, ancient sapphire-and-gold scaled dragonscale armor breastplate, knight greaves & claw boots, and rich royal crimson champion cape draped from shoulders.
23. `outfit_dark_grid_sheet.png` — Nightfall Shadow Set (`Bộ Dạ Hành Ám Ảnh`): sleek midnight-black shadow hood with glowing red night-vision visor lenses, tactical matte-black leather stealth jacket, flexible stealth pants & padded soft boots, and tattered obsidian-moonlight cloak & lower-face mask scarf.
24. `outfit_steel_grid_sheet.png` — Forge Titan Set (`Bộ Thiết Giáp Đúc Lò`): brushed silver titanium visor knight helmet, high-tensile steel-blue-and-silver alloy chestplate armor, mechanical belt greaves & magnetic lock sabatons, and compact metallic shoulder-mounted energy shield & steel mesh cape.
25. `outfit_fairy_grid_sheet.png` — Moonblossom Sylph Set (`Bộ Nguyệt Hoa Yêu Tinh`): pastel pink-and-gold moonlit floral bell circlet wreath, pearlescent rose-ivory silk tunic coat, starlight fairy skirt/breeches & ribbon-tied pastel boots, and translucent iridescent pastel butterfly wings & dreamy silk ribbons behind back.

### Đợt 4 (`7` sheet): 7 Vai Trò NPC Kinh Điển
26. `oak_grid_sheet.png` — Professor Oak inspired senior Pokémon researcher with swept silver-grey hair (no hat), crisp white lab coat over dark burgundy-brown polo shirt, beige slacks, brown shoes.
27. `nurse_grid_sheet.png` — Nurse Joy inspired Pokémon Center healer with glossy pastel rose-pink hair looped on both sides, crisp white nurse cap with pink cross emblem, pink-and-white dress apron uniform, pink flats.
28. `mart_grid_sheet.png` — PokéMart friendly shopkeeper clerk with cerulean blue visor cap, royal-blue buttoned shop vest over crisp white shirt, dark navy trousers, clean dark shoes.
29. `rival_grid_sheet.png` — Spiky auburn-brown haired rival trainer (no hat) wearing royal-navy collar jacket with black trim, grey tactical cargo trousers, dark sneakers, emerald-gold pendant.
30. `rocket_grid_sheet.png` — Sleek Team Rocket Grunt with matte charcoal-black peaked cap, sharp black tactical uniform with bold crimson "R" chest emblem, black boots and gloves.
31. `gym_grid_sheet.png` — Prestigious Pokémon Gym Leader & Ace Champion wearing ornate crimson-and-gold trimmed martial badge coat, golden shoulder epaulettes, dark tailored trousers, polished boots, and proud cape.
32. `villager_grid_sheet.png` — Warm Kanto friendly town villager wearing casual sage-green cardigan sweater over cream shirt, neat brown trousers, comfortable tan walking shoes, small satchel.

---

## Phần 10: Chân Dung Nhân Vật Hologram (`assets/art_inbox/portraits/<npc_id>.png`) & Props Mới (`props/`)

> **Quy tắc Sản xuất (Gemini Chrome):** Toàn bộ tranh vẽ mới phải được sinh trực tiếp trên **Gemini Chrome** rồi lưu vào `assets/art_inbox/portraits/<npc_id>.png` (hoặc `props/<prop>.png`) và chạy `npm run import:art`. Không dùng model tạo ảnh khác.

### Khung Template Prompt Chân Dung NPC (`1:1` nền `#FFFFFF`)
`Clean anime-inspired HD-2D RPG upper-body bust portrait of [MÔ TẢ NHÂN VẬT], expressive confident eyes, crisp dark ink lineart with clean cel shading, centered waist-up framing, isolated on solid flat pure white #FFFFFF background, no text, no border, no background scenery.`

### Danh sách Chân Dung Khuyên Tạo Trước (`portraits/`)
1. `npc_prof_oak.png` — Senior Pokémon Professor Oak with silver-grey hair, warm wise smile, white lab coat over burgundy polo.
2. `rival_blue.png` — Confident spiky auburn-haired Pokémon rival wearing navy collar jacket and emerald pendant.
3. `gym_brock.png` — Stoic rock-type Gym Leader with spiky dark hair, olive vest over orange shirt.
4. `gym_misty.png` — Energetic water-type Gym Leader with orange side-ponytail hair, yellow tank top and denim shorts.
5. `boss_giovanni.png` — Ruthless crime syndicate boss in sharp dark tailored suit with crimson "R" lapel pin.
6. `champion_cynthia.png` — Elegant Sinnoh Champion with long flowing blonde hair and sleek black fur-trimmed coat.

### Props Mở Rộng Bản Đồ & Nội Thất (`assets/art_inbox/props/`)
1. `rare_chest.png` — Ornate golden-and-crimson Poké-Ball treasure chest resting cleanly on solid `#FFFFFF` background.
2. `daily_supply.png` — Sleek blue-and-cyan Poké-Supply drop capsule crate resting cleanly on solid `#FFFFFF` background.
3. `fountain.png` — Grand limestone town plaza fountain with sparkling clear water jets, isolated on `#FFFFFF`.
4. `healing_machine.png` — Iconic Pokémon Center healing machine console with 6 glowing cyan Poké-Ball slots, isolated on `#FFFFFF`.
5. `pc_terminal.png` — Sleek glowing cyan Sci-fi Pokémon Storage PC terminal kiosk, isolated on `#FFFFFF`.


---

## Phần 11 — Vẽ Lại Props Góc Nhìn Top-Down 3/4 Chuẩn (`assets/art_inbox/props/`)

> **Quan trọng để tránh lỗi sai phối cảnh / viền trắng / lỗ hổng khi import:**
> - **Góc nhìn:** BẮT BUỘC dùng **strict flat-front top-down 3/4 orthographic RPG camera** (nhìn thẳng từ trên xuống hơi chếch, cạnh đáy nằm NGANG song song mép dưới ảnh). **TUYỆT ĐỐI KHÔNG** vẽ góc isometric 45 độ chéo góc!
> - **Nền:** Solid flat pure `#FFFFFF` white background, **KHÔNG** vẽ hào quang phát sáng (glow/mist/aura), **KHÔNG** vẽ bóng đổ xám lan ra nền, **KHÔNG** để lỗ trống hở nền trắng bên trong tán lá.
> - Sau khi tạo xong bằng **Gemini Chrome**, lưu PNG vào `assets/art_inbox/props/<tên>.png` rồi chạy `npm run import:art`.

### Template Prompt Chuẩn Cho Props
```text
Create ONE single HD-2D Pokémon RPG map prop asset for: [OBJECT DESCRIPTION].
CAMERA & PROJECTION: Strict orthographic 3/4 top-down 2D RPG perspective (front wall/edge completely HORIZONTAL and parallel to the bottom edge of the image — NEVER isometric, NEVER 45-degree rotated, NEVER tilted).
STYLE: Hand-painted crisp pixel-inspired HD-2D JRPG prop (Octopath Traveler / classic DS Pokémon aesthetic), subtle dark 1px silhouette outline, solid lush shading with zero gaps inside foliage.
ISOLATION: Centered cleanly on a completely solid flat pure white (#FFFFFF) background. NO drop shadow on the white floor, NO glowing mist/halo fading into white, NO frame border, NO text.
```

### Danh sách cần vẽ lại bằng Gemini Chrome (`assets/art_inbox/props/`)
1. `metro_planter.png` — Horizontal rectangular modern stone street planter box filled with lush rounded green hedges and tiny pink & yellow blossoms, front face perfectly horizontal (NOT angled isometric).
2. `flower_bed.png` — Rustic low timber garden planter border packed tightly with dense dark-green foliage and varied colorful wildflowers (rose pink, buttercup yellow, sky blue), zero gaps showing background.
3. `portal_mat.png` — Flat circular stone & teal-rune teleportation floor pad with crisp glowing cyan chevron arrow carved in stone, clean hard dark rim edge on pure `#FFFFFF` (no outer white haze).
4. `bush.png` — Dense rounded emerald hedge shrub with layered leaves and subtle wild berries, completely solid interior with zero white gaps between leaves.
5. `cliff_wall.png` — Seamless horizontal rocky plateau cliff face topped with a lush overhanging grass rim, front rock face completely horizontal, tileable left-to-right.
6. `cliff_stairs.png` — Carved stone outdoor hillside stairway ascending straight up (front steps completely horizontal), flanked by low stone curbs.
7. `daily_supply.png` — Compact metallic cyan-and-navy Poké-Supply supply crate chest with silver clasps and glowing teal Poké-emblem lock.
8. `rare_chest.png` — Ornate crimson-and-gold luxury Poké-Ball treasure chest with brushed brass trim.
9. `indoor_wall.png` — Clean modern Pokémon Center / Lab paneled upper wall segment with brushed steel wainscoting trim, horizontal orientation.
