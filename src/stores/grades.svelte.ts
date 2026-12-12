import type { CourseGradeItemsResponseDto, GradeItemDto } from "@/backend/model"
import { getCourseGrades, syncCourseGrades } from "@/backend/services/course-grades"
import { watchCurrentCourse } from "@/stores/course-watcher.svelte"
import { coursesStore, type Course } from "@/stores/courses.svelte"
import { filterByName } from "@/stores/utils"
import type { NamedSelectableItem } from "@/utils/utils"

export type Grades = GradeItemDto & NamedSelectableItem

class GradesStore {
  isLoading = $state(false)
  grades = $state<Grades[]>([])
  gradesFilter = $state("")

  readonly filteredGrades = $derived(filterByName(this.grades, this.gradesFilter))

  #requestId = 0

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
    const requestId = ++this.#requestId
    this.isLoading = true

    try {
      const { gradeItems } = await request
      if (requestId !== this.#requestId) return

      this.grades = gradeItems.map((item) => ({
        ...item,
        name: item.name || course.name, // captured before the await
        checked: false,
      }))
    } catch (error) {
      if (requestId === this.#requestId) console.error(error)
    } finally {
      if (requestId === this.#requestId) this.isLoading = false
    }
  }

  sync() {
    const course = coursesStore.currentCourse
    if (course) return this.#load(course, syncCourseGrades(course.id))
  }

  clear() {
    this.#requestId++
    this.isLoading = false
    this.grades = []
    this.gradesFilter = ""
  }
}

export const gradesStore = new GradesStore()
