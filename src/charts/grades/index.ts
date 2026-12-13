import type { GradeItemDto } from "@/backend/model"
import { gradesBoxplotChart } from "@/charts/grades/boxplot"
import { gradesRadarChart } from "@/charts/grades/radar"
import { m } from "@/paraglide/messages"
import type { DisplayConfig } from "@/stores/display.svelte"
import type { User } from "@/stores/users.svelte"

export type GradesChartParams = {
  courseId?: number
  gradeItems: GradeItemDto[]
  userItems: User[]
}

type GradeChartDefinition = {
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
  return Object.hasOwn(GRADE_CHARTS, value)
}
