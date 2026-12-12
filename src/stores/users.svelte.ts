import type { CourseEnrollmentsResponseDto } from "@/backend/model"
import { getCourseEnrollments, syncCourseEnrollments } from "@/backend/services/course-enrollments"
import { m } from "@/paraglide/messages"
import { watchCurrentCourse } from "@/stores/course-watcher.svelte"
import { coursesStore } from "@/stores/courses.svelte"
import { withChecked } from "@/stores/utils"
import { containsInterval } from "@/utils/datetime"
import { includeIntl, sortCompare } from "@/utils/i18n"
import type { NamedSelectableItem } from "@/utils/utils"
import { DateTime } from "luxon"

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

// Built by a factory so labels are re-evaluated (and checks reset) on every course change.
const createConnections = (): Connection[] => [
  {
    id: 0,
    name: m.date_range_within_days({ days: 2 }),
    checked: false,
    contains: containsInterval({ daysFrom: 2 }),
  },
  {
    id: 1,
    name: m.date_range_between_days_ago({ minDays: 3, maxDays: 6 }),
    checked: false,
    contains: containsInterval({ daysTo: 3, daysFrom: 6 }),
  },
  {
    id: 2,
    name: m.date_range_between_days_ago({ minDays: 7, maxDays: 12 }),
    checked: false,
    contains: containsInterval({ daysTo: 7, daysFrom: 12 }),
  },
  {
    id: 3,
    name: m.date_range_older_than({ days: 13 }),
    checked: false,
    contains: containsInterval({ daysTo: 13 }),
  },
]

const fromSeconds = (seconds?: number) => (seconds ? DateTime.fromSeconds(seconds) : undefined)

class UsersStore {
  isLoading = $state(false)

  users = $state<User[]>([])
  readonly usersMap = $derived(new Map(this.users.map((user) => [user.id, user])))

  userFilter = $state("")
  roles = $state<NamedSelectableItem[]>([])
  groups = $state<NamedSelectableItem[]>([])
  connections = $state<Connection[]>(createConnections())

  readonly filteredUsers = $derived.by(() => {
    const rolesIds = new Set(this.roles.filter(({ checked }) => checked).map(({ id }) => id))
    const groupsIds = new Set(this.groups.filter(({ checked }) => checked).map(({ id }) => id))
    const connectionsIntervals = this.connections.filter(({ checked }) => checked)

    if (
      rolesIds.size === 0 &&
      groupsIds.size === 0 &&
      this.userFilter === "" &&
      connectionsIntervals.length === 0
    ) {
      return this.users
    }

    return this.users.filter(({ roles, groups, name, lastCourseAccess }) => {
      const matchesRole = rolesIds.size === 0 || roles.some((r) => rolesIds.has(r))
      const matchesGroup = groupsIds.size === 0 || groups.some((g) => groupsIds.has(g))
      const matchesFilter = this.userFilter === "" || includeIntl(name, this.userFilter)
      const matchesConnection =
        connectionsIntervals.length === 0 ||
        connectionsIntervals.some(({ contains }) => contains(lastCourseAccess))

      return matchesRole && matchesGroup && matchesFilter && matchesConnection
    })
  })

  readonly selectedUsers = $derived(this.filteredUsers.filter(({ checked }) => checked))

  #requestId = 0

  constructor() {
    watchCurrentCourse((course) => {
      this.clear()

      if (course == null) return

      if (course.lastSync) {
        void this.#load(getCourseEnrollments(course.id))
      } else {
        void this.#sync(course.id)
      }
    })
  }

  /** Returns `true` if the request succeeded, even if its result was discarded as stale. */
  async #load(request: Promise<CourseEnrollmentsResponseDto>): Promise<boolean> {
    const requestId = ++this.#requestId
    const isCurrent = () => requestId === this.#requestId

    this.isLoading = true

    try {
      const response = await request

      if (isCurrent()) this.#apply(response)

      return true
    } catch (error) {
      if (isCurrent()) console.error(error)

      return false
    } finally {
      if (isCurrent()) this.isLoading = false
    }
  }

  async #sync(courseId: number) {
    const ok = await this.#load(syncCourseEnrollments(courseId))

    // Only after the sync really finished, never synchronously inside an effect.
    if (ok) coursesStore.markSynced(courseId)
  }

  #apply({ users, roles, groups }: CourseEnrollmentsResponseDto) {
    this.users = users
      .toSorted((x, y) => sortCompare(x.fullName, y.fullName))
      .map(({ id, imageUrl, fullName, lastAccess, lastCourseAccess, roles, groups }) => ({
        id,
        checked: false,
        name: fullName,
        imageUrl,
        lastAccess: fromSeconds(lastAccess),
        lastCourseAccess: fromSeconds(lastCourseAccess),
        roles: roles.map(({ id }) => id),
        groups: groups.map(({ id }) => id),
      }))

    this.roles = withChecked(roles?.toSorted((x, y) => sortCompare(x.name, y.name)))
    this.groups = withChecked(groups?.toSorted((x, y) => sortCompare(x.name, y.name)))
  }

  async sync() {
    const courseId = coursesStore.currentCourse?.id

    if (courseId == null) return

    await this.#sync(courseId)
  }

  clear() {
    this.#requestId++ // invalidate in-flight requests
    this.isLoading = false
    this.users = []
    this.userFilter = ""
    this.roles = []
    this.groups = []
    this.connections = createConnections()
  }
}

export const usersStore = new UsersStore()
