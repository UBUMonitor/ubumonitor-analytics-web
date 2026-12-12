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
import { watchCurrentCourse } from "@/stores/course-watcher.svelte"
import { coursesStore } from "@/stores/courses.svelte"
import {
  filterByName,
  filterChecked,
  withChecked,
  withCheckedAndTranslate,
  withTranslate,
} from "@/stores/utils"
import { sortCompare, translateCode } from "@/utils/i18n"
import type { NamedSelectableItem } from "@/utils/utils"

export type RecordType = "components" | "events" | "sections" | "modules"

export type Component = LogComponentDto & NamedSelectableItem
export type Event = LogEventDto
export type ComponentEvent = LogColumnComponentsEventsInnerDto & NamedSelectableItem
export type Section = CourseContentSectionDto & NamedSelectableItem
export type Module = CourseContentModuleDto & NamedSelectableItem & { sectionId: number }
export type Origin = OriginDto

export type ItemByType = {
  components: Component
  events: ComponentEvent
  sections: Section
  modules: Module
}

/** Discriminated union: `selectedInfo` determines the type of `selectedItems`. */
export type Selection = {
  [K in RecordType]: { selectedInfo: K; selectedItems: ItemByType[K][] }
}[RecordType]

class RecordsStore {
  isLoading = $state(false)

  selected = $state<RecordType>("components")
  selectedDisplay = $state("")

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

  allComponents = $state<Component[]>([])
  componentsFilter = $state("")
  readonly components = $derived(filterByName(this.allComponents, this.componentsFilter))
  readonly componentsMap = $derived(
    new Map(this.allComponents.map((component) => [component.id, component])),
  )

  allEvents = $state.raw<Event[]>([])
  readonly eventsMap = $derived(new Map(this.allEvents.map((event) => [event.id, event])))

  allComponentsEvents = $state<ComponentEvent[]>([])
  componentsEventsFilter = $state("")
  readonly componentsEvents = $derived(
    filterByName(this.allComponentsEvents, this.componentsEventsFilter),
  )
  readonly componentsEventsMap = $derived(
    new Map(this.allComponentsEvents.map((item) => [item.event.id, item.event])),
  )

  allSections = $state<Section[]>([])
  sectionsFilter = $state("")
  sectionsHidden = $state(false)
  readonly sections = $derived(
    filterByName(this.allSections, this.sectionsFilter).filter(
      (section) => this.sectionsHidden || section.visible,
    ),
  )
  readonly sectionsMap = $derived(new Map(this.allSections.map((section) => [section.id, section])))

  allModules = $state<Module[]>([])
  modulesFilter = $state("")
  modulesHidden = $state(false)
  readonly modules = $derived(
    filterByName(this.allModules, this.modulesFilter).filter(
      (module) => this.modulesHidden || module.visible,
    ),
  )
  readonly modulesMap = $derived(new Map(this.allModules.map((module) => [module.id, module])))

  allOrigins = $state.raw<Origin[]>([])
  readonly originsMap = $derived(new Map(this.allOrigins.map((origin) => [origin.id, origin])))

  #requestId = 0

  constructor() {
    watchCurrentCourse((course) => {
      this.clear()

      if (course == null) return

      if (course.lastSync) {
        void this.#load(getCourseContent(course.id), getCourseLogFilters(course.id))
      } else {
        void this.sync()
      }
    })
  }

  async #load(content: Promise<CourseContentResponseDto>, logs: Promise<CourseLogsResponseDto>) {
    const requestId = ++this.#requestId
    const isCurrent = () => requestId === this.#requestId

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
      .sort((x, y) => sortCompare(x.name, y.name)) // safe: operates on a fresh array

    this.allOrigins = withTranslate(column.origins)
  }

  async sync() {
    const courseId = coursesStore.currentCourse?.id

    if (courseId == null) return

    await this.#load(syncCourseContent(courseId), syncCourseLogs(courseId))
  }

  clear() {
    this.#requestId++ // invalidate in-flight requests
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
