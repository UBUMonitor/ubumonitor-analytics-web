import type { CourseGradeItemsResponseDto, GradeItemDto } from "@/backend/model"
import { getCourseGrades, syncCourseGrades } from "@/backend/services/course-grades"
import { watchCurrentCourse } from "@/stores/course-watcher.svelte"
import { coursesStore } from "@/stores/courses.svelte"
import type { Course } from "@/stores/courses.svelte"
import { RequestGuard } from "@/stores/request-guard"
import { filterByName } from "@/utils/selectable"
import type { NamedSelectableItem } from "@/utils/selectable"

export type GradeItem = GradeItemDto & NamedSelectableItem

class GradesStore {
  isLoading = $state(false)
  grades = $state<GradeItem[]>([])
  gradesFilter = $state("")

  readonly filteredGrades = $derived(filterByName(this.grades, this.gradesFilter))

  #requestGuard = new RequestGuard()

  constructor() {
    watchCurrentCourse((course) => {
      this.clear()

      if (course == null) return

      void this.#load(
        course,
        course.lastSync ? getCourseGrades(course.id) : syncCourseGrades(course.id),
      )
    })
  }

  async #load(course: Course, request: Promise<CourseGradeItemsResponseDto>) {
    const requestId = this.#requestGuard.next()
    this.isLoading = true

    try {
      const { gradeItems } = await request
      if (!this.#requestGuard.isCurrent(requestId)) return

      this.grades = gradeItems.map((item) => ({
        ...item,
        name: item.name || course.name, // captured before the await
        checked: false,
      }))
    } catch (error) {
      if (this.#requestGuard.isCurrent(requestId)) console.error(error)
    } finally {
      if (this.#requestGuard.isCurrent(requestId)) this.isLoading = false
    }
  }

  sync() {
    const course = coursesStore.currentCourse
    if (course) return this.#load(course, syncCourseGrades(course.id))
  }

  clear() {
    this.#requestGuard.invalidate()
    this.isLoading = false
    this.grades = []
    this.gradesFilter = ""
  }
}

export const gradesStore = new GradesStore()
