import { watchCurrentCourse } from "./course-watcher.svelte"
import type { ECOption } from "@/services/display/echarts"
import type { TableOption } from "@/services/display/table"
import type { StatsInterval } from "@/utils/datetime"
import { DateTime } from "luxon"

export type DisplayConfig =
  { type: "chart"; option: ECOption } | { type: "table"; option: TableOption }

export interface DisplayOption {
  value: string
  name: string
}

const defaultFrom = () => DateTime.now().startOf("year")
const defaultTo = () => DateTime.now().plus({ day: 1 }).startOf("day")

class DisplayStore {
  config = $state.raw<DisplayConfig>({ type: "chart", option: {} })
  display = $state.raw<DisplayOption[]>([])
  selectedDisplay = $state("")

  from = $state.raw(defaultFrom())
  to = $state.raw(defaultTo())
  interval = $state<StatsInterval>("MONTHLY")
  scale = $state(60)

  showDate = $state(false)
  showScale = $state(false)
  showInterval = $state(false)

  constructor() {
    watchCurrentCourse((course) => {
      if (course == null) return
      this.from = course.startDate ?? defaultFrom()
      this.to = course.endDate ?? defaultTo()
    })
  }

  reset() {
    this.config = { type: "chart", option: {} }
    this.display = []
    this.selectedDisplay = ""
    this.showDate = false
    this.showScale = false
    this.showInterval = false
  }
}

export const displayStore = new DisplayStore()
