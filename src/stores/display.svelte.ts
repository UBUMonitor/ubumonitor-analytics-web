import { EMPTY_CHART_CONFIG } from "@/services/display/config"
import { watchCurrentCourse } from "@/stores/course-watcher.svelte"
import type { DisplayConfig, DisplayOption, IntervalType } from "@/types/display"
import { StatsInterval } from "@/utils/datetime"
import { DateTime } from "luxon"
import { untrack } from "svelte"

const defaultFrom = () => DateTime.now().startOf("year")
const defaultTo = () => DateTime.now().plus({ day: 1 }).startOf("day")

const intervals = {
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

class DisplayStore {
  config = $state.raw<DisplayConfig>(EMPTY_CHART_CONFIG)
  display = $state.raw<DisplayOption[]>([])
  selectedDisplay = $state("")

  from = $state.raw(defaultFrom())
  to = $state.raw(defaultTo())

  intervalOptions = $state<StatsInterval[]>([])
  interval = $state<StatsInterval>("MONTHLY")

  scale = $state(60)

  showDate = $state(false)
  showScale = $state(false)

  constructor() {
    watchCurrentCourse((course) => {
      if (course == null) return
      this.from = course.startDate ?? defaultFrom()
      this.to = course.endDate ?? defaultTo()
    })
  }

  setInterval(type: IntervalType) {
    this.intervalOptions = intervals[type]

    untrack(() => (this.interval = this.intervalOptions.at(-1) ?? "MONTHLY"))
  }

  reset() {
    this.config = EMPTY_CHART_CONFIG
    this.display = []
    this.selectedDisplay = ""
    this.showDate = false
    this.showScale = false
    this.intervalOptions = []
  }
}

export const displayStore = new DisplayStore()
