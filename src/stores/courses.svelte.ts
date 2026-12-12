import { syncCurrentUserEnrollments } from "@/backend/services/user-enrollments"
import { loginStore } from "@/stores/login.svelte"
import { DateTime } from "luxon"
import { untrack } from "svelte"

export interface Course {
  id: number
  name: string
  startDate?: DateTime<true>
  endDate?: DateTime<true>
  lastSync?: DateTime<true>
}

const fromSeconds = (seconds?: number) =>
  seconds ? (DateTime.fromSeconds(seconds) as DateTime<true>) : undefined

class CoursesStore {
  courses = $state.raw<Course[]>([])
  currentCourseId = $state<number | null>(null)

  // Always resolved against the latest `courses`, so it never goes stale.
  readonly currentCourse = $derived(
    this.courses.find(({ id }) => id === this.currentCourseId) ?? null,
  )

  #requestId = 0

  constructor() {
    $effect.root(() => {
      $effect(() => {
        if (loginStore.token == null) {
          untrack(() => this.clear())
          return
        }

        const requestId = ++this.#requestId

        syncCurrentUserEnrollments()
          .then(({ courses }) => {
            if (requestId !== this.#requestId) return // stale response

            this.courses = courses.map(({ id, fullName, startDate, endDate, lastSync }) => ({
              id,
              name: fullName,
              startDate: fromSeconds(startDate),
              endDate: fromSeconds(endDate),
              lastSync: fromSeconds(lastSync),
            }))
          })
          .catch((error) => {
            if (requestId === this.#requestId) console.error(error)
          })
      })
    })
  }

  markSynced(courseId: number, at = DateTime.now() as DateTime<true>) {
    this.courses = this.courses.map((c) => (c.id === courseId ? { ...c, lastSync: at } : c))
  }

  clear() {
    this.#requestId++ // invalidate in-flight requests
    this.courses = []
    this.currentCourseId = null
  }
}

export const coursesStore = new CoursesStore()
