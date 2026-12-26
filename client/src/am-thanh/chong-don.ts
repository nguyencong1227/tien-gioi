/** Giới hạn số tiếng phát CÙNG LÚC (mục 111.6): quá `MAX_VOICES` thì bỏ tiếng mới; tiếng phụ (của người khác, trúng đòn) chỉ được dùng `MINOR_VOICES` để luôn còn chỗ cho tiếng quan trọng. */
export const MAX_VOICES = 14;
export const MINOR_VOICES = 8;

export class VoiceCap {
  private ends: number[] = [];

  /** Xin một chỗ cho tiếng dài `dur` giây bắt đầu lúc `now`; false = bỏ tiếng này. */
  take(now: number, dur: number, minor = false): boolean {
    this.ends = this.ends.filter((e) => e > now);
    if (this.ends.length >= (minor ? MINOR_VOICES : MAX_VOICES)) return false;
    this.ends.push(now + dur);
    return true;
  }
}

/** Âm lượng theo khoảng cách (px) tới người chơi: trong `near` nghe đủ, xa dần còn `floor`. */
export function distanceVolume(dist: number, near = 220, far = 1000, floor = 0.25): number {
  if (!(dist > near)) return 1;
  if (dist >= far) return floor;
  return 1 - ((dist - near) / (far - near)) * (1 - floor);
}
