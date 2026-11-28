/** Helpers for the music videos of the fork. */
import type { MusicVideoRef } from "@/composables/useMusicVideoSource";
import {
  MediaType,
  VideoType,
  type MusicVideo,
  type QueueItem,
} from "@/plugins/api/interfaces";

/**
 * The music video a queue item plays, or undefined when it plays something else.
 *
 * @param queueItem - The queue item, usually the current one.
 */
export function queueItemMusicVideo(
  queueItem?: QueueItem | null,
): MusicVideoRef | undefined {
  const mediaItem = queueItem?.media_item;
  if (mediaItem?.media_type !== MediaType.MUSIC_VIDEO) return undefined;
  return { item_id: mediaItem.item_id, provider: mediaItem.provider };
}

/** The video types in the order the pages list them. */
export const VIDEO_TYPES: readonly VideoType[] = [
  VideoType.MUSIC_VIDEO,
  VideoType.CONCERT,
  VideoType.DOCUMENTARY,
  VideoType.INTERVIEW,
];

/**
 * The type of a video, a clip when the server sends none.
 *
 * @param video - The video.
 */
export function videoTypeOf(video: MusicVideo): VideoType {
  return video.video_type ?? VideoType.MUSIC_VIDEO;
}

/**
 * The videos of one type, in their order.
 *
 * @param videos - The videos.
 * @param type - The type to keep.
 */
export function videosOfType(
  videos: MusicVideo[],
  type: VideoType,
): MusicVideo[] {
  return videos.filter((video) => videoTypeOf(video) === type);
}
