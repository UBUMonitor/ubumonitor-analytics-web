import { m } from "@/paraglide/messages"
import type { StatsInterval } from "@/utils/datetime"

export function intervalLabel(interval: StatsInterval) {
  switch (interval) {
    case "HOURLY":
      return m.hour()
    case "DAILY":
      return m.day()
    case "WEEKLY":
      return m.week()
    case "MONTHLY":
      return m.month()
    case "DAY_OF_WEEK":
      return m.day_of_week()
  }
}
