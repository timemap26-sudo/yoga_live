# 瑜珈 Live

用 iPad 鏡頭玩的瑜珈與八段錦遊戲：跟著示範擺動作，姿勢對了，蓮花就會一瓣一瓣打開。

**開始玩：<https://timemap26-sudo.github.io/yoga_live/>**（iPadOS 16.4 以上，用 Safari 開啟）

## 玩法

1. iPad 橫放在腰部高度，退後 2 到 3 公尺，讓頭到腳都進畫面。
2. 選課程和難度，按「開始」，允許使用鏡頭。
3. 雙手舉高就會開始，之後不用再碰螢幕，跟著語音做。
4. 綠色代表到位，橘色代表要調整，黃色虛線是手腳該去的位置。

瑜珈動作要停住；八段錦是往復動作，做到一個定點就換下一個，來回數次。
第七式「攢拳怒目」傳統上多是往前出拳，但正對鏡頭看不出手臂方向，所以改成往側邊出拳。

用 Safari 的「加入主畫面」可以全螢幕玩，載入過一次之後離線也能用。

## 隱私

鏡頭畫面只在裝置上辨識。頁面的 Content-Security-Policy 只允許連回自己的網站，
所以 MediaPipe 內建的用量回報也會被瀏覽器擋下（主控台會看到一則被擋的訊息，屬正常現象）。

## 程式

純靜態網頁，沒有建置步驟。

| 檔案 | 內容 |
| --- | --- |
| `js/poses.js` | 動作、課程、難度的資料，以及比對和提示邏輯 |
| `js/figure.js` | 示範人形、蓮花、首頁場景 |
| `js/engine.js` | 鏡頭與 MediaPipe 姿勢辨識（GPU 失敗會自動改用 CPU） |
| `js/app.js` | 遊戲流程與畫面 |
| `vendor/` | MediaPipe Tasks Vision 1.2.3 與 Pose Landmarker 模型（Apache-2.0） |

新增動作：在 `POSES` 加一筆 9 個肢段的角度，示範圖和評分都會自動產生。
往復動作改用 `frames` 列出每個定點，另外可以加 `look`（轉頭）和 `rise`（踮腳）。

本機執行（鏡頭需要 `localhost` 或 HTTPS）：

```bash
npx http-server -c-1
```

測試：

```bash
node --test tests/*.test.mjs
```

網址加上 `?cpu` 可以強制用 CPU 辨識，方便排查問題。
