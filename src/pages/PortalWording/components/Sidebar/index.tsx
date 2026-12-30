import type { PortalMenuItem } from "../../shotTypes"
import Icon from "../Icon"
import styles from "./index.module.scss"
import clsx from "clsx"
import type { ReactNode } from "react"
import { memo } from "react"

type SidebarProps = {
  /** 選單的每一項，name 是畫好的字 */
  items: (Omit<PortalMenuItem, "name"> & { name: ReactNode })[]
  /** 選單下面、登出上面的東西 */
  footer?: ReactNode
  /** 點頭像打開的那一塊 */
  account?: ReactNode
}

/** 側邊欄：頭像 → 選單 → 登出 */
const Sidebar = memo(({ items, footer, account }: SidebarProps) => (
  <div className={styles.sidebar}>
    {/* 頭像 */}
    <div className="sidebar-user">
      <i className="sidebar-avatar">
        <Icon name="user" />
      </i>
      <span>
        agent001
        <small>
          Main Agent <Icon name="down" />
        </small>
      </span>
    </div>
    {account}

    {/* 選單 */}
    <div className="sidebar-menu">
      {items.map((item, i) => (
        <div
          key={i}
          className={clsx(
            "sidebar-item",
            item.isActive && "sidebar-item--active",
          )}
        >
          <Icon name={item.icon} className="sidebar-icon" />
          {item.name}
        </div>
      ))}
      {footer}
    </div>

    <div className="sidebar-logout">
      <Icon name="exit" className="sidebar-icon" />
      Log Out
    </div>
  </div>
))

export default Sidebar
