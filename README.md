# 點亮詩意 Gemini 技能（photopoet-skill）

把「[點亮詩意 PhotoPoet](https://cagoooo.github.io/PhotoPoet/)」照片寫詩網站的產出流程，改寫成 Gemini 技能（SKILL.md）。
使用者用**自己的 Gemini 帳號額度**寫詩、做早安長輩圖，不受原網站每人每天 3 首的限制。

🌐 網站：https://cagoooo.github.io/photopoet-skill/

## 內容

- `skill/SKILL.md`：技能本體（6 種詩風、換一首、做成圖卡）
- `skill/references/`：詩風細則、圖卡設計規則、圖卡提示詞範本
- 網站：下載技能 zip、安裝教學、沒有技能功能時的「複製貼上」替代方法
- 免費圖卡排版工具：和原網站同一套 7 種版型 × 2 種配色，全部在瀏覽器裡完成

## 安裝到 Gemini

1. 到網站下載 `photopoet-skill.zip`（不用解壓縮）
2. 電腦開 Gemini 網頁版 → Customize → Skills → Create → Upload → 選 zip
3. 對話框輸入 `/`（或 `@`）選 `photopoet-poem-card`，上傳照片

> 依 Google 官方說明，技能目前開放給 18 歲以上的個人 Google 帳號；學校帳號之後才開放。

## 開發

```bash
npm install
npm run dev     # 會先把 skill/ 打包成 public/photopoet-skill.zip
npm run build
```

---

Made with ❤️ by [阿凱老師](https://cagoooo.github.io/Akai/)・桃園市龍潭區石門國民小學
