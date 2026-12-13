import { coursesStore, type Course } from "@/stores/courses.svelte"
import { untrack } from "svelte"

/**
 * Runs `handler` whenever the selected course *id* changes.
 * The handler is untracked, so reads/writes inside it never retrigger the effect.
 */
export function watchCurrentCourse(handler: (course: Course | null) => void) {
  return $effect.root(() => {
    $effect(() => {
      const id = coursesStore.currentCourseId
      untrack(() => handler(id === null ? null : coursesStore.currentCourse))
    })
  })
}

export class RequestGuard {
  #requestId = 0

  next(): number {
    return ++this.#requestId
  }

  invalidate(): void {
    this.#requestId++
  }

  isCurrent(token: number): boolean {
    return token === this.#requestId
  }
}
