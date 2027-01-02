import type Phaser from "phaser";

/**
 * Viền tối quanh thân cho quái CÙNG MÀU với nền bản đồ của nó (#3919): bốn bản sao tô một màu của chính khung hình đang vẽ, lệch một điểm về bốn phía, nằm dưới sprite.
 * Không dùng bộ lọc (`preFX`): bản sao cùng texture với sprite nên vẽ chung một lượt, không thêm lượt vẽ hay khung đệm cho GPU điện thoại.
 */
export const QUAI_CHIM_NEN: ReadonlySet<string> = new Set([
  "thach_quy", // Âm Sương: mai xám xanh trên cỏ xám xanh
  "vien_linh", // Linh Viên Sơn: lông xanh lá trên cỏ xanh
  "thuy_thi", // Triều Khư: da xanh xám trên nền xanh xám
  "xa_tram", // Ma Xà Hoang: vảy vàng lục trên cỏ vàng lục
  "ho_au", // Liệt Hổ Hoang: lông cam trên cát cam
]);

export const VIEN_MAU = 0x120c08;
export const VIEN_ALPHA = 0.75;
/** Độ lệch của bốn bản sao (px thế giới = một điểm ảnh của hình quái). */
export const VIEN_LECH: readonly (readonly [number, number])[] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export class VienQuai {
  private readonly ban: Phaser.GameObjects.Image[];
  private hien = true;

  constructor(
    scene: Phaser.Scene,
    root: Phaser.GameObjects.Container,
    private readonly sprite: Phaser.GameObjects.Sprite,
  ) {
    const duoi = root.getIndex(sprite);
    this.ban = VIEN_LECH.map(() =>
      scene.add
        .image(0, 0, sprite.texture.key, sprite.frame.name)
        .setTintFill(VIEN_MAU)
        .setAlpha(VIEN_ALPHA),
    );
    root.addAt(this.ban, duoi);
  }

  /** Chép khung, vị trí, tỉ lệ, chiều lật của sprite; gọi SAU mọi thay đổi của sprite trong khung hình. `bat` = false thì ẩn. */
  sync(bat: boolean): void {
    if (bat !== this.hien) {
      this.hien = bat;
      for (const o of this.ban) o.setVisible(bat);
    }
    if (!bat) return;
    const s = this.sprite;
    for (let i = 0; i < this.ban.length; i++) {
      const o = this.ban[i]!;
      const [dx, dy] = VIEN_LECH[i]!;
      if (o.frame !== s.frame) o.setTexture(s.texture.key, s.frame.name);
      o.setOrigin(s.originX, s.originY)
        .setPosition(s.x + dx, s.y + dy)
        .setScale(s.scaleX, s.scaleY)
        .setFlipX(s.flipX);
      o.rotation = s.rotation;
    }
  }
}
