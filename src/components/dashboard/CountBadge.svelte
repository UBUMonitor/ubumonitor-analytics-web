<script lang="ts">
  import type { Snippet } from "svelte"

  interface Props {
    count: number
    success?: boolean
    children: Snippet
  }

  let { count, success = false, children }: Props = $props()
</script>

<div class={["badge badge-soft px-1 badge-sm font-bold", { "badge-success": success }]}>
  {@render children()}
  {count}
</div>
