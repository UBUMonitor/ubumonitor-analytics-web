import type { CourseGradeItemsResponseDto, GradeItemDto } from "@/backend/model"
import { getCourseGrades, syncCourseGrades } from "@/backend/services/course-grades"
import { coursesStore, type Course } from "@/stores/courses.svelte"
import { RequestGuard, watchCurrentCourse } from "@/stores/store-helpers.svelte"
import { filterByName, type NamedSelectableItem } from "@/utils/selectable"

export type GradeItem = GradeItemDto & NamedSelectableItem

class GradesStore {
  isLoading = $state(false)
  grades = $state<GradeItem[]>([])
  gradesFilter = $state("")

  readonly filteredGrades = $derived(filterByName(this.grades, this.gradesFilter))

  #requestGuard = new RequestGuard()

  constructor() {
    watchCurrentCourse(
      () => coursesStore.currentCourseId,
      () => coursesStore.currentCourse,
      (course) => {
        this.clear()

        if (course == null) return

        void this.#load(
          course,
          course.lastSync ? getCourseGrades(course.id) : syncCourseGrades(course.id),
        )
      },
    )
  }

  async #load(course: Course, request: Promise<CourseGradeItemsResponseDto>) {
    const requestId = this.#requestGuard.next()
    const requestGuard = this.#requestGuard
    function isCurrent() {
      return requestGuard.isCurrent(requestId)
    }
    this.isLoading = true

    try {
      const { gradeItems } = await request
      if (!isCurrent()) return

      this.grades = gradeItems.map((item) => ({
        ...item,
        name: item.name || course.name, // captured before the await
        checked: false,
      }))
    } catch (error) {
      if (isCurrent()) console.error(error)
    } finally {
      if (isCurrent()) this.isLoading = false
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
