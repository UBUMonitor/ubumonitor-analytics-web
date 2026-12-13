export interface SelectableItem {
  id: number
  checked: boolean
}

export interface NamedSelectableItem extends SelectableItem {
  name: string
}
