import type { CourseEnrollmentsResponseDto } from "@/backend/model"
import { getCourseEnrollments, syncCourseEnrollments } from "@/backend/services/course-enrollments"
import { watchCurrentCourse } from "@/stores/course-watcher.svelte"
import { coursesStore } from "@/stores/courses.svelte"
import { RequestGuard } from "@/stores/request-guard"
import { createConnections, filterUsers } from "@/stores/users/connections"
import { fromSeconds } from "@/utils/datetime"
import { sortCompare } from "@/utils/i18n"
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

class UsersStore {
  isLoading = $state(false)

  users = $state<User[]>([])
  readonly usersMap = $derived(new Map(this.users.map((user) => [user.id, user])))

  userFilter = $state("")
  roles = $state<NamedSelectableItem[]>([])
  groups = $state<NamedSelectableItem[]>([])
  connections = $state<Connection[]>(createConnections())

  readonly filteredUsers = $derived.by(() => {
    return filterUsers(this.users, this.roles, this.groups, this.userFilter, this.connections)
  })

  readonly selectedUsers = $derived(this.filteredUsers.filter(({ checked }) => checked))

  #requestGuard = new RequestGuard()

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
    const requestId = this.#requestGuard.next()
    const isCurrent = () => this.#requestGuard.isCurrent(requestId)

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
