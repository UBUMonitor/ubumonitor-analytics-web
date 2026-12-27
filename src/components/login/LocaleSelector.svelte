<script lang="ts">
  import { m } from "@/paraglide/messages"
  import { getLocale, locales, setLocale } from "@/paraglide/runtime"
  import type { Locale } from "@/paraglide/runtime"
  import type { ClassValue } from "svelte/elements"

  interface Props {
    class?: ClassValue
  }

  let { class: className }: Props = $props()

  function displayLanguage(tag: string) {
    return new Intl.DisplayNames([tag], { type: "language" }).of(tag)
  }

  function handleLocaleChange(event: Event & { currentTarget: HTMLSelectElement }) {
    return setLocale(event.currentTarget.value as Locale)
  }
</script>

<select
  class={["select w-fit appearance-none select-sm", className]}
  name="lang"
  aria-label={m.language()}
  onchange={handleLocaleChange}
  value={getLocale()}
>
  {#each locales as locale (locale)}
    <option value={locale}>{displayLanguage(locale)}</option>
  {/each}
</select>
