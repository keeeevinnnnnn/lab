import type { PortalShot } from "../../../../shotTypes"
import Sidebar from "../../../Sidebar"
import Cell from "../Cell"
import DialogShot from "../DialogShot"
import FormShot from "../FormShot"
import LoginShot from "../LoginShot"
import Rows from "../Rows"
import ScreenShot from "../ScreenShot"
import Table from "../Table"
import { memo } from "react"

type ShotProps = {
  shot: PortalShot
}

/** 一張示意圖，照它是什麼畫 */
const Shot = memo(({ shot }: ShotProps) => {
  switch (shot.kind) {
    case "page":
      return <Table columns={shot.columns} />
    case "screen":
      return <ScreenShot shot={shot} />
    case "rows":
      return <Rows shot={shot} />
    case "dialog":
      return <DialogShot shot={shot} />
    case "form":
      return <FormShot shot={shot} />
    case "login":
      return <LoginShot shot={shot} />
    case "menu":
      return (
        <Sidebar
          items={shot.items.map((item) => ({
            ...item,
            name: <Cell cell={item.name} />,
          }))}
        />
      )
  }
})

Shot.displayName = "Shot"

export default Shot
