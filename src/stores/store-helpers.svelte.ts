import type { Course } from "@/stores/courses.svelte"
import { untrack } from "svelte"

/**
 * Runs `handler` whenever the selected course *id* changes.
 * The handler is untracked, so reads/writes inside it never retrigger the effect.
 */
export function watchCurrentCourse(
  getCurrentCourseId: () => number | null,
  getCurrentCourse: () => Course | null,
  handler: (course: Course | null) => void,
) {
  return $effect.root(() => {
    $effect(() => {
      const id = getCurrentCourseId()
      untrack(() => handler(id === null ? null : getCurrentCourse()))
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
