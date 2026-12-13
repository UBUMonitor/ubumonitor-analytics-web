<script lang="ts">
  import SafeImage from "@/components/shared/SafeImage.svelte"
  import { CircleXIcon } from "@lucide/svelte"

  interface Props {
    modName: string
    name: string
    class?: string
    missingIcon?: "circle-x"
    missingClass?: string
  }

  let {
    modName,
    name,
    class: className = "size-7 shrink-0",
    missingIcon,
    missingClass,
  }: Props = $props()
</script>

{#if modName}
  <SafeImage class={className} src="/icons/{modName}.svg" alt={name} />
{:else if missingIcon === "circle-x"}
  <CircleXIcon class={missingClass ?? className} />
{/if}
