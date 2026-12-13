import type { GradeItemDto } from "@/backend/model"
import type { Selection } from "@/types/records"
import type { User } from "@/types/users"
import type { StatsInterval } from "@/utils/datetime"
import type { DateTime } from "luxon"

export type ChartParams = Selection & {
  courseId?: number
  from: DateTime<true>
  to: DateTime<true>
  userItems: User[]
  interval: StatsInterval
  scale: number
}

export type GradesChartParams = {
  courseId?: number
  gradeItems: GradeItemDto[]
  userItems: User[]
}
