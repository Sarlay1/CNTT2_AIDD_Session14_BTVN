# Bàn giao Giặt Là Cô Ba

**Sarlay1 · CNTT2 · 31/12/2026**

## App làm gì

Nhân viên nhập tên, điện thoại, dịch vụ và cân nặng để báo giá, lưu phiếu, tìm khách và chuyển trạng thái. Máy chủ tính lại tiền khi lưu. Doanh thu chỉ ghi nhận khi trả đồ, theo ngày trả thực tế. Phiếu gấp có cùng quy trình xử lý với phiếu thường.

## Cách chạy và kiểm

Dùng Node.js 22.13 trở lên (đã thử 24.18.0). Từ thư mục chứa `package.json`, chạy lần lượt `npm install`, `npm run build`, `npm start`. Mở http://localhost:4310. Nếu đã có dữ liệu, sao lưu trước khi khởi động theo hướng dẫn bên dưới.

Chạy `node --test` ở terminal khác. Các test tự mở máy chủ với `PORT` riêng và `DB_PATH` tạm. Kết quả cuối là **4 đạt, 0 trượt**. Để kiểm tra thủ công, dùng DB thử, nhập cùng một phiếu giặt sấy 5 kg hai lần, lần sau chọn Giặt gấp. Đối chiếu giá và ngày hẹn với bảng bên dưới.

## Sơ đồ

```mermaid
graph TD
  UI["React · App.jsx"] -->|GET /api/orders| API["Node · server.js"]
  UI -->|POST /api/orders| API
  UI -->|POST /api/orders/:id/status| API
  UI -->|GET /api/report| API
  API <-->|SQL| DB[("SQLite · orders")]
  API -->|JSON| UI
  API -->|Tạo phiếu hợp lệ| R[Mới nhận]
  R --> W[Đang giặt]
  R --> C[Đã huỷ]
  W --> A[Chờ trả]
  A --> D[Đã trả]
  D -->|Theo ngày trả thực tế| T[Doanh thu]
```

React gửi dữ liệu nhập, Node kiểm tra và ghi vào bảng `orders`. Sau khi lưu hoặc chuyển trạng thái, React tải lại danh sách và báo cáo. Chuyển sai bước trả HTTP 409. Đã huỷ và Đã trả là hai trạng thái kết thúc.

### Đối chiếu bản gốc

