<template>
  <ItemsListing
    fill-height
    itemtype="musicvideos"
    path="librarymusicvideos"
    :show-provider="false"
    :show-favorites-only-filter="true"
    :show-track-number="false"
    :load-paged-data="loadItems"
    :sort-listing="ListingType.LIBRARY_MUSIC_VIDEOS"
    library-toolbar
    :update-available="updateAvailable"
    :title="$t('music_videos')"
    :show-search-button="true"
    :allow-key-hooks="true"
    :icon="Clapperboard"
    :restore-state="true"
    :total="total"
    :show-provider-filter="true"
    :tool-bar-tabs="typeTabs"
  />
</template>

<script setup lang="ts">
// fork: the videos of the library, with a tab for each type
import ItemsListing, {
  LoadDataParams,
  ToolBarTab,
} from "@/components/ItemsListing.vue";
import { VIDEO_TYPES } from "@/helpers/music_video";
import { onLibrarySyncCompleted } from "@/composables/useLibrarySync";
import { useListingTotal } from "@/composables/useListingTotal";
import api from "@/plugins/api";
import {
  EventMessage,
  EventType,
  ListingType,
  MediaType,
  type VideoType,
} from "@/plugins/api/interfaces";
import { $t } from "@/plugins/i18n";
import { Clapperboard } from "@lucide/vue";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

defineOptions({
  name: "MusicVideos",
});

const updateAvailable = ref<boolean>(false);
const { total, setTotal, loadTotal } = useListingTotal();

onMounted(() => {
  const unsub = api.subscribe(
    EventType.MEDIA_ITEM_ADDED,
    (evt: EventMessage) => {
      if (evt.object_id?.startsWith("library://music_video")) {
        updateAvailable.value = true;
      }
    },
  );
  onBeforeUnmount(unsub);
  // per-item add events are suppressed during provider library syncs
  const unsubSync = onLibrarySyncCompleted(MediaType.MUSIC_VIDEO, () => {
    updateAvailable.value = true;
  });
  onBeforeUnmount(unsubSync);
});

const loadItems = async function (
  params: LoadDataParams,
  videoType?: VideoType,
) {
  updateAvailable.value = false;
  if (!params.offset) setTotals(params, videoType);
  return await api.getLibraryMusicVideos(
    params.favoritesOnly || undefined,
    params.search,
    params.limit,
    params.offset,
    params.sortField,
    params.sortDirection,
    params.provider && params.provider.length > 0 ? params.provider : undefined,
    params.randomSeed,
    videoType,
  );
};

// All, then one tab per type
const typeTabs = computed<ToolBarTab[]>(() => [
  {
    id: "all",
    label: $t("video_types.all"),
    loadPagedData: (params) => loadItems(params),
  },
  ...VIDEO_TYPES.map((videoType) => ({
    id: videoType,
    label: $t(`video_types.${videoType}`),
    loadPagedData: (params: LoadDataParams) => loadItems(params, videoType),
  })),
]);

const setTotals = async function (
  params: LoadDataParams,
  videoType?: VideoType,
) {
  // a provider or type filter has no count endpoint: the results give the total
  if (videoType || (params.provider && params.provider.length > 0)) {
    setTotal(undefined);
    return;
  }
  await loadTotal(
    api.getLibraryMusicVideosCount(params.favoritesOnly || false),
  );
};
</script>
