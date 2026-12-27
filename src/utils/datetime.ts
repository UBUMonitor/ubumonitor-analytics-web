import { DateTime, Interval, type DateTimeFormatOptions } from "luxon"

export const StatsInterval = {
  HOURLY: "HOURLY",
  DAILY: "DAILY",
  WEEKLY: "WEEKLY",
  MONTHLY: "MONTHLY",
  DAY_OF_WEEK: "DAY_OF_WEEK",
} as const

export type StatsInterval = (typeof StatsInterval)[keyof typeof StatsInterval]

const DAY_FORMAT: DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }

const INTERVAL_CONFIG = {
  HOURLY: {
    unit: "hour",
    codeFormat: "yyyy-MM-dd'T'HH:00:00",
    labelFormat: { ...DAY_FORMAT, hour: "numeric", minute: "numeric" },
  },
  DAILY: { unit: "day", codeFormat: "yyyy-MM-dd", labelFormat: DAY_FORMAT },
  WEEKLY: { unit: "week", codeFormat: "kkkk-'W'WW", labelFormat: DAY_FORMAT },
  MONTHLY: {
    unit: "month",
    codeFormat: "yyyy-MM",
    labelFormat: { month: "short", year: "numeric" },
  },
  DAY_OF_WEEK: { unit: "day", codeFormat: "E", labelFormat: { weekday: "long" } },
} as const

export function intervalSlots(interval: StatsInterval, start: DateTime, end: DateTime) {
  const { unit, codeFormat, labelFormat } = INTERVAL_CONFIG[interval]

  const slots = Interval.fromDateTimes(start.startOf(unit), end)
    .splitBy({ [unit]: 1 })
    .map((slot) => ({
      code: slot.start!.toFormat(codeFormat),
      label: slot.start!.toLocaleString(labelFormat),
      start: slot.start!,
      end: slot.end!,
    }))

  if (interval === StatsInterval.DAY_OF_WEEK) {
    return [...new Map(slots.map((slot) => [slot.code, slot])).values()].sort(
      (a, b) => Number(a.code) - Number(b.code),
    )
  }

  return slots
}

const DATE_TIME_INPUT_FORMAT = "yyyy-MM-dd'T'HH:mm:ss"

export function toDateTimeInput(dateTime: DateTime) {
  return dateTime.toFormat(DATE_TIME_INPUT_FORMAT)
}

export function fromDateTimeInput(dateTime: string) {
  return DateTime.fromISO(dateTime) as DateTime<true>
}

export function containsInterval({ daysFrom, daysTo = 0 }: { daysFrom?: number; daysTo?: number }) {
  const today = DateTime.now().startOf("day")

  const hasLowerBound = daysFrom != null
  const start = hasLowerBound ? today.minus({ days: daysFrom }) : DateTime.fromMillis(0)
  const end = today.minus({ days: daysTo - 1 })

  const interval = Interval.fromDateTimes(start, end)

  return (date?: DateTime) => {
    if (date == null) return !hasLowerBound
    return interval.contains(date)
  }
}

export function fromSeconds(seconds?: number) {
  return seconds ? (DateTime.fromSeconds(seconds) as DateTime<true>) : undefined
}
