<script lang="ts">
  import SafeImage from "@/components/shared/SafeImage.svelte"
  import {
    CircleQuestionMarkIcon,
    CircleXIcon,
    ComponentIcon,
    FolderIcon,
    GraduationCapIcon,
    SquarePenIcon,
  } from "@lucide/svelte"

  type IconKind = "record" | "module" | "missing" | "folder" | "course" | "manual" | "blocks"

  interface Props {
    kind: IconKind
    value?: string
    alt?: string
  }

  let { kind, value, alt = "" }: Props = $props()
</script>

{#if kind === "record"}
  {#if value?.startsWith("mod_")}
    <SafeImage class="size-7 shrink-0" src="/icons/{value.slice(4)}.svg" {alt} />
  {:else}
    <ComponentIcon class="size-7 shrink-0 p-0.5" />
  {/if}
{:else if kind === "module"}
  <SafeImage class="size-7 shrink-0" src="/icons/{value}.svg" {alt} />
{:else if kind === "missing"}
  <CircleXIcon class="size-7 shrink-0 p-0.5" />
{:else if kind === "folder"}
  <FolderIcon class="size-7 shrink-0 p-0.5" />
{:else if kind === "course"}
  <GraduationCapIcon class="size-7 shrink-0 p-0.5" />
{:else if kind === "manual"}
  <SquarePenIcon class="size-7 shrink-0 p-0.5" />
{:else if kind === "blocks"}
  <CircleQuestionMarkIcon class="size-7 shrink-0 p-0.5" />
{/if}
