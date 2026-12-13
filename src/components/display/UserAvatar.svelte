<script lang="ts">
  import type { CellProps } from "@/lib/table"
  import { usersStore } from "@/stores/users.svelte"

  interface Props {
    value: CellProps["value"]
    row: CellProps["row"]
  }

  let { value, row }: Props = $props()

  const user = $derived(usersStore.usersMap.get(row.userId as number)!)
  const name = $derived(String(value ?? ""))
</script>

<div class="flex items-center gap-2">
  <div class="avatar">
    <div class="size-6 rounded">
      <img src={user.imageUrl} alt="" />
    </div>
  </div>
  <span class="min-w-0 truncate" title={name}>{name}</span>
</div>
