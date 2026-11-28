import { describe, expect, it } from "vitest";
import {
  MediaType,
  VideoType,
  type MusicVideo,
  type QueueItem,
} from "@/plugins/api/interfaces";
import { queueItemMusicVideo, videoTypeOf, videosOfType } from "./music_video";

const queueItem = (mediaType: MediaType) =>
  ({
    queue_item_id: "q1",
    media_item: { item_id: "7", provider: "library", media_type: mediaType },
  }) as unknown as QueueItem;

describe("queueItemMusicVideo", () => {
  it("returns the music video a queue item plays", () => {
    expect(queueItemMusicVideo(queueItem(MediaType.MUSIC_VIDEO))).toEqual({
      item_id: "7",
      provider: "library",
    });
  });

  it("returns nothing for a track or no item", () => {
    expect(queueItemMusicVideo(queueItem(MediaType.TRACK))).toBeUndefined();
    expect(queueItemMusicVideo(undefined)).toBeUndefined();
  });
});

const video = (item_id: string, video_type?: VideoType) =>
  ({ item_id, video_type }) as unknown as MusicVideo;

describe("videosOfType", () => {
  it("keeps the videos of one type, a missing type being a clip", () => {
    const videos = [
      video("1"),
      video("2", VideoType.CONCERT),
      video("3", VideoType.MUSIC_VIDEO),
    ];
    expect(
      videosOfType(videos, VideoType.MUSIC_VIDEO).map((v) => v.item_id),
    ).toEqual(["1", "3"]);
    expect(
      videosOfType(videos, VideoType.CONCERT).map((v) => v.item_id),
    ).toEqual(["2"]);
    expect(videoTypeOf(video("4"))).toBe(VideoType.MUSIC_VIDEO);
  });
});
