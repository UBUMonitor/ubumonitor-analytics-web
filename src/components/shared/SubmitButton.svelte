<script lang="ts">
  import type { Snippet } from "svelte"

  interface Props {
    loading: boolean
    class?: string
    ariaLabel?: string
    children: Snippet
  }

  let { loading, class: className = "", ariaLabel, children }: Props = $props()
</script>

<button class={["btn", className]} aria-label={ariaLabel} disabled={loading}>
  {#if loading}
    <span class="loading loading-spinner"></span>
  {:else}
    {@render children()}
  {/if}
</button>
