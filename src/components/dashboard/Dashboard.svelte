<script lang="ts">
  import CourseSelector from "@/components/dashboard/CourseSelector.svelte"
  import InfoSelector from "@/components/dashboard/InfoSelector.svelte"
  import UserSelector from "@/components/dashboard/UsersSelector.svelte"
  import Display from "@/components/display/Display.svelte"
</script>

<div class="flex size-full gap-2">
  <section class="flex w-sm shrink-0 flex-col gap-2">
    <CourseSelector />
    <UserSelector />
    <InfoSelector />
  </section>
  <Display />
</div>
