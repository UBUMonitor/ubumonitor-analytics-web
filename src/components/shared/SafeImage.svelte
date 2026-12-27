<script lang="ts">
  import { CircleXIcon } from "@lucide/svelte"
  import type { ClassValue } from "svelte/elements"

  interface Props {
    class?: ClassValue
    src: string
    alt: string
  }

  let { class: className, src, alt }: Props = $props()

  let failedSrc = $state<string>()
  const failed = $derived(failedSrc === src)
</script>

{#if failed}
  <CircleXIcon class={["p-0.5 text-error", className]} />
{:else}
  <img class={className} {src} {alt} onerror={() => (failedSrc = src)} />
{/if}
