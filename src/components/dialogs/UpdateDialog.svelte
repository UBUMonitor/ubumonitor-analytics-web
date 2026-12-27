<script lang="ts">
  import ErrorAlert from "@/components/shared/ErrorAlert.svelte"
  import { m } from "@/paraglide/messages"
  import { dialogStore } from "@/stores/dialog.svelte"
  import { error, info } from "@tauri-apps/plugin-log"
  import { relaunch } from "@tauri-apps/plugin-process"
  import type { Update } from "@tauri-apps/plugin-updater"

  interface Props {
    update: Update
  }

  let { update }: Props = $props()

  let updateInProgress = $state(false)

  let downloaded = $state(0)
  let contentLength = $state(0)

  let errorMessage = $state<string | null>(null)

  async function handleUpdate() {
    downloaded = 0

    try {
      updateInProgress = true
      await update.downloadAndInstall((event) => {
        switch (event.event) {
          case "Started":
            contentLength = event.data.contentLength || NaN
            info(`started downloading ${event.data.contentLength} bytes`)
            break
          case "Progress":
            downloaded += event.data.chunkLength
            break
          case "Finished":
            info("download finished")
            break
        }
      })
      info("update installed")
      await relaunch()
    } catch (e) {
      errorMessage = String(e)
      error("Error updating: " + e)
    } finally {
      updateInProgress = false
    }
  }

  function handleCancel() {
    dialogStore.closeDialog()
    update.close()
  }
</script>

<div class="modal-box">
  {#if updateInProgress}
    <h3 class="text-lg font-bold">{m.update_in_progress()}</h3>
    <progress
      class="progress progress-primary"
      value={contentLength ? downloaded / contentLength : undefined}
      max="1"
    ></progress>
  {:else}
    <h3 class="text-lg font-bold">{m.update_available()}</h3>
    <p class="py-4">{m.update_prompt({ version: update.version })}</p>

    {#if errorMessage}
      <ErrorAlert class="mb-4" message={m.update_failed({ error: errorMessage })} />
    {/if}

    <div class="modal-action">
      <button class="btn btn-neutral" onclick={handleUpdate}>
        {errorMessage ? m.retry_update() : m.update_action()}
      </button>
      <button class="btn btn-error" onclick={handleCancel}>{m.cancel_update()}</button>
    </div>
  {/if}
</div>
