import type { CourseLogsResponseDto, CourseContentSectionDto } from "@/backend/model"
import { withChecked, withCheckedAndTranslate, withTranslate } from "@/stores/selectable-helpers"
import type {
  RecordComponent,
  RecordEvent,
  ComponentEvent,
  Section,
  Module,
  Origin,
} from "@/types/records"
import { sortCompare, translateCode } from "@/utils/i18n"

export function mapSections(sections: CourseContentSectionDto[]): Section[] {
  return withChecked(sections)
}

export function mapModules(sections: CourseContentSectionDto[]): Module[] {
  return withChecked(
    sections.flatMap(({ modules, id }) => modules.map((module) => ({ ...module, sectionId: id }))),
  )
}

export function mapLogs(column: CourseLogsResponseDto["column"]) {
  const allComponents: RecordComponent[] = withCheckedAndTranslate(column.components)
  const allEvents: RecordEvent[] = column.events.map((event) => ({
    ...event,
    name: translateCode(event.code),
  }))
  const allComponentsEvents: ComponentEvent[] = column.componentsEvents
    .map((item, index) => ({
      ...item,
      id: index,
      name: translateCode(item.component.code) + " - " + translateCode(item.event.code),
      checked: false,
    }))
    .sort((x, y) => sortCompare(x.name, y.name))
  const allOrigins: Origin[] = withTranslate(column.origins)

  return { allComponents, allEvents, allComponentsEvents, allOrigins }
}
