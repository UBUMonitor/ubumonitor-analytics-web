import { isChartKey, type ChartDefinition } from "@/charts/chart-registry"
import { gradesBoxplotChart } from "@/charts/grades/boxplot"
import { gradesRadarChart } from "@/charts/grades/radar"
import { m } from "@/paraglide/messages"
import type { GradesChartParams } from "@/types/charts"
import type { DisplayConfig } from "@/types/display"

type GradeChartDefinition = ChartDefinition & {
  name: string
  build: (params: GradesChartParams) => Promise<DisplayConfig>
}

export const GRADE_CHARTS = {
  radar: {
    name: m.radar(),
    build: gradesRadarChart,
  },
  boxplot: {
    name: m.boxplot(),
    build: gradesBoxplotChart,
  },
} satisfies Record<string, GradeChartDefinition>

export type GradeChartKey = keyof typeof GRADE_CHARTS

export function isGradeChartKey(value: string): value is GradeChartKey {
  return isChartKey(GRADE_CHARTS, value)
}
