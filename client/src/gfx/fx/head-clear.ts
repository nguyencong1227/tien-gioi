/**
 * Nhìn LÊN thì hình đánh phải nằm TRƯỚC mặt nhân vật, tức phía trên đầu, không bị đầu / tóc che (QUYET_DINH_M3 mục 106.4; người dùng: "chiêu chém lên thì chiêu lại ở phía sau đầu").
 * Từ mục 128 độ nâng này là một phần của GỐC ĐÒN `attackOrigin` (`shared/src/hit-shape.ts`): máy chủ xét trúng và client vẽ từ cùng một điểm. Hiệu ứng có hướng dùng thẳng `attackOrigin`;
 * tệp này chỉ còn chuyển tiếp để script và test cũ khỏi đổi đường dẫn.
 */
export { HEAD_CLEAR_FROM, HEAD_CLEAR_FULL, HEAD_CLEAR_MAX, headClear } from "@tien-gioi/shared";
