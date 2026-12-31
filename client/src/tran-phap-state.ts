// Máy chủ của phòng có bật trận pháp không (cờ `TRAN_PHAP`): bật thì lúc vào phòng nó gửi `tranPhapZones`, kể cả danh sách rỗng.
import { TRAN_PHAP, type TranPhapDef } from "@tien-gioi/shared";

let live = false;

/** Đặt `false` mỗi khi đổi phòng, `true` khi nhận `tranPhapZones`. */
export function setTranLive(value: boolean): void {
  live = value;
}

/** Công thức trận bàn thì ẩn khi trận pháp chưa bật: máy chủ từ chối chế. */
export function tranRecipeHidden(
  outputId: string,
  table: readonly TranPhapDef[] = TRAN_PHAP,
): boolean {
  return !live && table.some((t) => t.itemId === outputId);
}
