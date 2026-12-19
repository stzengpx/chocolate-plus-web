# Chocolate Plus 踏板工作室 0.5

單檔 HTML，無外部套件、追蹤或上傳。把 index.html 放在 HTTPS 靜態網站根目錄（例如已啟用 Pages 的 GitHub repo），用 Bluefy 直接開該頁。下載檔案預覽只能用來查看介面，瀏覽器須允許 Web Bluetooth 才能連線。

開啟時顯示模擬資料。Connect pedal 後按 Read from pedal 才會載入實機資料。Revert 復原草稿，Export JSON 下載草稿，Original backup 下載編輯前的快照。尚無 .fcp 支援。

1. 在 Google 測試頁按 Disconnect，關閉 MIDI Suite。
2. 用「Bluefy · 全部裝置」選 FootCtrlPlus。若 AE40 權限不足，改用授權 AE40 短碼或完整 UUID。
3. 一般模式顯示型號後按讀取完整設定。先下載原始備份，再編輯草稿。若已讀取實機，匯入與實機識別字串相同的本工具 JSON 可以選擇載為待寫入草稿。請僅使用自己的可信備份。其他匯入僅能離線編輯。頁面重整會丟失未下載的資料。
4. 若有錯誤請保留連線紀錄、韌體版本及搜尋方式。未驗證實機前請對照 MIDI Suite 原有設定。

## 寫入功能（實驗版）

- Write changes 只寫入修改過的連續位元組。建議先改 PC display 測試，再重新讀取核對。
- Write all 會重新寫入完整 23,646 bytes，包含未修改的區段。請維持供電並讓瀏覽器留在前景。
- auto-send changes 會傳送當前及後續變更，停止編輯 900 ms 後執行。中斷後須重新開啟。
- 寫入前會比對待寫入區段與基準。每段最多 96 bytes，等待 0x22 回應後以 0x23 讀回驗證。若中斷、逾時或內容不符，可能已部分寫入。重新連接並讀取後再決定是否復原。Revert 只撤銷未送出的編輯。Original backup 保留最近一次完整讀取的快照，重讀前請先下載。
- 未確認實機 ACK、藍牙封包上限及重開機後是否保留。模擬資料無法直接寫入。

## 實作與限制

依據 https://dtnprt.github.io/chocolate/analysis/ 公開協定獨立實作。AE40 下以 AE41 傳查詢，AE42 訂閱回覆。僅讀寫 DEV 設定區。每次最多讀取 128 bytes。支援純資料及前置 8 bytes 請求副本，逐段比對類型、位址、長度及校驗值。若實機不同，會逾時或拒收。不支援刷機。支援 General、Custom control、Advanced custom mode 及表情踏板 CC 數值草稿。其餘模式可選擇，專屬參數保留。未以實機驗證。

## 開發測試

在本目錄用 Node 22 執行 node smoke.cjs（使用 test.py 的模擬裝置）。使用 Python 安裝 playwright 及 Chromium 後可執行 python test.py 測試 UI。兩者都不能代替 Bluefy 實機驗證。
