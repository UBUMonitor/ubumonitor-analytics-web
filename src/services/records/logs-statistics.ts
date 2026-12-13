import type {
  CourseLogsStatisticsRequestDto,
  CourseLogsStatisticsResponseRowDto,
  CourseLogsStatisticsRequestDtoFieldsItem,
  CourseLogsStatisticsFiltersDto,
} from "@/backend/model"
import { getCourseLogStatistics } from "@/backend/services/course-logs"
import type { ChartParams } from "@/charts/records"
import { getStrategy } from "@/services/records/record-strategies"
import type { StatsInterval } from "@/utils/datetime"

export type Row = CourseLogsStatisticsResponseRowDto
export type Field = CourseLogsStatisticsRequestDtoFieldsItem
export type Filters = CourseLogsStatisticsFiltersDto

export const EMPTY_CHART_MAX_Y = 10

export function hasNoSelection({ courseId, userItems, selectedItems }: ChartParams): boolean {
  return courseId == null || userItems.length === 0 || selectedItems.length === 0
}

export function buildFilters({ userItems, selectedInfo, selectedItems }: ChartParams): Filters {
  return {
    userIds: userItems.map(({ id }) => id),
    ...getStrategy(selectedInfo).toFilters(selectedItems),
  }
}

type QueryOptions = {
  fields: Field[]
  interval?: StatsInterval
}

export async function requestLogsStatistics(
  params: ChartParams,
  { fields, interval }: QueryOptions,
): Promise<Row[]> {
  if (hasNoSelection(params)) return []

  const { courseId, from, to } = params

  const request: CourseLogsStatisticsRequestDto = {
    fields,
    interval,
    timeRange: { from: from.toSeconds(), to: to.toSeconds() },
    filters: buildFilters(params),
  }

  const { rows } = await getCourseLogStatistics(courseId!, request)
  return rows
}
