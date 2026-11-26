# 線上點播來源

此目錄完整發佈至 <https://github.com/simonlin661107/tvbox> 的 `main`，並由既有 GitHub Pages 提供靜態檔案。

## App 預設來源

```text
https://simonlin661107.github.io/tvbox/basic.json
```

`basic.json` 以 `base.json` 的站點清單為基礎；所有封裝檔案引用皆使用 `./basic_refs/` 相對路徑。目前包含兩個 Spider JAR，`jar/` 路徑後的 MD5 應在更新 JAR 時一併更新。站點 API 本身仍使用各服務的遠端網址，不代表這些外部服務的可用性已獲保證。

更新 `base.json` 不會自動修改 `basic.json`，兩者為獨立設定。

## 同步方式

在主專案根目錄啟用版本控制中的 Git hook（新主機需執行一次）：

```sh
git config --local core.hooksPath .githooks
```

之後照常提交與推送主專案：

```sh
git add -A
git commit -m "更新點播來源"
git push
```

推送主專案 `main` 前，hook 會執行 `scripts/sync-site-online.sh`，將該次提交中 `site_online/` 的完整 Git tree 發佈至 `tvbox/main`。不發佈未提交或被 Git 忽略的本機檔案；不修改主專案的工作區或分支；兩邊皆使用一般 push，不強制覆寫歷史。

這是單向鏡像：直接在 `tvbox` 儲存庫修改的檔案，會在下次同步時被主專案已提交的 `site_online/` 內容取代。請以主專案此目錄為唯一維護來源。若目標遠端同時有更新導致 push 被拒絕，請重新執行同步。

也可在主專案根目錄手動重試同步：

```sh
bash scripts/sync-site-online.sh
```

兩次 push 不是原子操作：若來源儲存庫推送成功、主專案推送失敗，修正問題後再次 `git push` 即可。來源同步失敗時，hook 會中止主專案 push，避免默默漏同步。

Git hook 只在有啟用它的本機生效；GitHub 網頁修改或其他主機推送不會自動觸發。兩個儲存庫都必須具備 SSH 推送權限。GitHub Pages 部署與快取更新可能需要數分鐘。
