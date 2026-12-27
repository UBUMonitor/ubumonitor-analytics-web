<script lang="ts">
  import type { Snippet } from "svelte"
  import type { ClassValue } from "svelte/elements"

  interface Props {
    class?: ClassValue
    loading: boolean
    ariaLabel?: string
    children: Snippet
  }

  let { class: className, loading, ariaLabel, children }: Props = $props()
</script>

<button class={["btn", className]} aria-label={ariaLabel} disabled={loading}>
  {#if loading}
    <span class="loading loading-spinner"></span>
  {:else}
    {@render children()}
  {/if}
</button>
