import useDemoVariant from "../../hooks/useDemoVariant"
import type { NoticeStackVariant } from "../../types"
import DemoCard from "../DemoCard"
import {
  getNoticeDepth,
  NOTICE_STACK_FLING,
  NOTICE_STACK_INITIAL,
  NOTICE_STACK_ITEMS,
  NOTICE_STACK_LOCK,
  NOTICE_STACK_OPTIONS,
  NOTICE_STACK_PASS,
} from "./constants"
import styles from "./index.module.scss"
import { useMemoizedFn } from "ahooks"
import clsx from "clsx"
import {
  type CSSProperties,
  memo,
  type PointerEvent,
  type TransitionEvent,
  useRef,
  useState,
} from "react"

type NoticeCardProps = {
  /** 通知的編號 */
  value: number
  /** 標題 */
  title: string
  /** 說明 */
  sub: string
  /** 排在第幾層 */
  depth: number
  /** 是不是攤開 */
  isOpen: boolean
  /** 正在往哪邊飛出去，沒有是 0 */
  leavingSide: number
  /** 點了一下 */
  onTap: () => void
  /** 被滑掉 */
  onSwipe: (value: number, side: number) => void
  /** 飛出去了 */
  onGone: (value: number) => void
}

/** 一則通知：外層管它在疊裡的位置，內層跟著手指左右走 */
const NoticeCard = memo(
  ({
    value,
    title,
    sub,
    depth,
    isOpen,
    leavingSide,
    onTap,
    onSwipe,
    onGone,
  }: NoticeCardProps) => {
    /** 拖曳中的資料，沒在拖是 null */
    const dragRef = useRef<{
      startX: number
      zoom: number
      dx: number
      prevDx: number
      prevTime: number
      speed: number
      isLocked: boolean
    } | null>(null)

    /** 收著的時候只有最前面那一則能滑 */
    const canSwipe = isOpen || depth === 0

    /** 按下 → 記下起點 */
    const handleDown = useMemoizedFn((e: PointerEvent<HTMLDivElement>) => {
      if (leavingSide) return
      const card = e.currentTarget
      card.setPointerCapture(e.pointerId)
      dragRef.current = {
        startX: e.clientX,
        zoom: card.getBoundingClientRect().width / card.offsetWidth || 1,
        dx: 0,
        prevDx: 0,
        prevTime: e.timeStamp,
        speed: 0,
        isLocked: false,
      }
    })

    /** 拖動 → 橫向拖夠遠才跟著走 */
    const handleMove = useMemoizedFn((e: PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current
      if (!drag || !canSwipe) return
      const dx = (e.clientX - drag.startX) / drag.zoom
      if (!drag.isLocked && Math.abs(dx) < NOTICE_STACK_LOCK) return
      const card = e.currentTarget
      drag.isLocked = true
      drag.speed = (dx - drag.prevDx) / Math.max(e.timeStamp - drag.prevTime, 1)
      drag.prevDx = dx
      drag.prevTime = e.timeStamp
      drag.dx = dx
      card.style.transition = "none"
      card.style.transform = `translateX(${dx}px)`
    })

    /** 放手 → 沒拖過就是點一下；拖得夠遠或甩得夠快就滑掉，不然回原位 */
    const handleUp = useMemoizedFn((e: PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current
      if (!drag) return
      dragRef.current = null
      const card = e.currentTarget
      card.style.transition = ""
      card.style.transform = ""
      if (!drag.isLocked) return onTap()
      const side = Math.sign(drag.dx)
      const isFlung =
        Math.abs(drag.speed) > NOTICE_STACK_FLING &&
        Math.sign(drag.speed) === side
      if (Math.abs(drag.dx) >= NOTICE_STACK_PASS || isFlung) {
        onSwipe(value, side)
      }
    })

    /** 手勢被系統拿走 → 回原位 */
    const handleCancel = useMemoizedFn((e: PointerEvent<HTMLDivElement>) => {
      dragRef.current = null
      e.currentTarget.style.transition = ""
      e.currentTarget.style.transform = ""
    })

    /** 飛出去的那段播完 → 通知外面把它拿掉 */
    const handleEnd = useMemoizedFn((e: TransitionEvent<HTMLDivElement>) => {
      if (leavingSide && e.propertyName === "transform") onGone(value)
    })

    return (
      <li
        className={clsx(
          "noticeStackDemo-item",
          !isOpen && depth > 2 && "noticeStackDemo-item--hidden",
        )}
        style={{ "--depth": depth, zIndex: 10 - depth } as CSSProperties}
      >
        <div
          className={clsx(
            "noticeStackDemo-card",
            leavingSide > 0 && "noticeStackDemo-card--right",
            leavingSide < 0 && "noticeStackDemo-card--left",
          )}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleCancel}
          onTransitionEnd={handleEnd}
        >
          <span className="noticeStackDemo-title">{title}</span>
          <span className="noticeStackDemo-sub">{sub}</span>
        </div>
      </li>
    )
  },
)

