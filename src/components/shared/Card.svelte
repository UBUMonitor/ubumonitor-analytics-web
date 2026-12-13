<script lang="ts">
  import type { Snippet } from "svelte"

  interface Props {
    class?: string
    children: Snippet
  }

  let { class: className = "", children }: Props = $props()
</script>

<div class={["card border-base-300 bg-base-100 card-border", className]}>
  {@render children()}
</div>
