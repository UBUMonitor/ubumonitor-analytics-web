import type { CourseEnrollmentsResponseDto } from "@/backend/model"
import { getCourseEnrollments, syncCourseEnrollments } from "@/backend/services/course-enrollments"
import { m } from "@/paraglide/messages"
import { coursesStore } from "@/stores/courses.svelte"
import { RequestGuard, watchCurrentCourse } from "@/stores/store-helpers.svelte"
import { containsInterval, fromSeconds } from "@/utils/datetime"
import { includeIntl, sortCompare } from "@/utils/i18n"
import { withChecked } from "@/utils/selectable"
import type { NamedSelectableItem } from "@/utils/selectable"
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

interface FilterUsersOptions {
  users: User[]
  roles: NamedSelectableItem[]
  groups: NamedSelectableItem[]
  userFilter: string
  connections: Connection[]
}

function createConnections(): Connection[] {
  return [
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
}

function filterUsers({
  users,
  roles,
  groups,
  userFilter,
  connections,
}: FilterUsersOptions): User[] {
  const rolesIds = new Set(roles.filter(({ checked }) => checked).map(({ id }) => id))
  const groupsIds = new Set(groups.filter(({ checked }) => checked).map(({ id }) => id))
  const connectionsIntervals = connections.filter(({ checked }) => checked)

  if (
    rolesIds.size === 0 &&
    groupsIds.size === 0 &&
    userFilter === "" &&
    connectionsIntervals.length === 0
  ) {
    return users
  }

  return users.filter(({ roles: userRoles, groups: userGroups, name, lastCourseAccess }) => {
    const matchesRole = rolesIds.size === 0 || userRoles.some((id) => rolesIds.has(id))
    const matchesGroup = groupsIds.size === 0 || userGroups.some((id) => groupsIds.has(id))
    const matchesFilter = userFilter === "" || includeIntl(name, userFilter)
    const matchesConnection =
      connectionsIntervals.length === 0 ||
      connectionsIntervals.some(({ contains }) => contains(lastCourseAccess))

    return matchesRole && matchesGroup && matchesFilter && matchesConnection
  })
}

class UsersStore {
  isLoading = $state(false)

  users = $state<User[]>([])
  readonly usersMap = $derived(new Map(this.users.map((user) => [user.id, user])))

  userFilter = $state("")
  roles = $state<NamedSelectableItem[]>([])
  groups = $state<NamedSelectableItem[]>([])
  connections = $state<Connection[]>(createConnections())

  readonly filteredUsers = $derived.by(() => {
    return filterUsers({
      users: this.users,
      roles: this.roles,
      groups: this.groups,
      userFilter: this.userFilter,
      connections: this.connections,
    })
  })

  readonly selectedUsers = $derived(this.filteredUsers.filter(({ checked }) => checked))

  #requestGuard = new RequestGuard()

  constructor() {
    watchCurrentCourse(
      () => coursesStore.currentCourseId,
      () => coursesStore.currentCourse,
      (course) => {
        this.clear()

        if (course == null) return

        if (course.lastSync) {
          void this.#load(getCourseEnrollments(course.id))
        } else {
          void this.#sync(course.id)
        }
      },
    )
  }

  /** Returns `true` if the request succeeded, even if its result was discarded as stale. */
  async #load(request: Promise<CourseEnrollmentsResponseDto>): Promise<boolean> {
    const requestId = this.#requestGuard.next()
    const requestGuard = this.#requestGuard
    function isCurrent() {
      return requestGuard.isCurrent(requestId)
    }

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
    this.#requestGuard.invalidate() // invalidate in-flight requests
    this.isLoading = false
    this.users = []
    this.userFilter = ""
    this.roles = []
    this.groups = []
    this.connections = createConnections()
  }
}

export const usersStore = new UsersStore()
