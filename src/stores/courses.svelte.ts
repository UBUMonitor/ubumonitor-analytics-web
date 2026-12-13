import { syncCurrentUserEnrollments } from "@/backend/services/user-enrollments"
import { loginStore } from "@/stores/login.svelte"
import { RequestGuard } from "@/stores/store-helpers.svelte"
import { fromSeconds } from "@/utils/datetime"
import { DateTime } from "luxon"
import { untrack } from "svelte"

export interface Course {
  id: number
  name: string
  startDate?: DateTime<true>
  endDate?: DateTime<true>
  lastSync?: DateTime<true>
}

class CoursesStore {
  courses = $state.raw<Course[]>([])
  currentCourseId = $state<number | null>(null)

  // Always resolved against the latest `courses`, so it never goes stale.
  readonly currentCourse = $derived(
    this.courses.find(({ id }) => id === this.currentCourseId) ?? null,
  )

  #requestGuard = new RequestGuard()

  constructor() {
    $effect.root(() => {
      $effect(() => {
        if (loginStore.token == null) {
          untrack(() => this.clear())
          return
        }

        const requestId = this.#requestGuard.next()
        const requestGuard = this.#requestGuard
        function isCurrent() {
          return requestGuard.isCurrent(requestId)
        }

        syncCurrentUserEnrollments()
          .then(({ courses }) => {
            if (!isCurrent()) return // stale response

            this.courses = courses.map(({ id, fullName, startDate, endDate, lastSync }) => ({
              id,
              name: fullName,
              startDate: fromSeconds(startDate),
              endDate: fromSeconds(endDate),
              lastSync: fromSeconds(lastSync),
            }))
          })
          .catch((error) => {
            if (isCurrent()) console.error(error)
          })
      })
    })
  }

  markSynced(courseId: number, at = DateTime.now() as DateTime<true>) {
    this.courses = this.courses.map((c) => (c.id === courseId ? { ...c, lastSync: at } : c))
  }

  clear() {
    this.#requestGuard.invalidate() // invalidate in-flight requests
    this.courses = []
    this.currentCourseId = null
  }
}

export const coursesStore = new CoursesStore()
