import { EMPTY_CHART_CONFIG } from "@/charts/common"
import type { ECOption } from "@/lib/echarts"
import type { TableOption } from "@/lib/table"
import { coursesStore } from "@/stores/courses.svelte"
import { watchCurrentCourse } from "@/stores/store-helpers.svelte"
import { StatsInterval } from "@/utils/datetime"
import { DateTime } from "luxon"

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

function defaultFrom() {
  return DateTime.now().startOf("year")
}

function defaultTo() {
  return DateTime.now().plus({ day: 1 }).startOf("day")
}

const INTERVALS = {
  none: [],
  all: [
    StatsInterval.HOURLY,
    StatsInterval.DAILY,
    StatsInterval.WEEKLY,
    StatsInterval.MONTHLY,
    StatsInterval.DAY_OF_WEEK,
  ],
  timeline: [StatsInterval.DAILY, StatsInterval.WEEKLY, StatsInterval.MONTHLY],
} as const satisfies Record<string, StatsInterval[]>

export type IntervalType = keyof typeof INTERVALS

class DisplayStore {
  config = $state.raw<DisplayConfig>(EMPTY_CHART_CONFIG)
  display = $state.raw<DisplayOption[]>([])
  selectedDisplay = $state("")

  from = $state.raw(defaultFrom())
  to = $state.raw(defaultTo())

  intervalType = $state<IntervalType>("all")
  interval = $state<StatsInterval>("MONTHLY")
  intervalOptions = $derived(INTERVALS[this.intervalType])

  scale = $state(60)

  showDate = $state(false)
  showScale = $state(false)

  constructor() {
    watchCurrentCourse(
      () => coursesStore.currentCourseId,
      () => coursesStore.currentCourse,
      (course) => {
        if (course == null) return
        this.from = course.startDate ?? defaultFrom()
        this.to = course.endDate ?? defaultTo()
      },
    )
  }

  setIntervalType(type: IntervalType) {
    if (type === this.intervalType) return

    this.intervalType = type

    const intervals: readonly StatsInterval[] = INTERVALS[type]

    if (!intervals.includes(this.interval)) {
      this.interval = intervals.at(-1) ?? "MONTHLY"
    }
  }

  get hasControls() {
    return this.showDate || this.intervalOptions.length > 0 || this.showScale
  }
}

export const displayStore = new DisplayStore()
