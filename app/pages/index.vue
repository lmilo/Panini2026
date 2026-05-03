<script setup lang="ts">
const { stickers, loading, activeSection, viewMode, searchQuery, statusFilter, sections, filteredStickers, stats, fetchStickers, toggleTengo, updateRepetidas, exportCSV } = useAlbum()
const achievementsStore = useAchievementsStore()
const { sectionBadgeMap, fetchMatches } = useMatches()
const { dark, toggle: toggleDark } = useColorMode()
const showAchievements = ref(false)
const showBulkImport = ref(false)
const showStats = ref(true)

useAchievementEvents()
await Promise.all([fetchStickers(), fetchMatches()])

function toggleStatus(filter: 'tengo' | 'faltan' | 'repetidas') {
  statusFilter.value = statusFilter.value === filter ? 'all' : filter
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
    <!-- Header -->
    <header class="sticky top-0 z-10 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
      <div class="mx-auto max-w-screen-xl px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
        <div class="flex items-center gap-3">
          <span class="text-2xl">⚽</span>
          <h1 class="text-lg font-bold text-gray-800 dark:text-gray-100">Panini FIFA World Cup 2026</h1>
        </div>

        <div class="flex items-center gap-2 flex-wrap">
          <!-- Dark mode toggle -->
          <button
            class="rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 px-2.5 py-1.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            :title="dark ? 'Modo claro' : 'Modo oscuro'"
            @click="toggleDark"
          >
            {{ dark ? '☀️' : '🌙' }}
          </button>

          <!-- Bulk import button -->
          <button
            class="flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 dark:bg-teal-900/30 dark:border-teal-700 px-3 py-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors"
            @click="showBulkImport = true"
          >
            📥 Importar
          </button>

          <!-- Achievements button -->
          <button
            class="flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 dark:bg-indigo-900/30 dark:border-indigo-700 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors"
            @click="showAchievements = !showAchievements"
          >
            🏆 <span>Logros</span>
            <span class="rounded-full bg-indigo-200 dark:bg-indigo-700 px-1.5 py-0.5 text-xs font-bold text-indigo-800 dark:text-indigo-200">
              {{ achievementsStore.unlockedCount }}/{{ achievementsStore.totalCount }}
            </span>
          </button>

          <div class="flex items-center gap-1 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 p-0.5">
            <button
              class="rounded-md px-3 py-1 text-xs font-semibold transition-colors"
              :class="viewMode === 'grid' ? 'bg-white dark:bg-gray-600 shadow text-gray-800 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'"
              @click="viewMode = 'grid'"
            >Grid</button>
            <button
              class="rounded-md px-3 py-1 text-xs font-semibold transition-colors"
              :class="viewMode === 'table' ? 'bg-white dark:bg-gray-600 shadow text-gray-800 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'"
              @click="viewMode = 'table'"
            >Tabla</button>
          </div>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-screen-xl px-4 py-6 space-y-5">
      <!-- Stats -->
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div class="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 text-center shadow-sm">
          <div class="text-2xl font-bold text-gray-800 dark:text-gray-100">{{ stats.total }}</div>
          <div class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Total láminas</div>
        </div>
        <button
          class="rounded-xl border p-4 text-center shadow-sm transition-all"
          :class="statusFilter === 'tengo' ? 'border-green-500 bg-green-100 dark:bg-green-900/50 ring-2 ring-green-400' : 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/40'"
          @click="toggleStatus('tengo')"
        >
          <div class="text-2xl font-bold text-green-700 dark:text-green-400">{{ stats.tengo }}</div>
          <div class="text-xs text-green-600 dark:text-green-500 mt-0.5">Tengo {{ statusFilter === 'tengo' ? '✓' : '' }}</div>
        </button>
        <button
          class="rounded-xl border p-4 text-center shadow-sm transition-all"
          :class="statusFilter === 'faltan' ? 'border-red-500 bg-red-100 dark:bg-red-900/50 ring-2 ring-red-400' : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40'"
          @click="toggleStatus('faltan')"
        >
          <div class="text-2xl font-bold text-red-700 dark:text-red-400">{{ stats.faltan }}</div>
          <div class="text-xs text-red-600 dark:text-red-500 mt-0.5">Faltan {{ statusFilter === 'faltan' ? '✓' : '' }}</div>
        </button>
        <button
          class="rounded-xl border p-4 text-center shadow-sm transition-all"
          :class="statusFilter === 'repetidas' ? 'border-orange-500 bg-orange-100 dark:bg-orange-900/50 ring-2 ring-orange-400' : 'border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/40'"
          @click="toggleStatus('repetidas')"
        >
          <div class="text-2xl font-bold text-orange-700 dark:text-orange-400">{{ stats.repetidas }}</div>
          <div class="text-xs text-orange-600 dark:text-orange-500 mt-0.5">Repetidas {{ statusFilter === 'repetidas' ? '✓' : '' }}</div>
        </button>
      </div>

      <!-- Progress bar -->
      <div class="rounded-full bg-gray-200 dark:bg-gray-700 h-2.5 overflow-hidden">
        <div
          class="h-full bg-green-500 transition-all duration-300"
          :style="{ width: stats.total > 0 ? `${(stats.tengo / stats.total) * 100}%` : '0%' }"
        />
      </div>
      <p class="text-xs text-center text-gray-500 dark:text-gray-400 -mt-3">
        {{ stats.total > 0 ? ((stats.tengo / stats.total) * 100).toFixed(1) : 0 }}% completado
      </p>

      <!-- Packs + Simulator -->
      <div>
        <button
          class="text-xs text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 flex items-center gap-1 mb-2"
          @click="showStats = !showStats"
        >
          {{ showStats ? '▾' : '▸' }} Estadísticas de colección
        </button>
        <div v-if="showStats" class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <PacksCounter />
          <PackSimulator />
        </div>
      </div>

      <!-- Matches strip -->
      <MatchesStrip />

      <!-- Groups table -->
      <GroupsTable />

      <!-- Search -->
      <div class="relative">
        <span class="absolute inset-y-0 left-3 flex items-center text-gray-400 pointer-events-none">🔍</span>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Buscar por jugador o ID (ej: Messi, MEX1)..."
          class="w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-gray-100 dark:placeholder-gray-400 py-2.5 pl-9 pr-4 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
        <button
          v-if="searchQuery"
          class="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          @click="searchQuery = ''"
        >✕</button>
      </div>

      <!-- Controls row -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <SectionFilter
          :sections="sections"
          :active-section="activeSection"
          :section-badges="sectionBadgeMap"
          @select="activeSection = $event"
        />
        <ExportButtons @export="exportCSV" />
      </div>

      <!-- Loading state -->
      <div v-if="loading" class="flex justify-center py-20">
        <div class="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>

      <!-- Album views -->
      <template v-else>
        <AlbumGrid
          v-if="viewMode === 'grid'"
          :stickers="filteredStickers"
          @toggle-tengo="toggleTengo"
          @update-repetidas="updateRepetidas"
        />
        <AlbumTable
          v-else
          :stickers="filteredStickers"
          @toggle-tengo="toggleTengo"
          @update-repetidas="updateRepetidas"
        />
      </template>
    </main>

    <!-- Achievements side panel -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="translate-x-full opacity-0"
      enter-to-class="translate-x-0 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-x-0 opacity-100"
      leave-to-class="translate-x-full opacity-0"
    >
      <div
        v-if="showAchievements"
        class="fixed inset-y-0 right-0 z-40 w-full max-w-sm overflow-y-auto border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-2xl"
      >
        <button
          class="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-lg"
          @click="showAchievements = false"
        >✕</button>
        <AchievementsList />
      </div>
    </Transition>

    <!-- Overlay when panel is open -->
    <Transition enter-active-class="transition duration-200" enter-from-class="opacity-0" enter-to-class="opacity-100" leave-active-class="transition duration-200" leave-from-class="opacity-100" leave-to-class="opacity-0">
      <div v-if="showAchievements" class="fixed inset-0 z-30 bg-black/20" @click="showAchievements = false" />
    </Transition>

    <!-- Bulk import modal -->
    <BulkImportModal v-if="showBulkImport" @close="showBulkImport = false" />

    <!-- Achievement toast -->
    <AchievementToast />
  </div>
</template>


function toggleStatus(filter: 'tengo' | 'faltan' | 'repetidas') {
  statusFilter.value = statusFilter.value === filter ? 'all' : filter
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="sticky top-0 z-10 border-b border-gray-200 bg-white shadow-sm">
      <div class="mx-auto max-w-screen-xl px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
        <div class="flex items-center gap-3">
          <span class="text-2xl">⚽</span>
          <h1 class="text-lg font-bold text-gray-800">Panini FIFA World Cup 2026</h1>
        </div>

        <!-- View toggle -->
        <div class="flex items-center gap-2">
          <!-- Achievements button -->
          <button
            class="flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
            @click="showAchievements = !showAchievements"
          >
            🏆 <span>Logros</span>
            <span class="rounded-full bg-indigo-200 px-1.5 py-0.5 text-xs font-bold text-indigo-800">
              {{ achievementsStore.unlockedCount }}/{{ achievementsStore.totalCount }}
            </span>
          </button>

          <div class="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-100 p-0.5">
          <button
            class="rounded-md px-3 py-1 text-xs font-semibold transition-colors"
            :class="viewMode === 'grid' ? 'bg-white shadow text-gray-800' : 'text-gray-500 hover:text-gray-700'"
            @click="viewMode = 'grid'"
          >
            Grid
          </button>
          <button
            class="rounded-md px-3 py-1 text-xs font-semibold transition-colors"
            :class="viewMode === 'table' ? 'bg-white shadow text-gray-800' : 'text-gray-500 hover:text-gray-700'"
            @click="viewMode = 'table'"
          >
            Tabla
          </button>
          </div>
        </div>
      </div>
    </header>

    <main class="mx-auto max-w-screen-xl px-4 py-6 space-y-5">
      <!-- Stats -->
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div class="rounded-xl border border-gray-200 bg-white p-4 text-center shadow-sm">
          <div class="text-2xl font-bold text-gray-800">{{ stats.total }}</div>
          <div class="text-xs text-gray-500 mt-0.5">Total láminas</div>
        </div>
        <button
          class="rounded-xl border p-4 text-center shadow-sm transition-all"
          :class="statusFilter === 'tengo' ? 'border-green-500 bg-green-100 ring-2 ring-green-400' : 'border-green-200 bg-green-50 hover:bg-green-100'"
          @click="toggleStatus('tengo')"
        >
          <div class="text-2xl font-bold text-green-700">{{ stats.tengo }}</div>
          <div class="text-xs text-green-600 mt-0.5">Tengo {{ statusFilter === 'tengo' ? '✓' : '' }}</div>
        </button>
        <button
          class="rounded-xl border p-4 text-center shadow-sm transition-all"
          :class="statusFilter === 'faltan' ? 'border-red-500 bg-red-100 ring-2 ring-red-400' : 'border-red-200 bg-red-50 hover:bg-red-100'"
          @click="toggleStatus('faltan')"
        >
          <div class="text-2xl font-bold text-red-700">{{ stats.faltan }}</div>
          <div class="text-xs text-red-600 mt-0.5">Faltan {{ statusFilter === 'faltan' ? '✓' : '' }}</div>
        </button>
        <button
          class="rounded-xl border p-4 text-center shadow-sm transition-all"
          :class="statusFilter === 'repetidas' ? 'border-orange-500 bg-orange-100 ring-2 ring-orange-400' : 'border-orange-200 bg-orange-50 hover:bg-orange-100'"
          @click="toggleStatus('repetidas')"
        >
          <div class="text-2xl font-bold text-orange-700">{{ stats.repetidas }}</div>
          <div class="text-xs text-orange-600 mt-0.5">Repetidas {{ statusFilter === 'repetidas' ? '✓' : '' }}</div>
        </button>
      </div>

      <!-- Progress bar -->
      <div class="rounded-full bg-gray-200 h-2.5 overflow-hidden">
        <div
          class="h-full bg-green-500 transition-all duration-300"
          :style="{ width: stats.total > 0 ? `${(stats.tengo / stats.total) * 100}%` : '0%' }"
        />
      </div>
      <p class="text-xs text-center text-gray-500 -mt-3">
        {{ stats.total > 0 ? ((stats.tengo / stats.total) * 100).toFixed(1) : 0 }}% completado
      </p>

      <!-- Matches strip -->
      <MatchesStrip />

      <!-- Search -->
      <div class="relative">
        <span class="absolute inset-y-0 left-3 flex items-center text-gray-400 pointer-events-none">🔍</span>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Buscar por jugador o ID (ej: Messi, MEX1)..."
          class="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-4 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
        <button
          v-if="searchQuery"
          class="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
          @click="searchQuery = ''"
        >✕</button>
      </div>

      <!-- Controls row -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <SectionFilter
          :sections="sections"
          :active-section="activeSection"
          :section-badges="sectionBadgeMap"
          @select="activeSection = $event"
        />
        <ExportButtons @export="exportCSV" />
      </div>

      <!-- Loading state -->
      <div v-if="loading" class="flex justify-center py-20">
        <div class="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>

      <!-- Album views -->
      <template v-else>
        <AlbumGrid
          v-if="viewMode === 'grid'"
          :stickers="filteredStickers"
          @toggle-tengo="toggleTengo"
          @update-repetidas="updateRepetidas"
        />
        <AlbumTable
          v-else
          :stickers="filteredStickers"
          @toggle-tengo="toggleTengo"
          @update-repetidas="updateRepetidas"
        />
      </template>
    </main>

    <!-- Achievements side panel -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="translate-x-full opacity-0"
      enter-to-class="translate-x-0 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-x-0 opacity-100"
      leave-to-class="translate-x-full opacity-0"
    >
      <div
        v-if="showAchievements"
        class="fixed inset-y-0 right-0 z-40 w-full max-w-sm overflow-y-auto border-l border-gray-200 bg-white p-6 shadow-2xl"
      >
        <button
          class="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-lg"
          @click="showAchievements = false"
        >✕</button>
        <AchievementsList />
      </div>
    </Transition>

    <!-- Overlay when panel is open -->
    <Transition enter-active-class="transition duration-200" enter-from-class="opacity-0" enter-to-class="opacity-100" leave-active-class="transition duration-200" leave-from-class="opacity-100" leave-to-class="opacity-0">
      <div v-if="showAchievements" class="fixed inset-0 z-30 bg-black/20" @click="showAchievements = false" />
    </Transition>

    <!-- Achievement toast -->
    <AchievementToast />
  </div>
</template>
