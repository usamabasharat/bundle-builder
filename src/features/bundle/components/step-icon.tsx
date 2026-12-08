import { CctvIcon, PackagePlusIcon, RadarIcon, ShieldIcon, type LucideProps } from "lucide-react"
import type { StepIcon as StepIconName } from "../types"

const icons = {
  camera: CctvIcon,
  shield: ShieldIcon,
  sensor: RadarIcon,
  extras: PackagePlusIcon,
} satisfies Record<StepIconName, unknown>

export function StepIcon({ name, ...props }: { name: StepIconName } & LucideProps) {
  const Icon = icons[name]
  return <Icon aria-hidden strokeWidth={1.75} {...props} />
}
