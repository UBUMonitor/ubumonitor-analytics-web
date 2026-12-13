import { isChartKey, type ChartDefinition } from "@/charts/chart-registry"
import { recordsBarRaceChart } from "@/charts/records/bar-race"
import { recordsCumulativeChart } from "@/charts/records/cumulative"
import { recordsHeatmapChart } from "@/charts/records/heatmap"
import { recordsRelativeCumulativeChart } from "@/charts/records/relative-cumulative"
import { recordsTableChart } from "@/charts/records/table"
import { recordsTotalChart } from "@/charts/records/total"
import { m } from "@/paraglide/messages"
import type { ChartParams } from "@/types/charts"
import type { DisplayConfig, IntervalType } from "@/types/display"

type RecordChartDefinition = ChartDefinition & {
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
} satisfies Record<string, RecordChartDefinition>

export type RecordChartKey = keyof typeof RECORD_CHARTS

export function isRecordChartKey(value: string): value is RecordChartKey {
  return isChartKey(RECORD_CHARTS, value)
}
