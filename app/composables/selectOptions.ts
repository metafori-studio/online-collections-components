import type { useControls } from './controls'

interface SelectOption {
  value: string
  count: number
}

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

export function useSelectOptions(
  props: { name: string },
  { controls, options, filterParamsFor }: Awaited<ReturnType<typeof useControls>>,
) {
  const config = useRuntimeConfig()
  const searchString = ref('')
  const remote = ref<SelectOption[] | null>(null)
  const pending = ref(false)
  const endpoint = computed(() => controls[props.name]?.extra?.searchEndpoint)

  watchEffect((onCleanup) => {
    remote.value = null
    pending.value = false
    const url = endpoint.value
    const search = searchString.value.trim()
    if (!url || !search) return

    const query = { ...filterParamsFor(props.name), search }
    const controller = new AbortController()
    pending.value = true
    const timer = setTimeout(async () => {
      try {
        const results = await $fetch<SelectOption[]>(url, {
          baseURL: config.public.APP_URL,
          query,
          signal: controller.signal,
          retry: 0,
        })
        if (!controller.signal.aborted) remote.value = results
      }
      catch {
        // Keep local matches available if the endpoint is unavailable.
      }
      finally {
        if (!controller.signal.aborted) pending.value = false
      }
    }, 250)

    onCleanup(() => {
      clearTimeout(timer)
      controller.abort()
    })
  })

  const sortedOptions = computed<SelectOption[]>(() => {
    if (remote.value) return remote.value
    const local: SelectOption[] = options.value?.[props.name] ?? []
    const search = normalize(searchString.value)
    return search ? local.filter(option => normalize(option.value).includes(search)) : local
  })

  return { searchString, sortedOptions, pending, remoteEnabled: computed(() => !!endpoint.value) }
}
