<script lang="ts">
  import { m } from "@/paraglide/messages"
  import type { SelectableItem } from "@/utils/selectable"
  import { ListChecksIcon, ListIcon } from "@lucide/svelte"
  import type { ClassValue } from "svelte/elements"

  interface Props {
    class?: ClassValue
    items: SelectableItem[]
  }

  let { items, class: className }: Props = $props()

  function setAll(checked: boolean) {
    for (const item of items) item.checked = checked
  }

  function handleSelectAll() {
    setAll(true)
  }

  function handleDeselectAll() {
    setAll(false)
  }
</script>

<div class={["flex gap-1", className]}>
  <button class="btn btn-square btn-sm" title={m.select_all()} onclick={handleSelectAll}>
    <ListChecksIcon />
  </button>

  <button class="btn btn-square btn-sm" title={m.deselect_all()} onclick={handleDeselectAll}>
    <ListIcon />
  </button>
</div>
