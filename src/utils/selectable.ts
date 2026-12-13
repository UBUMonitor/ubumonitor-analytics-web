import { includeIntl, sortCompare, translateCode } from "@/utils/i18n"

export interface SelectableItem {
  id: number
  checked: boolean
}

export interface NamedSelectableItem extends SelectableItem {
  name: string
}

interface FlatNode {
  readonly id: number
  readonly parentId?: number
}

export interface IdTreeNode {
  id: number
  children: IdTreeNode[]
}

export function buildIdTree(items: readonly FlatNode[]): IdTreeNode[] {
  const nodes = new Map<number, IdTreeNode>()

  for (const { id } of items) {
    nodes.set(id, { id, children: [] })
  }

  const roots: IdTreeNode[] = []

  for (const { id, parentId } of items) {
    const node = nodes.get(id)!
    const parent = parentId != null ? nodes.get(parentId) : undefined

    if (parent) {
      parent.children.push(node)
    } else {
      roots.push(node)
    }
  }

  return roots
}

export function withChecked<T>(items?: T[]): (T & { checked: boolean })[] {
  if (!items) return []

  return items.map((item) => ({
    ...item,
    checked: false,
  }))
}

export function withTranslate<T extends { code: string }>(items?: T[]): (T & { name: string })[] {
  if (!items) return []

  return items.map((item) => ({
    ...item,
    name: translateCode(item.code),
  }))
}

export function withCheckedAndTranslate<T extends { code: string }>(
  items: T[],
): (T & { name: string; checked: boolean })[] {
  return items
    .map((item) => ({
      ...item,
      name: translateCode(item.code),
      checked: false,
    }))
    .sort((x, y) => sortCompare(x.name, y.name))
}

export function filterByName<T extends NamedSelectableItem>(items: T[], search: string) {
  return items.filter(({ name }) => includeIntl(name, search))
}

export function filterChecked<T extends NamedSelectableItem>(items: T[]) {
  return items.filter(({ checked }) => checked)
}
