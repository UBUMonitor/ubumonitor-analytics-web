import type { CourseLogsResponseDto, CourseContentSectionDto } from "@/backend/model"
import type {
  RecordComponent,
  RecordEvent,
  RecordComponentEvent,
  RecordSection,
  RecordModule,
  RecordOrigin,
} from "@/stores/records.svelte"
import { sortCompare, translateCode } from "@/utils/i18n"
import { withChecked, withCheckedAndTranslate, withTranslate } from "@/utils/selectable"

export function mapSections(sections: CourseContentSectionDto[]): RecordSection[] {
  return withChecked(sections)
}

export function mapModules(sections: CourseContentSectionDto[]): RecordModule[] {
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
  const allComponentsEvents: RecordComponentEvent[] = column.componentsEvents
    .map((item, index) => ({
      ...item,
      id: index,
      name: translateCode(item.component.code) + " - " + translateCode(item.event.code),
      checked: false,
    }))
    .sort((x, y) => sortCompare(x.name, y.name))
  const allOrigins: RecordOrigin[] = withTranslate(column.origins)

  return { allComponents, allEvents, allComponentsEvents, allOrigins }
}
