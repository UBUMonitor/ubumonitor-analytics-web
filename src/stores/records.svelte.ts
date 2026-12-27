import type {
  CourseContentModuleDto,
  CourseContentResponseDto,
  CourseContentSectionDto,
  CourseLogsResponseDto,
  LogColumnComponentsEventsInnerDto,
  LogComponentDto,
  LogEventDto,
  OriginDto,
} from "@/backend/model"
import { getCourseContent, syncCourseContent } from "@/backend/services/course-content"
import { getCourseLogFilters, syncCourseLogs } from "@/backend/services/course-logs"
import { coursesStore } from "@/stores/courses.svelte"
import { RequestGuard, watchCurrentCourse } from "@/stores/store-helpers.svelte"
import { sortCompare, translateCode } from "@/utils/i18n"
import {
  filterByName,
  filterChecked,
  withChecked,
  withCheckedAndTranslate,
  withTranslate,
} from "@/utils/selectable"
import type { NamedSelectableItem } from "@/utils/selectable"

export type RecordType = "components" | "events" | "sections" | "modules"
export type RecordComponent = LogComponentDto & NamedSelectableItem
export type RecordEvent = LogEventDto
export type RecordComponentEvent = LogColumnComponentsEventsInnerDto & NamedSelectableItem
export type RecordSection = CourseContentSectionDto & NamedSelectableItem
export type RecordModule = CourseContentModuleDto & NamedSelectableItem & { sectionId: number }
export type RecordOrigin = OriginDto

export type ItemByType = {
  components: RecordComponent
  events: RecordComponentEvent
  sections: RecordSection
  modules: RecordModule
}

export type Selection = {
  [K in RecordType]: { selectedInfo: K; selectedItems: ItemByType[K][] }
}[RecordType]

class RecordsStore {
  isLoading = $state(false)

  selected = $state<RecordType>("components")

  readonly selection = $derived.by((): Selection => {
    switch (this.selected) {
      case "components":
        return { selectedInfo: "components", selectedItems: filterChecked(this.components) }
      case "events":
        return { selectedInfo: "events", selectedItems: filterChecked(this.componentsEvents) }
      case "sections":
        return { selectedInfo: "sections", selectedItems: filterChecked(this.sections) }
      case "modules":
        return { selectedInfo: "modules", selectedItems: filterChecked(this.modules) }
    }
  })

  allComponents = $state<RecordComponent[]>([])
  componentsFilter = $state("")
  readonly components = $derived(filterByName(this.allComponents, this.componentsFilter))
  readonly componentsMap = $derived(
    new Map(this.allComponents.map((component) => [component.id, component])),
  )

  allEvents = $state.raw<RecordEvent[]>([])
  readonly eventsMap = $derived(new Map(this.allEvents.map((event) => [event.id, event])))

  allComponentsEvents = $state<RecordComponentEvent[]>([])
  componentsEventsFilter = $state("")
  readonly componentsEvents = $derived(
    filterByName(this.allComponentsEvents, this.componentsEventsFilter),
  )

  allSections = $state<RecordSection[]>([])
  sectionsFilter = $state("")
  sectionsHidden = $state(false)
  readonly sections = $derived(
    filterByName(this.allSections, this.sectionsFilter).filter(
      (section) => this.sectionsHidden || section.visible,
    ),
  )
  readonly sectionsMap = $derived(new Map(this.allSections.map((section) => [section.id, section])))

  allModules = $state<RecordModule[]>([])
  modulesFilter = $state("")
  modulesHidden = $state(false)
  readonly modules = $derived(
    filterByName(this.allModules, this.modulesFilter).filter(
      (module) => this.modulesHidden || module.visible,
    ),
  )
  readonly modulesMap = $derived(new Map(this.allModules.map((module) => [module.id, module])))

  allOrigins = $state.raw<RecordOrigin[]>([])
  readonly originsMap = $derived(new Map(this.allOrigins.map((origin) => [origin.id, origin])))

  #requestGuard = new RequestGuard()

  constructor() {
    watchCurrentCourse(
      () => coursesStore.currentCourseId,
      () => coursesStore.currentCourse,
      (course) => {
        this.clear()

        if (course == null) return

        if (course.lastSync) {
          void this.#load(getCourseContent(course.id), getCourseLogFilters(course.id))
        } else {
          void this.sync()
        }
      },
    )
  }

  async #load(content: Promise<CourseContentResponseDto>, logs: Promise<CourseLogsResponseDto>) {
    const requestId = this.#requestGuard.next()
    const requestGuard = this.#requestGuard
    function isCurrent() {
      return requestGuard.isCurrent(requestId)
    }

    this.isLoading = true

    // Content and logs are applied independently: one failing must not block the other.
    const results = await Promise.allSettled([
      content.then((response) => {
        if (isCurrent()) this.#applyContent(response)
      }),
      logs.then((response) => {
        if (isCurrent()) this.#applyLogs(response)
      }),
    ])

    if (!isCurrent()) return

    for (const result of results) {
      if (result.status === "rejected") console.error(result.reason)
    }

    this.isLoading = false
  }

  #applyContent({ sections }: CourseContentResponseDto) {
    this.allSections = withChecked(sections)
    this.allModules = withChecked(
      sections.flatMap(({ modules, id }) =>
        modules.map((module) => ({ ...module, sectionId: id })),
      ),
    )
  }

  #applyLogs({ column }: CourseLogsResponseDto) {
    this.allComponents = withCheckedAndTranslate(column.components)
    this.allEvents = column.events.map((event) => ({
      ...event,
      name: translateCode(event.code),
    }))
    this.allComponentsEvents = column.componentsEvents
      .map((item, index) => ({
        ...item,
        id: index,
        name: translateCode(item.component.code) + " - " + translateCode(item.event.code),
        checked: false,
      }))
      .sort((x, y) => sortCompare(x.name, y.name))
    this.allOrigins = withTranslate(column.origins)
  }

  async sync() {
    const courseId = coursesStore.currentCourse?.id

    if (courseId == null) return

    await this.#load(syncCourseContent(courseId), syncCourseLogs(courseId))
  }

  clear() {
    this.#requestGuard.invalidate() // invalidate in-flight requests
    this.isLoading = false

    this.allComponents = []
    this.componentsFilter = ""
    this.allEvents = []
    this.allComponentsEvents = []
    this.componentsEventsFilter = ""
    this.allSections = []
    this.sectionsFilter = ""
    this.allModules = []
    this.modulesFilter = ""
    this.allOrigins = []
  }

  getSectionByModule(moduleId: number) {
    const sectionId = this.modulesMap.get(moduleId)?.sectionId

    return sectionId !== undefined ? this.sectionsMap.get(sectionId) : undefined
  }
}

export const recordsStore = new RecordsStore()
