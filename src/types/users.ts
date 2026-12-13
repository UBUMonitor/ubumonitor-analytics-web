import type { NamedSelectableItem } from "@/types/selectable"
import type { DateTime } from "luxon"

export interface User extends NamedSelectableItem {
  imageUrl: string
  lastAccess?: DateTime
  lastCourseAccess?: DateTime
  roles: number[]
  groups: number[]
}

export interface Connection extends NamedSelectableItem {
  contains: (date?: DateTime) => boolean
}
