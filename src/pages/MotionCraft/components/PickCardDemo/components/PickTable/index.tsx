import {
  PICK_BOOST_ROLL,
  PICK_COUNTS,
  PICK_FIGURES,
  PICK_FROST_COUNT,
  PICK_SIDES,
  PICK_SPARK_COUNT,
  type PickFaces,
  type PickFigures,
  type PickSide,
  type PickStep,
} from "../../constants"
import styles from "./index.module.scss"
import MotionButton from "@/components/MotionButton"
import clsx from "clsx"
import { range } from "lodash"
import { memo, type ReactNode } from "react"

type RollProps = {
  /** 會依序出現的字，一格一個 */
  rows: string[]
}

/** 會跑的數字：每一格是一個字，疊成一長條 */
const Roll = memo(({ rows }: RollProps) => (
  <span className="pickTable-roll">
    <span className="pickTable-strip">
      {rows.map((row, index) => (
        <span key={index} className="pickTable-row">
          {row}
        </span>
      ))}
    </span>
  </span>
))

type FigureProps = {
  /** 金額或加碼 */
  text?: string
  /** 米白色，不給就是金色 */
  isPlain?: boolean
}

/** 結算的數字：描邊在下 & 漸層字在上 */
const Figure = memo(({ text, isPlain }: FigureProps) => (
  <span className="pickTable-figure">
    <span className="pickTable-figureEdge">{text}</span>
    <span
      className={clsx(
        "pickTable-figureFill",
        isPlain && "pickTable-figureFill--plain",
      )}
    >
      {text}
    </span>
  </span>
))

type PickTableProps = {
  /** 走到哪一步 */
  step: PickStep
  /** 選了哪一張，還沒選就是 null */
  side: PickSide | null
  /** 這一輪的牌面 */
  faces: PickFaces
  /** 獎金與總額，不給就是示範的金額 */
  figures?: PickFigures
  /** 對照頁：全部照時間走，不掛一直在跑的動畫 */
  isTimed?: boolean
  /** 對照頁的小格：只留牌與結果 */
  isMini?: boolean
  /** 選一張，沒給就不能選 */
  onPick?: (side: PickSide) => void
  /** 按 CONFIRM，沒給就不能按 */
  onConfirm?: () => void
  /** 按右上角關閉，沒給就沒有那顆鈕 */
  onClose?: () => void
  /** 疊在結果的字上面、金額與 CONFIRM 下面的東西 */
  veil?: ReactNode
  /** 疊在窗裡最上面的東西 */
  children?: ReactNode
}

