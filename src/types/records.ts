import type {
  CourseContentModuleDto,
  CourseContentSectionDto,
  LogColumnComponentsEventsInnerDto,
  LogComponentDto,
  LogEventDto,
  OriginDto,
} from "@/backend/model"
import type { NamedSelectableItem } from "@/types/selectable"

export type RecordType = "components" | "events" | "sections" | "modules"

export type RecordComponent = LogComponentDto & NamedSelectableItem
export type RecordEvent = LogEventDto
export type ComponentEvent = LogColumnComponentsEventsInnerDto & NamedSelectableItem
export type Section = CourseContentSectionDto & NamedSelectableItem
export type Module = CourseContentModuleDto & NamedSelectableItem & { sectionId: number }
export type Origin = OriginDto

export type ItemByType = {
  components: RecordComponent
  events: ComponentEvent
  sections: Section
  modules: Module
}

export type Selection = {
  [K in RecordType]: { selectedInfo: K; selectedItems: ItemByType[K][] }
}[RecordType]
