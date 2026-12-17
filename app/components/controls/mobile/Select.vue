<template>
  <div class="flex flex-col gap-3 serif">
    <Search v-model="searchString" />
    <div v-if="remoteEnabled && searchString && !pending && !sortedOptions.length">
      {{ $t('controls.select.noResults') }}
    </div>
    <div
      v-for="option in sortedOptions"
      :key="option.value"
      class="flex items-center gap-2 cursor-pointer"
      @click="onToggle(option.value)"
    >
      <div
        class="text-primary w-6 h-6 border flex items-center transition-all"
        :class="{ 'bg-primary-light border-primary': internalModel.includes(option.value) }"
      >
        <Icon
          v-if="internalModel.includes(option.value)"
          class="text-primary w-8 h-8"
          name="check"
        />
      </div>
      <div>
        {{ option.value }} <span class="font-sans font-bold">({{ option.count }})</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Search from '~/components/controls/parts/Search.vue'
import Icon from '~/components/general/Icon.vue'
import { useSelectOptions } from '~/composables/selectOptions'
import { useControls } from '~/composables/controls'

const props = defineProps<{
  name: string
  label: string
  default?: string[]
}>()

const controls = await useControls()
const { model } = controls
const { searchString, sortedOptions, pending, remoteEnabled } = useSelectOptions(props, controls)

const internalModel = computed<string[]>({
  get: () => model[props.name] ?? [],
  set: value => (model[props.name] = value),
})

const onToggle = (value: string) => {
  if (internalModel.value.includes(value)) {
    internalModel.value = internalModel.value.filter(v => v !== value)
  }
  else {
    internalModel.value = [...internalModel.value, value]
  }
}
</script>
