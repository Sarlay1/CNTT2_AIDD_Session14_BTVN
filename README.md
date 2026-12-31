# Giặt Là Cô Ba

Web ghi phiếu giặt, tìm theo tên hoặc số điện thoại, lọc theo trạng thái và xem doanh thu trong ngày.

## Chạy tại máy

Dùng Node.js từ 22.13 và npm. Nếu nâng cấp từ bản cũ, dừng máy chủ và sao lưu `shop.db` (hoặc tệp do `DB_PATH` chỉ định) trước khi khởi động.

```sh
npm install
npm run build
npm start
```

Mở http://localhost:4310. Máy chủ Node phục vụ giao diện từ `dist/` và API. Khi sửa giao diện, build lại hoặc chạy thêm `npm run dev` ở terminal khác (Vite cổng 4311, chuyển tiếp API tới cổng 4310).

- `PORT` đặt cổng máy chủ. `DB_PATH` đặt tệp SQLite, mặc định là `shop.db` cạnh `server.js`. Bảng trống sẽ nhận bốn phiếu mẫu.
- Chạy `node --test` từ thư mục dự án. Test dùng cổng riêng và cơ sở dữ liệu tạm.

## Ghi và trả phiếu

Nhập tên, điện thoại 10 chữ số bắt đầu bằng 0, dịch vụ và khối lượng trên 0 đến 100 kg. Giá mỗi kg là 15.000 đ cho giặt, 20.000 đ cho giặt sấy và 30.000 đ cho giặt ủi.

Từ 5 kg giảm 10%. Chọn **Giặt gấp** để cộng thêm 30% trên tiền sau giảm, làm tròn đến đồng ở cuối. Phiếu **GẤP** hẹn trong ngày, phiếu thường hẹn sau hai ngày. Ví dụ, giặt sấy gấp 3 kg là 78.000 đ, 5 kg là 117.000 đ.

**Mới nhận → Đang giặt → Chờ trả → Đã trả.** Chỉ được huỷ khi mới nhận. Báo cáo cộng tiền phiếu đã trả theo ngày trả thực tế trên máy chủ.

## API

| Phương thức và đường dẫn | Dữ liệu |
|---|---|
| GET `/api/orders` | Lọc tuỳ chọn bằng `q` và `status`, mới nhất trước |
| POST `/api/orders` | JSON gồm `customer`, `phone`, `service` (wash, wash_dry, wash_iron), `weight`, `express` (boolean, mặc định false) |
| POST `/api/orders/:id/status` | JSON có `status` là washing, ready, delivered hoặc cancelled theo luồng trên |
| GET `/api/report` | `date=YYYY-MM-DD` mặc định hôm nay, trả về `date`, `count`, `revenue` |

Phiếu trả về có `express` dạng boolean. Xem [bàn giao và phục hồi dữ liệu](docs/handover.md), [nhật ký giao việc](docs/delegation-log.md) và [ảnh kiểm thử](docs/evidence/).