/** 選牌窗：獎金 & 加碼 → 兩張牌 → 射光 & 倒數 → 結果 → CONFIRM */
const PickTable = memo(
  ({
    step,
    side,
    faces,
    figures = PICK_FIGURES,
    isTimed,
    isMini,
    onPick,
    onConfirm,
    onClose,
    veil,
    children,
  }: PickTableProps) => (
    <div
      data-window="table"
      className={clsx(
        styles.pickTable,
        styles[`pickTable--${step}`],
        side && styles["pickTable--picked"],
        !isTimed && styles["pickTable--live"],
      )}
    >
      {/* 結果的底圖：贏 & 輸 */}
      <i className="pickTable-base pickTable-base--win" />
      <i className="pickTable-base pickTable-base--lose" />
      {/* 獎金 & 加碼幾成 */}
      {!isMini && (
        <span className="pickTable-value pickTable-value--bonus">
          <Roll rows={figures.bonusRoll} />
        </span>
      )}
      <span className="pickTable-value pickTable-value--boost">
        <Roll rows={PICK_BOOST_ROLL} />
      </span>
      {/* 牌以外的地方壓暗 */}
      <i className="pickTable-dark" />
      {/* 兩張牌：牌位 → 影子 → 底框 → 牌背 & 牌面 → 變暗 */}
      <div className="pickTable-cards">
        {PICK_SIDES.map((item) => (
          <span
            key={item}
            data-side={item}
            className={clsx(
              "pickTable-card",
              side && `pickTable-card--${side === item ? "mine" : "other"}`,
            )}
            onClick={onPick && (() => onPick(item))}
          >
            <i className="pickTable-slot" />
            <span className="pickTable-body">
              <i className="pickTable-shadow" />
              <i className="pickTable-frame pickTable-frame--idle" />
              <i className="pickTable-frame pickTable-frame--mine" />
              <i className="pickTable-frame pickTable-frame--other" />
              <span className="pickTable-lift">
                <span className="pickTable-flip">
                  <i className="pickTable-back" />
                  {side === item ? (
                    <>
                      <i
                        className="pickTable-face pickTable-face--win"
                        style={{ backgroundImage: `url(${faces.win})` }}
                      />
                      <i
                        className="pickTable-face pickTable-face--lose"
                        style={{ backgroundImage: `url(${faces.lose})` }}
                      />
                    </>
                  ) : (
                    <>
                      <i
                        className="pickTable-face"
                        style={{ backgroundImage: `url(${faces.other})` }}
                      />
                      <i
                        className="pickTable-face pickTable-face--bright"
                        style={{ backgroundImage: `url(${faces.other})` }}
                      />
                    </>
                  )}
                </span>
              </span>
              <i className="pickTable-shade" />
            </span>
          </span>
        ))}
      </div>
      {/* 射光 → 說明 → 倒數 → 請選一張 → 等太久補的一行字 */}
      {!isMini && (
        <>
          <i className="pickTable-light" />
          <i className="pickTable-ready" />
          {PICK_COUNTS.map((count) => (
            <span
              key={count}
              className={`pickTable-count pickTable-count--${count}`}
            >
              {count}
            </span>
          ))}
          <span className="pickTable-choose">Choose a card</span>
          <span className="pickTable-late">Opening your card...</span>
        </>
      )}
      {/* 總額底下的暗影 & 亮光 */}
      {!isMini && (
        <>
          <i className="pickTable-sumShade" />
          <i className="pickTable-sumShine" />
        </>
      )}
      {/* 結果的字：贏 & 輸 */}
      <i className="pickTable-text pickTable-text--win" />
      <i className="pickTable-text pickTable-text--lose" />
      {veil}
      {/* 贏的金額 & 星火 */}
      <span className="pickTable-amount pickTable-amount--win">
        <Roll rows={figures.amountRolls.win} />
        <span className="pickTable-glow">{figures.total}</span>
        {!isMini && (
          <span className="pickTable-sparks">
            <i className="pickTable-ring" />
            {range(PICK_SPARK_COUNT).map((index) => (
              <i
                key={index}
                className={`pickTable-spark pickTable-spark--${index}`}
              />
            ))}
          </span>
        )}
      </span>
      {/* 輸的金額 & 冰屑 */}
      <span className="pickTable-amount pickTable-amount--lose">
        <Roll rows={figures.amountRolls.lose} />
        <span className="pickTable-glow">{figures.bonus}</span>
        {!isMini &&
          range(PICK_FROST_COUNT).map((index) => (
            <i
              key={index}
              className={`pickTable-frost pickTable-frost--${index}`}
            />
          ))}
      </span>
      {/* CONFIRM */}
      <span className="pickTable-confirmWrap">
        {onConfirm ? (
          <MotionButton
            className="pickTable-confirm"
            disabled={!side}
            onClick={onConfirm}
          />
        ) : (
          <i className="pickTable-confirm" />
        )}
        {/* 按下去之後變暗 */}
        <i className="pickTable-confirmOff" />
        <i className="pickTable-dark pickTable-dark--confirm" />
      </span>
      {/* 結算金額：贏了是算式 & 總額，輸了是原本的獎金 */}
      {!isMini && (
        <>
          <span className="pickTable-sum">
            <span className="pickTable-sumBase">
              <Figure text={figures.bonus} isPlain />
            </span>
            <span className="pickTable-sumBoost">
              <Figure text={PICK_BOOST_ROLL.at(-1)} />
            </span>
          </span>
          <span className="pickTable-total">
            <Figure text={figures.total} />
          </span>
          <span className="pickTable-keep">
            <Figure text={figures.bonus} isPlain />
          </span>
        </>
      )}
      {children}
      {/* 右上角關閉 */}
      {onClose && (
        <span className="pickTable-closeWrap">
          <MotionButton className="pickTable-close" onClick={onClose} />
        </span>
      )}
    </div>
  ),
)

export default PickTable
