import type {
  CourseLogsStatisticsFiltersDto,
  CourseLogsStatisticsResponseRowDto,
  CourseLogsStatisticsRequestDtoFieldsItem,
} from "@/backend/model"
import type { ItemByType, RecordType } from "@/stores/records.svelte"

export type Row = CourseLogsStatisticsResponseRowDto
export type Field = CourseLogsStatisticsRequestDtoFieldsItem
export type Filters = CourseLogsStatisticsFiltersDto
type AnyItem = ItemByType[RecordType]

type Strategy<K extends RecordType> = {
  fields: Field[]
  toFilters: (items: ItemByType[K][]) => Filters
  matches: (row: Row, item: ItemByType[K]) => boolean
}

export const STRATEGIES: { [K in RecordType]: Strategy<K> } = {
  components: {
    fields: ["COMPONENT_ID"],
    toFilters: (items) => ({ componentIds: items.map(({ id }) => id) }),
    matches: (row, item) => row.component?.id === item.id,
  },
  events: {
    fields: ["COMPONENT_ID", "EVENT_ID"],
    toFilters: (items) => ({
      compositeFilters: items.map(({ event, component }) => ({
        eventId: event.id,
        componentId: component.id,
      })),
    }),
    matches: (row, item) =>
      row.event?.id === item.event.id && row.component?.id === item.component.id,
  },
  sections: {
    fields: ["SECTION_ID"],
    toFilters: (items) => ({ sectionIds: items.map(({ id }) => id) }),
    matches: (row, item) => row.sectionId === item.id,
  },
  modules: {
    fields: ["MODULE_ID"],
    toFilters: (items) => ({ moduleIds: items.map(({ id }) => id) }),
    matches: (row, item) => row.module?.id === item.id,
  },
}

type AnyStrategy = {
  fields: Field[]
  toFilters(items: AnyItem[]): Filters
  matches(row: Row, item: AnyItem): boolean
}

export const getStrategy = (info: RecordType) => STRATEGIES[info] as unknown as AnyStrategy
