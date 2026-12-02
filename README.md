# ⚡ Antigravity Pikachu Neon Yellow Theme

![Pikachu Neon Mascot](assets/pikachu-neon-mascot.png)

ชุดธีมสีเหลืองนีออนเรืองแสง (**Neon Yellow + Midnight Cyber**) พร้อม **Pikachu ตัวปกติสุดน่ารัก** ครบทั้ง 3 รูปแบบ:
1. **Antigravity IDE / VS Code Color Theme** (`ide-theme/` + `pikachu-neon-theme-1.0.0.vsix`)
2. **Antigravity 2.0 Interactive Companion Plugin** (`antigravity-plugin/`)
3. **Standalone External CSS Theme Pack** (`app-theme-css/pikachu-neon-standalone.css`)

---

## 1. ธีมสำหรับ Antigravity IDE / VS Code

ติดตั้งจากไฟล์ `.vsix` ได้ทันที:
```bash
antigravity-ide --install-extension pikachu-neon-theme-1.0.0.vsix
# หรือสำหรับ VS Code:
code --install-extension pikachu-neon-theme-1.0.0.vsix
```

### โทนสีที่มีให้เลือก (`Ctrl+K` แล้ว `Ctrl+T`)
- **Pikachu Neon Yellow** — พื้นหลัง Midnight Cyber `#0B0B14` ตัดกับสีเหลืองนีออน `#FFE600` และแก้มแดง `#FF3B6B`
- **Pikachu Neon Yellow (Soft Glow)** — โทนถนอมสายตาขึ้นเล็กน้อยสำหรับโค้ดยาวๆ

### ✨ เสริมแสงเรืองแสง + รูป Pikachu มุมขวาล่างของ Editor (Optional)
1. ติดตั้ง Extension **Custom CSS and JS Loader** (`s-h-a-d-o-w.vscode-custom-css` บน Open VSX หรือ `be5invis.vscode-custom-css` บน VS Marketplace)
2. เพิ่มการตั้งค่านี้ใน `settings.json`:
   ```json
   "vscode_custom_css.imports": [
     "file:///C:/Users/Murphy/Antigravity%20Pikachu/ide-theme/custom-css/pikachu-neon-glow.css"
   ]
   ```
3. กด `Ctrl+Shift+P` → รัน **Enable Custom CSS and JS** แล้วรีสตาร์ต IDE

---

## 2. ปลั๊กอิน Pikachu Neon Companion สำหรับ Antigravity 2.0

บิลด์และติดตั้งลง `~/.gemini/config/plugins/pikachu-neon/`:
```bash
cd antigravity-plugin
npm install
npm run build
```
- เปิดใช้งานได้จากเมนู **`Plugins > Pikachu Neon`** แถบด้านซ้าย หรือ **`Overview > Plugins`** ด้านขวา
- ฟีเจอร์: คลิกหัวพิคาชูเพื่อลูบหัว/ชาร์จพลังไฟฟ้า ⚡, ปรับโหมดแสง 3 ระดับ (**Volt Max / Soft Glow / Cyber Pulse**), และ **Pika Focus Timer** (Pomodoro)

---

## 3. External CSS Pack สำหรับ Antigravity 2.0 (ใช้กับ Mod ภายนอก)

ดูรายละเอียดใน [app-theme-css/README.md](app-theme-css/README.md)
- แนะนำใช้ไฟล์เดียวจบ: `app-theme-css/pikachu-neon-standalone.css` (ฝังภาพ Pikachu ตัวปกติไว้เป็น Base64 ข้างในเรียบร้อย)
- ปรับความแรงแสงและความชัดของพิคาชูได้ที่ตัวแปร `--pika-glow-strength` และ `--pika-art-opacity` ใน `:root`