| Nhận định | Cách kiểm tra | Kết quả |
|---|---|---|
| Node phục vụ cả web và API ở 4310 | Mở trang và gọi `GET /api/report` | Đúng, cả hai hiện 1 phiếu đã trả, 45.000 đ |
| Chỉ phiếu mới được huỷ | Xem nút của #4 và #3 trong [ảnh ban đầu](evidence/01-preview.png), so với `server.js` dòng 98–101 | Đúng, #4 có Huỷ, #3 chỉ chuyển sang Chờ trả |
| Phiếu thường hẹn sau hai ngày | Xem [phiếu #5](evidence/02-saved.png) | Đúng, nhận 31/12/2026 và hẹn 02/01/2027 |
| Giá đã lưu nằm trong SQLite | Đọc `id,total` từ bảng `orders` trong `shop.db` và so với danh sách | Đúng, #4 và #5 đều lưu 100.000 đ |

## README cũ sai ở đâu

Các dòng dưới đây thuộc commit gốc `e4b4927`, tra bằng `git show e4b4927:server.js` hoặc thay bằng đường dẫn tương ứng.

| README cũ | Thực tế và bằng chứng |
|---|---|
| `npm run server`, cổng 3000 | Cần build rồi `npm start`, mặc định 4310. Xem `package.json` dòng 5–9, `server.js` dòng 9 và 124–127 |
| Giảm từ 10 kg | Bảng giá và `src/App.jsx` dòng 28 dùng từ 5 kg. Máy chủ dòng 59 chỉ giảm khi trên 5 kg |
| Ba trạng thái, từ đang giặt sang đã trả | Còn Chờ trả và nhánh Đã huỷ. Xem `src/App.jsx` dòng 4–5 và `server.js` dòng 98–101 |
| Xuất CSV cuối tháng | Chỉ có báo cáo JSON theo ngày. Đoạn xuất CSV đã bị chú thích, `server.js` dòng 107–119. Kiểm tra `/api/export` trả 404 |
| Lưu trong data.json | SQLite dùng `DB_PATH` hoặc `shop.db` cạnh máy chủ, `server.js` dòng 10–16. Xoá DB sẽ mất phiếu, bảng trống được thêm dữ liệu mẫu |

## Phiếu lỗi #7

Trên bản gốc, nhập Test 5 kg, số 0900000000, chọn Giặt sấy, nhập 5 kg rồi lưu. Số 7 là mã báo lỗi. Phiếu tái hiện có mã #5.

| Lần thử | Tạm tính | Sau khi lưu | Hẹn trả |
|---|---|---|---|
| Bản gốc | [90.000 đ](evidence/01-preview.png) | [100.000 đ](evidence/02-saved.png) | 02/01/2027 |
| Đã sửa, thường | [90.000 đ](evidence/03-fixed-preview.png) | [90.000 đ](evidence/04-fixed-saved.png) | 02/01/2027 |
| Đã sửa, gấp | [117.000 đ](evidence/05-express-preview.png) | [117.000 đ](evidence/06-express-saved.png) | 31/12/2026 |

Hai nơi tự tính giá với hai điều kiện khác nhau. Đúng 5 kg thì giao diện giảm 10% còn máy chủ vẫn thu đủ. Cả ba dịch vụ đều dùng điều kiện này. Commit `059c235` đổi `> 5` thành `>= 5` trên máy chủ. Chạy lại cùng test API, giữ nguyên các mốc 4,9 / 5 / 5,1 kg.

```text
node --test
✖ discount starts at exactly 5 kg for all services
  100000 !== 90000
ℹ pass 0
ℹ fail 1

node --test
✔ discount starts at exactly 5 kg for all services
ℹ pass 1
ℹ fail 0
```

**Phiếu chị Hạnh #4 vẫn giữ 100.000 đ.** Đề nghị nhân viên đối chiếu số đã báo và số thực thu với cô Ba. Chủ tiệm quyết định giảm khi thu hoặc hoàn 10.000 đ nếu đã thu đủ, ghi nhận điều chỉnh riêng. Không tự sửa hàng loạt lịch sử.

## Yêu cầu đổi giặt gấp

Commit `462cafc` thêm ô Giặt gấp và nhãn GẤP. React và Node dùng chung `src/pricing.js`. Từ 5 kg giảm 10%, sau đó cộng 30% nếu gấp và làm tròn một lần. Test giặt sấy gấp 3 kg đạt 78.000 đ, 5 kg đạt 117.000 đ. API nhận boolean `express`, bỏ qua trường này thì mặc định false, sai kiểu trả 400. Ngày hẹn tính theo lịch máy chủ.

### Nâng cấp và kiểm tra dữ liệu

1. Dừng máy chủ, chép tệp SQLite đang dùng ra nơi an toàn ngoài repo. Lần thử này dùng `../shop-before-express.db`. Hai tệp có cùng SHA-256 `E0BAC8251AD3B6ACAEFC43F75C0B45109946200BD4DA296F65D05D057534097A`.
2. Khi khởi động, máy chủ kiểm tra `PRAGMA table_info(orders)`. Nếu thiếu cột, thêm `express INTEGER NOT NULL DEFAULT 0`. Không tính lại tiền. Giá trị 0 được trả ra JSON thành false.
3. Trước khi ghi phiếu mới, đọc hai bảng theo ID và so sánh từng trường bằng `deepEqual`. Cả 5 phiếu (4 mẫu và 1 thử) khớp, tất cả có cờ 0. Tổng tiền lần lượt 45.000, 60.000, 126.000, 100.000 và 100.000 đ. Sau đó thêm #6 và #7 như bảng ảnh. Test `263311a` lặp lại việc nâng cấp trên DB tạm và kiểm tra thêm phiếu mới.

### Quay lại bản trước

Dừng nhận phiếu và dừng máy chủ. Sao lưu riêng DB hiện tại. Dùng `git switch --detach 059c235`, chạy `npm ci` và `npm run build`. Bản này đọc được bảng có thêm cột nhưng không hiển thị GẤP. Nếu đã có giao dịch mới, giữ DB hiện tại và ghi riêng danh sách phiếu gấp trước khi quay lại. Chỉ phục hồi bản sao cũ vào đúng đường dẫn khi đã đối soát và bảo đảm không mất giao dịch phát sinh. Chạy `npm start`, kiểm tra số phiếu, tiền và ngày hẹn. Để trở lại bản mới, dùng `git switch main`, build lại và khởi động.

## Rủi ro và nợ kỹ thuật

- Review phát hiện API cho phép khối lượng nhiều chữ số thập phân. Với 8,001 kg giặt thường, phép tính số thực cho 108.013 đ thay vì 108.014 đ. Giao diện dùng bước 0,1 kg. Cần thống nhất độ chính xác của cân trước khi thay đổi hợp đồng API.
- DB trống tự thêm bốn phiếu mẫu, có cả doanh thu mẫu. Cần phân biệt dữ liệu mẫu khi triển khai thực tế.
- Danh sách đọc toàn bộ bảng rồi lọc bằng JavaScript. Khi nhiều phiếu, cân nhắc lọc và phân trang bằng SQL. App chưa có đăng nhập, chỉ nên chạy trong môi trường tin cậy.
