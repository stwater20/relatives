# [這個親戚怎麼叫](https://relatives.sectools.tw/)

從自己開始，一步一步點到那位親戚，看當面怎麼叫、跟別人怎麼提、台語怎麼唸。也能用叫法反查、做成小抄、考自己十題。

[稱謂總表](guide.html)

- `terms.js`：稱謂資料。每筆有關係鏈、面稱、背稱、台語漢字與台羅、可信程度、備註和來源。
- `kin.js`：關係鏈的檢查、反向稱謂、家譜圖座標、反查與出題。瀏覽器與 Node 共用，沒有相依套件。
- `avatars.js`：依輩分、性別和哪一邊的親戚畫出水果頭像。
- `app.js`：畫面、小抄與測驗。

可信程度分四級：A 為辭典有收，B 為辭典釋義可以推得，C 為辭典沒收、只有媒體整理，D 為照同類說法類推。C 和 D 會在畫面上註明。測驗只從 A 級出題。

說明頁的總表和 `terms.js` 必須一致，`tests/guide.test.cjs` 會逐列比對。改資料時兩邊要一起改。

台語詞目連到教育部《臺灣台語常用詞辭典》。華語稱謂以教育部《重編國語辭典修訂本》親朋稱呼表和教育百科為主。

小抄和名字只存在訪客的瀏覽器。分享連結只有關係鏈、年紀和性別選項。

## 測試

```sh
node --test tests/*.test.cjs
python3 -m http.server 8080 --bind 127.0.0.1
PW_CHANNEL=chrome node tests/journey.cjs
```

第三行需要先安裝 Playwright。GitHub Actions 驗證後發布靜態檔案。

程式碼以 [MIT License](LICENSE) 釋出。`assets/work-sans.woff2` 字型依 SIL Open Font License 使用，授權檔在 `assets/work-license.txt`，不在 MIT 範圍內。台語詞目的漢字、台羅拼音和釋義出自教育部《臺灣台語常用詞辭典》，依創用 CC 姓名標示－禁止改作 3.0 臺灣授權使用，也不在 MIT 範圍內。
