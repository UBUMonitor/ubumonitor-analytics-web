<script lang="ts">
  import PasswordInput from "@/components/shared/PasswordInput.svelte"
  import { m } from "@/paraglide/messages"
  import { DatabaseIcon } from "@lucide/svelte"

  interface Props {
    inputElement?: HTMLInputElement
  }

  let { inputElement = $bindable() }: Props = $props()
</script>

<PasswordInput
  bind:inputElement
  name="dbPassword"
  placeholder={m.database_password()}
  showLabel={m.show_database_password()}
  hideLabel={m.hide_database_password()}
>
  <DatabaseIcon />
</PasswordInput>
