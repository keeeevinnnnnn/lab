import { buildMysteryBoxGroup, getMysteryBoxIntroEnd } from "./animations"
import Scene from "./components/Scene"
import {
  MYSTERY_BOX_CONTROL_GROUPS,
  MYSTERY_BOX_DEFAULT_CONFIG,
  MYSTERY_BOX_DEFAULT_ENABLED,
  MYSTERY_BOX_LOOP_GROUPS,
  MYSTERY_BOX_STAGE_HEIGHT,
  MYSTERY_BOX_STAGE_WIDTH,
  MYSTERY_BOX_WINDOW_MS,
} from "./constants"
import { buildMysteryBoxTracks } from "./timeline"
import MotionPreview from "@/components/MotionPreview"

/** MysteryBox 動效預覽 */
const MysteryBox = () => (
  <MotionPreview
    title="MysteryBox 動效預覽"
    Scene={Scene}
    stageWidth={MYSTERY_BOX_STAGE_WIDTH}
    stageHeight={MYSTERY_BOX_STAGE_HEIGHT}
    defaultConfig={MYSTERY_BOX_DEFAULT_CONFIG}
    defaultEnabled={MYSTERY_BOX_DEFAULT_ENABLED}
    controlGroups={MYSTERY_BOX_CONTROL_GROUPS}
    loopGroups={MYSTERY_BOX_LOOP_GROUPS}
    windowMs={MYSTERY_BOX_WINDOW_MS}
    build={buildMysteryBoxGroup}
    buildTracks={buildMysteryBoxTracks}
    getIntroEnd={getMysteryBoxIntroEnd}
  />
)

export default MysteryBox