type NoticeListProps = {
  /** 當前版本 */
  variant: NoticeStackVariant
}

/** 通知疊：點一下攤開或收起，左右滑掉一則 */
const NoticeList = memo(({ variant }: NoticeListProps) => {
  /** 通知疊的狀態 */
  const [stack, setStack] = useState(NOTICE_STACK_INITIAL)

  /** 點一下 → 攤開或收起 */
  const handleTap = useMemoizedFn(() =>
    setStack((prev) => ({ ...prev, isOpen: !prev.isOpen })),
  )

  /** 滑掉一則，上一則還在飛就不理 */
  const handleSwipe = useMemoizedFn((value: number, side: number) =>
    setStack((prev) =>
      prev.leaving ? prev : { ...prev, leaving: { value, side } },
    ),
  )

  /** 飛出去了 → 從清單拿掉，只剩一則就收起來 */
  const handleGone = useMemoizedFn((value: number) =>
    setStack((prev) => {
      const order = prev.order.filter((item) => item !== value)
      return { order, leaving: null, isOpen: prev.isOpen && order.length > 1 }
    }),
  )

  return (
    <ul
      className={clsx(
        "noticeStackDemo-list",
        stack.isOpen && "noticeStackDemo-list--open",
      )}
    >
      {NOTICE_STACK_ITEMS.filter((item) =>
        stack.order.includes(item.value),
      ).map((item) => (
        <NoticeCard
          key={item.value}
          value={item.value}
          title={item.title}
          sub={item.sub}
          depth={getNoticeDepth(stack, item.value, variant === "early")}
          isOpen={stack.isOpen}
          leavingSide={
            stack.leaving?.value === item.value ? stack.leaving.side : 0
          }
          onTap={handleTap}
          onSwipe={handleSwipe}
          onGone={handleGone}
        />
      ))}
      {stack.order.length === 0 && (
        <li className="noticeStackDemo-empty">All caught up</li>
      )}
    </ul>
  )
})

/** 通知疊成一疊：邊飛邊補位與飛完才補位兩版 */
const NoticeStackDemo = memo(() => {
  /** 當前版本 */
  const { variant, changeVariant } = useDemoVariant(
    NOTICE_STACK_OPTIONS,
    "early",
  )
  /** 重播了幾次 */
  const [replayKey, setReplayKey] = useState(0)

  /** 當前版本的說明 */
  const note =
    NOTICE_STACK_OPTIONS.find((option) => option.value === variant)?.note ?? ""

  /** 四則通知全部回來 */
  const handleReplay = useMemoizedFn(() => setReplayKey((prev) => prev + 1))

  return (
    <DemoCard
      className={styles.noticeStackDemo}
      title="通知疊成一疊"
      variant={variant}
      variantOptions={NOTICE_STACK_OPTIONS}
      onVariantChange={changeVariant}
      desc="好幾則通知同時到，疊成一疊只露出後面兩則的邊；點一下攤開看全部，左右滑掉一則。被滑掉的那一則還在往外飛，後面幾則就往前補，不用等它飛完。"
      note={note}
      onReplay={handleReplay}
    >
      <DemoCard.Col>
        <div className="noticeStackDemo-stage">
          <NoticeList key={replayKey} variant={variant} />
        </div>
      </DemoCard.Col>
    </DemoCard>
  )
})

export default NoticeStackDemo
