import type { ECOption } from "@/services/display/echarts"
import type { TableOption } from "@/services/display/table"

export type DisplayConfig =
  | {
      type: "chart"
      option: ECOption
      onTimelineChanged?: (index: number) => Promise<ECOption>
    }
  | { type: "table"; option: TableOption }

export interface DisplayOption {
  value: string
  name: string
}

export type IntervalType = "none" | "all" | "timeline"
