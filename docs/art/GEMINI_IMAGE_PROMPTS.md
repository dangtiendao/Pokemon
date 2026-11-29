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
