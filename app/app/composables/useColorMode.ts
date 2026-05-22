const STORAGE_KEY = 'panini2026:darkmode'

export const useColorMode = () => {
  const dark = useState<boolean>('colormode:dark', () => false)

  function apply(value: boolean) {
    if (!import.meta.client) return
    document.documentElement.classList.toggle('dark', value)
  }

  function load() {
    if (!import.meta.client) return
    const saved = localStorage.getItem(STORAGE_KEY)
    const value = saved ? saved === 'true' : window.matchMedia('(prefers-color-scheme: dark)').matches
    dark.value = value
    apply(value)
  }

  function toggle() {
    dark.value = !dark.value
    apply(dark.value)
    if (import.meta.client) localStorage.setItem(STORAGE_KEY, String(dark.value))
  }

  return { dark, load, toggle }
}
