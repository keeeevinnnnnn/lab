import type { BiometricLoginPickKey } from "./types"
import type { SpecSection } from "@/components/SpecPage/types"

/** 規格內容前半：背景、設置頁、指紋ID／面容ID 的開啟與關閉、登錄設置 */
export const BIOMETRIC_LOGIN_SETUP: SpecSection<BiometricLoginPickKey>[] = [
  {
    no: "1",
    title: "背景與總覽",
    change: "先看這一章",
    summary:
      "指紋與面容的規則幾乎一樣，這份規格合在一起寫，寫「指紋」的地方面容版就是把字換成面容；右邊畫面上方的按鈕可以換看另一種。\n原文前後對不上的地方都照原文寫，另外整理在第 11 章，從[[11.1]]開始。",
    items: [
      {
        no: "1.1",
        title: "需求背景",
        blocks: [
          {
            type: "text",
            text: "對於小額的轉帳和提現和支付操作可以支持小額的面容或者指紋支付，增加支付的便捷和安全性。",
          },
          {
            type: "notes",
            items: [
              "關聯設備的面容或指紋，用戶可選擇開通或者不開通，可以引導用戶開通，並後台可以配置開啟和關閉功能。",
              "交易場景適用業務：A、B、C和D。",
            ],
          },
        ],
      },
      {
        no: "1.2",
        title: "要過四層才用得到快捷登錄",
        blocks: [
          {
            type: "table",
            head: ["哪一層", "在哪裡", "作用"],
            // prettier-ignore
            rows: [
              { cells: ["後台 · 快捷登錄設置", "管理後台", "開啟後，前端app展示對應的操作入口，否則隱藏。[[9.1]]"], scene: "admin" },
              { cells: ["指紋ID／面容ID", "我的-設置-認證與綁定", "開通入口，該功能僅對當前設備有效。[[3.1]]"], scene: "setBind" },
              { cells: ["指紋登錄／面容登錄", "我的-設置-安全中心-登錄設置", "開啟後，登錄界面優先展示快捷登錄方式。[[5.1]]"], scene: "lsOn" },
              { cells: ["優先登錄方式", "同上", "設置完成後，前端業務在登錄驗證時拉取對應的驗證界面。[[5.3]]"], scene: "prBoth" },
            ],
          },
        ],
      },
      {
        no: "1.3",
        title: "手機系統的設置與授權，對應 App 裡的指紋／面容ID",
        blocks: [
          {
            type: "table",
            head: ["系統設置", "系統授權", "指紋／面容ID"],
            // prettier-ignore
            rows: [
              { cells: ["未設置", "未授權", "需先系統設置，且系統授權"] },
              { cells: ["已設置", "未授權", "需系統授權"] },
              { cells: ["已設置", "已授權", "【開啟】安全項驗證—>指紋/面容驗證—>身份驗證（交易密碼）"] },
              { cells: ["關閉", "授權關閉（系統設置關閉時，已授權也會關閉）", "關閉（系統關閉和授權關閉時，App自動關閉）"] },
              { cells: ["開啟", "授權關閉", "關閉（授權關閉時，App自動關閉）"] },
              { cells: ["開啟", "授權開啟", "【重新開啟】安全項驗證—>指紋/面容驗證—>身份驗證（交易密碼）"] },
            ],
          },
          {
            type: "text",
            text: "撥撥看：上表只寫了六種組合，其餘的原文沒寫。",
          },
          {
            type: "switches",
            // prettier-ignore
            items: [
              { label: "系統設置", options: ["未設置", "已設置", "關閉", "開啟"] },
              { label: "系統授權", options: ["未授權", "已授權", "授權關閉", "授權開啟"] },
            ],
            // prettier-ignore
            cases: [
              { when: [0, 0], text: "需先系統設置，且系統授權" },
              { when: [1, 0], text: "需系統授權" },
              { when: [1, 1], text: "【開啟】安全項驗證—>指紋/面容驗證—>身份驗證（交易密碼）" },
              { when: [2, 2], text: "關閉（系統關閉和授權關閉時，App自動關閉）" },
              { when: [3, 2], text: "關閉（授權關閉時，App自動關閉）" },
              { when: [3, 3], text: "【重新開啟】安全項驗證—>指紋/面容驗證—>身份驗證（交易密碼）" },
            ],
          },
        ],
      },
      {
        no: "1.4",
        title: "只對當前設備有效",
        blocks: [
          {
            type: "notes",
            items: [
              "快捷登錄和快捷支付功能開通後僅對當前設備有效，若在A設備開啟快捷服務後，用了B設備登錄，則B設備需重新開啟，若此時換回A設備登錄，A設備未調整系統設置前提時，則A設備的快捷服務功能可以正常使用；",
              "設備本地存儲：指紋和面容信息通常是存儲在設備的安全模塊中，而不是在雲端或者與帳戶關聯的。因此，只要這些信息在舊設備上仍然有效且未被刪除，您仍然可以使用它們進行登錄。",
              "重新設置設備後的場景：如果您在新設備上重新設置了指紋和面容信息，這不會影響舊設備上已經存在的生物識別信息。舊設備上的生物識別信息將繼續可用，直到您在舊設備上刪除或者禁用這些生物識別登錄選項。",
            ],
          },
        ],
      },
      {
        no: "1.5",
        title: "從頭走一遍",
        isDigest: true,
        blocks: [
          {
            type: "text",
            text: "原文沒有這一節：把各章的畫面照順序串成幾條路，每一張的規則都在標的那個小節。走到原文沒寫的地方就停。",
          },
          {
            type: "journey",
            // prettier-ignore
            items: [
              {
                label: "看到引導就去開",
                stops: [
                  { label: "登錄成功進首頁，跳出引導", scene: "guide", from: "6.1" },
                  { label: "登錄設置", scene: "lsOff", via: "去設置", from: "5.1" },
                  { label: "指紋ID／面容ID 還沒開，開啟失敗", scene: "lsNeedId", from: "5.1" },
                ],
                end: { isDone: false, text: "這個提示有沒有按鈕、按了去哪，原文沒寫；要怎麼從這裡到認證與綁定也沒寫。[[11.3]][[11.4]]" },
              },
              {
                label: "開啟指紋ID／面容ID",
                stops: [
                  { label: "認證與綁定", scene: "setBind", from: "2.1" },
                  { label: "確認要不要開啟", scene: "onAsk", from: "3.1" },
                  { label: "安全驗證", scene: "onVerify", via: "立即開啟", from: "3.3" },
                  { label: "指紋／面容驗證", scene: "onScan", from: "3.4" },
                  { label: "驗證成功", scene: "onScanOk", from: "3.1" },
                  { label: "輸入支付密碼", scene: "onPayPwd", via: "確定", from: "3.1" },
                  { label: "開啟成功", scene: "onDone", from: "3.1" },
                  { label: "回到認證與綁定，已開啟", scene: "onDoneAfter", via: "確定", from: "3.1" },
                ],
                end: { isDone: true, text: "指紋ID／面容ID 是開啟狀態。指紋登錄／面容登錄會不會跟著開、還是要再到登錄設置[[5.1]]手動開，原文前後對不上。[[11.3]]" },
              },
              {
                label: "開啟快捷登錄",
                stops: [
                  { label: "登錄設置", scene: "lsOff", from: "5.1" },
                  { label: "做一次指紋ID／面容ID 驗證", scene: "lsVerify", from: "5.1" },
                  { label: "開啟成功", scene: "lsOnDone", from: "5.1" },
                  { label: "登錄設置，已開啟", scene: "lsOn", via: "確定", from: "5.1" },
                ],
                end: { isDone: true, text: "指紋登錄／面容登錄是開啟狀態。下次打開先出快捷登錄頁還是密碼登錄頁，原文前後對不上。[[11.3]]" },
              },
              {
                label: "登錄成功",
                stops: [
                  { label: "登錄頁", scene: "lgBio", from: "7.2" },
                  { label: "開始識別", scene: "lgPrompt", from: "7.2" },
                  { label: "識別中", scene: "lgRetry", from: "7.2" },
                  { label: "識別成功", scene: "lgOk", from: "7.2" },
                ],
                end: { isDone: true, text: "提示3s後，頁面跳轉至XX首頁。" },
              },
              {
                label: "登錄一直失敗",
                stops: [
                  { label: "登錄頁", scene: "lgBio", from: "7.2" },
                  { label: "開始識別", scene: "lgPrompt", from: "7.2" },
                  { label: "超過 5 秒未識別成功", scene: "lgFail", from: "7.2" },
                  { label: "失敗超過後台次數", scene: "lgTooMany", from: "7.2" },
                  { label: "密碼登錄頁", scene: "lgPwd", via: "密碼登錄", from: "7.3" },
                ],
                end: { isDone: false, text: "超過之後什麼時候可以再用快捷登錄，原文沒寫。[[11.4]]" },
              },
              {
                label: "指紋或面容資料變了",
                stops: [
                  { label: "打開 App，跳出風險提示", scene: "chgLogin", from: "8.1" },
                  { label: "自動切換至密碼登錄", scene: "chgLoginAfter", via: "確定", from: "8.1" },
                ],
                end: { isDone: true, text: "指紋ID／面容ID 與快捷登錄都已更新為關閉，要用得重新開啟。[[3.1]]" },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    no: "2",
    group: "前端",
    title: "設置頁的層級",
    change: "新增兩個板塊",
    summary: "我的-設置底下多兩個板塊，原有的項目搬進去，邏輯未改。",
    items: [
      {
        no: "2.1",
        title: "認證與綁定、安全中心",
        blocks: [
          {
            type: "table",
            head: ["頁面", "內容"],
            // prettier-ignore
            rows: [
              { cells: ["我的-設置", "新增“認證與綁定”和“安全中心”兩個板塊；"], scene: "setHome" },
              { cells: ["認證與綁定", "“實名認證、手機、郵箱、谷歌驗證”屬於“認證與綁定”板塊內容，同時新增“指紋ID”和“面容ID”開通入口，該功能僅對當前設備有效；"], scene: "setBind" },
              { cells: ["安全中心", "“登錄密碼、更改交易密碼（交易密碼）、免密支付和手勢解鎖”屬於“安全中心”板塊內容，同時新增“登錄設置”和“支付設置”2個設置板塊；\n層級調整，邏輯未改；"], scene: "setSecurity" },
            ],
          },
        ],
      },
    ],
  },
  {
    no: "3",
    group: "前端",
    title: "開啟指紋ID／面容ID",
    change: "認證與綁定",
    summary:
      "在認證與綁定打開開關。順利的話走六步[[3.1]]，中途會停下來的情況在[[3.2]]。",
    items: [
      {
        no: "3.1",
        title: "順利開啟的六步",
        blocks: [
          {
            type: "steps",
            // prettier-ignore
            items: [
              { label: "確認", scene: "onAsk", lines: ["打開開關，彈窗：當您授權開啟指紋ID後，XX將同步為您開通指紋登錄和支付功能。", "暫不開啟：回認證與綁定。", "立即開啟：依序判斷設備是否支持指紋ID、設備本地指紋是否已設置、是否綁定全部安全項，有一項不過就停下來。[[3.2]]"], branches: [{ label: "設備不支持", scene: "onUnsupported" }, { label: "設備本地未設置", scene: "onNotEnrolled" }, { label: "安全項未綁定", scene: "onNotBound" }] },
              { label: "安全驗證", scene: "onVerify", lines: ["手機驗證、郵箱驗證和谷歌驗證至少二種，其中手機驗證必填。[[3.3]]", "驗證通過後進入指紋驗證過程；"] },
              { label: "指紋／面容驗證", scene: "onScan", lines: ["指紋與面容在這一步的畫面與逾時規則不一樣。[[3.4]]"], branches: [{ label: "驗證失敗", scene: "onScanFail" }] },
              { label: "驗證成功", scene: "onScanOk", lines: ["彈窗：指紋驗證成功，請完成身份驗證！", "驗證完面容後，需進行身份驗證，點擊“確定”即進入交易密碼驗證；", "面容驗證成功後，需校驗是否設置了交易密碼。[[3.2]]"], branches: [{ label: "沒有設置交易密碼", scene: "onNoPayPwd" }] },
              { label: "身份驗證", scene: "onPayPwd", lines: ["請輸入支付密碼，完成身份驗證。"], branches: [{ label: "支付密碼錯超過 5 次", scene: "onLocked" }] },
              { label: "開啟成功", scene: "onDone", lines: ["校驗通過，彈窗：身份驗證通過，指紋ID開啟成功！您可前往設置-安全中心開啟指紋登錄和指紋支付功能", "按確定：跳轉至認證與綁定界面，同時指紋ID狀態為開啟狀態。"] },
            ],
          },
          {
            type: "table",
            head: ["按確定之後", "畫面"],
            // prettier-ignore
            rows: [
              { cells: ["回到認證與綁定", "指紋ID／面容ID 是開啟狀態。"], scene: "onDoneAfter" },
            ],
          },
        ],
      },
      {
        no: "3.2",
        title: "會停下來的情況",
        blocks: [
          {
            type: "table",
            head: ["情況", "提示", "之後"],
            // prettier-ignore
            rows: [
              { cells: ["設備不支持指紋ID／面容ID", "抱歉，由於您的設備不支持指紋識別功能，無法開啟指紋ID。", "流程圖：硬設不支持 → 結束，沒有開啟。"], scene: "onUnsupported" },
              { cells: ["設備本地指紋／面容未設置", "請檢查您的設備系統已設置好指紋或是否支持指紋解鎖功能", "按確定回認證與綁定；完成設置後重新來。"], scene: "onNotEnrolled" },
              { cells: ["安全項未綁定或部分綁定", "開啟指紋ID需要進行安全驗證，請先完成手機、郵箱和谷歌綁定！", "按確定之後去哪，規格沒寫。[[11.4]]"], scene: "onNotBound" },
              { cells: ["指紋／面容驗證失敗", "指紋驗證失敗，請返回重試！", "流程圖：驗證失敗 → 開啟失敗。"], scene: "onScanFail" },
              { cells: ["沒有設置交易密碼", "請先設置交易密碼以完成面容ID的身份驗證！", "設置完成後，返回按流程操作。"], scene: "onNoPayPwd" },
              { cells: ["支付密碼校驗錯誤，且超過5次", "您的支付密碼錯誤已超過5次，請明日再試或修改後再試！", "跳轉至認證與綁定界面,指紋ID狀態未開啟，重試時重新走以邏輯"], scene: "onLocked" },
            ],
          },
        ],
      },
      {
        no: "3.3",
        title: "安全驗證的規則",
        blocks: [
          {
            type: "notes",
            items: [
              "手機驗證、郵箱驗證和谷歌驗證至少二種，其中手機驗證必填；錯誤提示：請至少驗證2種安全項，手機驗證必填！",
              "安全項接收電話和郵箱從用戶綁定信息獲取，脫敏展示，脫敏規則同現有邏輯；",
              "校驗：至少2種輸入2種安全校驗，其中手機必填；安全項內容校驗；錯誤提示：驗證碼錯誤，請重新輸入！",
              "驗證通過後進入指紋驗證過程；",
            ],
          },
          {
            type: "text",
            text: "畫面上手機那一塊有兩個分頁：短信驗證、語音播報。語音播報只畫了分頁，沒有規則。[[11.4]]",
          },
          {
            type: "text",
            text: "頁面上給用戶看的說明：\n· 以上安全項請至少驗證2項；其中手機驗證必填；\n· 驗證時，請確認已經綁定相關安全項；",
          },
        ],
      },
      {
        no: "3.4",
        title: "指紋與面容在識別這一步不一樣的地方",
        blocks: [
          {
            type: "table",
            head: ["", "指紋", "面容"],
            // prettier-ignore
            rows: [
              { cells: ["識別中", "指紋驗證頁；識別中的小視窗有「取消」。", "「請保持面部在屏幕中央！」；檢測到人臉，識別中。"], scene: "onScanBusy" },
              { cells: ["超過 5 秒", "超過5s未識別成功，則彈窗提示：指紋識別失敗，請重試（如右圖）；點擊“取消”關閉當前彈窗。", "超過5s沒檢測到人臉：「再次嘗試面容ID」「取消」，可以重試。"], scene: "onScanRetry" },
              { cells: ["失敗的彈窗", "指紋驗證失敗，請返回重試！", "面容驗證失敗，請返回重試！"], scene: "onScanFail" },
            ],
          },
        ],
      },
    ],
  },
  {
    no: "4",
    group: "前端",
    title: "關閉指紋ID／面容ID",
    change: "認證與綁定",
    summary: "關掉開關要先確認，再輸入支付密碼。",
    items: [
      {
        no: "4.1",
        title: "關閉的三步",
        blocks: [
          {
            type: "steps",
            // prettier-ignore
            items: [
              { label: "確認", scene: "offAsk", lines: ["關掉開關，彈窗：關閉指紋ID，您將不能使用指紋快捷登錄和支付功能，確定要關閉嗎？", "暫不關閉：關閉彈窗；", "確定關閉時，當前指紋狀態為關閉，且指紋登錄和支付功能也同步更新為關閉狀態！"] },
              { label: "身份驗證", scene: "offPayPwd", lines: ["請輸入支付密碼，完成身份驗證。"] },
              { label: "關閉成功", scene: "offDone", lines: ["校驗通過，彈窗：身份驗證通過，面容ID關閉成功！", "按確定：跳轉至支付設置界面，面容ID狀態為關閉狀態，同時各業務支付確定恢復為支付密碼方式，登錄切換至常規登錄方式。"] },
            ],
          },
          {
            type: "table",
            head: ["情況", "提示", "之後"],
            // prettier-ignore
            rows: [
              { cells: ["支付密碼校驗錯誤，且超過5次", "您的支付密碼錯誤已超過5次，請明日再試或修改後再試！", "跳轉至支付設置界面,指紋ID開啟狀態不變，重試時重複以上邏輯"], scene: "offLocked" },
            ],
          },
        ],
      },
    ],
  },
  {
    no: "5",
    group: "前端",
    title: "登錄設置",
    change: "安全中心",
    summary:
      "我的-設置-安全中心-登錄設置：開關指紋登錄與面容登錄，設置優先登錄方式。",
    items: [
      {
        no: "5.1",
        title: "開啟快捷登錄",
        blocks: [
          {
            type: "text",
            text: "開啟快捷登錄，開啟後，登錄界面優先展示快捷登錄方式。",
          },
          {
            type: "table",
            head: ["情況", "結果"],
            // prettier-ignore
            rows: [
              { cells: ["兩種都還沒開", "快捷登錄：開啟後優先採用快捷登錄。\n登錄設置：開啟快捷登錄後，可以設置登錄優先級。"], scene: "lsOff" },
              { cells: ["指紋ID／面容ID 未開啟", "指紋登錄開啟失敗，提示：請先去設置-認證與綁定開啟指紋ID"], scene: "lsNeedId" },
              { cells: ["指紋ID／面容ID 已開啟", "做一次指紋ID驗證／面容ID驗證；未通過 → 回到驗證。"], scene: "lsVerify" },
              { cells: ["驗證通過", "彈窗：開啟面容登錄成功，您現在可以使用面容登錄XX了\n按確定：開啟後，前端支持面容快捷登錄方式"], scene: "lsOnDone" },
              { cells: ["開啟之後", "開關是開啟狀態。"], scene: "lsOn" },
            ],
          },
        ],
      },
      {
        no: "5.2",
        title: "關閉快捷登錄",
        blocks: [
          {
            type: "steps",
            // prettier-ignore
            items: [
              { label: "確認", scene: "lsOffAsk", lines: ["關掉開關，彈窗：關閉指紋ID登錄，您將不能使用指紋快捷登錄功能，確定要關閉嗎？", "按鈕：暫不關閉、確定。"] },
              { label: "身份驗證", scene: "lsOffPayPwd", lines: ["請輸入支付密碼，完成身份驗證。"] },
              { label: "關閉成功", scene: "lsOffDone", lines: ["校驗通過，彈窗：身份驗證通過，面容ID關閉成功！", "點擊“確定”跳轉至支付設置界面，指紋登錄或面容登錄狀態為關閉狀態，同時登錄切換至常規登錄方式"] },
            ],
          },
          {
            type: "table",
            head: ["情況", "提示", "之後"],
            // prettier-ignore
            rows: [
              { cells: ["支付密碼校驗錯誤，且超過5次", "您的支付密碼錯誤已超過5次，請明日再試或修改後再試！", "點擊“確定”跳轉至登錄設置界面,指紋登錄或面容登錄開啟狀態不變"], scene: "lsOffLocked" },
            ],
          },
        ],
      },
      {
        no: "5.3",
        title: "設置登錄優先級",
        blocks: [
          {
            type: "notes",
            items: [
              "默認登錄方式為交易密碼；",
              "快捷登錄按開啟時間倒序排序；",
              "優先級設置只能單選；設置完成後，前端業務在登錄驗證時拉取對應的驗證界面；",
              "快捷登錄方式都關閉時，登錄優先級自動切換至交易密碼；",
            ],
          },
          {
            type: "table",
            head: ["畫面", "規則"],
            // prettier-ignore
            rows: [
              { cells: ["優先登錄方式那一列", "右邊顯示目前選的登錄方式。"], scene: "prBoth" },
              { cells: ["展開「設置登錄優先級」", "第一次展開，選中默認登錄方式；\n排序：面容登錄、指紋登錄和密碼登錄；\n展示：開啟則展示，關閉則不展示；"], scene: "prSheet" },
            ],
          },
        ],
      },
    ],
  },
]
