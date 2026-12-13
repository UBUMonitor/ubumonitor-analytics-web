import { m } from "@/paraglide/messages"
import { recordsBarRaceChart } from "@/services/records/charts/bar-race"
import { recordsCumulativeChart } from "@/services/records/charts/cumulative"
import { recordsHeatmapChart } from "@/services/records/charts/heatmap"
import { recordsRelativeCumulativeChart } from "@/services/records/charts/relativeCumulative"
import { recordsTotalChart } from "@/services/records/charts/total"
import type { ChartParams } from "@/services/records/shared"
import { recordsTableChart } from "@/services/records/table"
import type { DisplayConfig, IntervalType } from "@/stores/display.svelte"

type ChartDefinition = {
  name: string
  showScale: boolean
  intervals: IntervalType
  build: (params: ChartParams) => Promise<DisplayConfig>
}

export const RECORD_CHARTS = {
  total: {
    name: m.total(),
    showScale: false,
    intervals: "none",
    build: recordsTotalChart,
  },
  heatmap: {
    name: m.heatmap(),
    showScale: true,
    intervals: "all",
    build: recordsHeatmapChart,
  },
  cumulative: {
    name: m.cumulative(),
    showScale: false,
    intervals: "all",
    build: recordsCumulativeChart,
  },
  relativeCumulative: {
    name: m.relative_cumulative(),
    showScale: false,
    intervals: "all",
    build: recordsRelativeCumulativeChart,
  },
  barRace: {
    name: m.bar_race(),
    showScale: false,
    intervals: "timeline",
    build: recordsBarRaceChart,
  },
  table: {
    name: m.table(),
    showScale: false,
    intervals: "none",
    build: recordsTableChart,
  },
} satisfies Record<string, ChartDefinition>

export type RecordChartKey = keyof typeof RECORD_CHARTS

export function isRecordChartKey(value: string): value is RecordChartKey {
  return Object.hasOwn(RECORD_CHARTS, value)
}
