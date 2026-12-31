# Nhật ký giao việc

**CNTT2 · Sarlay1 · 31/12/2026**

Thực hiện bằng Codex trong thư mục giải nén có sẵn lịch sử Git. Người dùng duyệt kế hoạch ở bước 5. Các thao tác chạy lệnh, điều khiển trình duyệt, chụp ảnh và đối chiếu dưới đây do Codex thực hiện. Review dùng hội thoại độc lập, chỉ đọc.

| STT | Lời giao (tóm tắt) | Agent làm gì | Cách kiểm | Quyết định và lý do | Commit |
|---|---|---|---|---|---|
| 1 | Đọc app trước khi sửa | Đọc React, Node, SQLite, giải thích các trạng thái và vẽ Mermaid | Chạy app gốc, xem báo cáo 45.000 đ, nút huỷ, ngày hẹn và bảng orders | Nhận kết quả đối chiếu, ghi vào [bàn giao](handover.md) | Mốc gốc `e4b4927` |
| 2 | Soát README | So lệnh chạy, cổng, ngưỡng giảm, trạng thái, CSV và tệp dữ liệu | Đọc scripts, đường dẫn API, điều kiện tính tiền và cấu hình DB | Thay thông tin sai, giữ bằng chứng theo dòng ở bản gốc | Commit tài liệu |
| 3 | Tái hiện #7 trước khi sửa | Nhập 5 kg giặt sấy trên web, chụp [trước](evidence/01-preview.png) và [sau](evidence/02-saved.png), viết test POST | Test trượt với 100000 khác 90000 | Nhận vì khớp cả số tiền và mốc cân trong phiếu báo | `059c235` |
| 4 | Sửa riêng lỗi | Đổi điều kiện máy chủ thành từ 5 kg | Chạy lại test không sửa test, 1 đạt, 0 trượt | Nhận. Giữ nguyên giá lịch sử theo yêu cầu chủ tiệm | `059c235` |
| 5 | Lập kế hoạch và đợi duyệt | Đề xuất sao lưu, thêm cột mặc định 0, dùng chung hàm giá, thêm ô chọn và nhãn | Người dùng trả lời “Duyệt, triển khai theo kế hoạch” | Dừng server, chép shop.db ra ngoài Git và so SHA-256 trước khi chạy bản mới | Trước `462cafc` |
| 6 | Triển khai giặt gấp | Cập nhật UI, API, ngày hẹn và SQLite | So 5 phiếu cũ, chạy 3 test, chụp [phiếu thường](evidence/04-fixed-saved.png) và [phiếu gấp](evidence/06-express-saved.png) | Nhận vì tiền và ngày hẹn khớp, dữ liệu cũ nguyên vẹn | `462cafc` |
| 7 | Review hai thay đổi từ e4b4927, chỉ báo cáo | Agent độc lập nêu thiếu test nâng cấp và sai số 1 đ khi nhập 8,001 kg qua API | Kiểm tra lại DB khởi tạo trong test và gọi calculateTotal với dịch vụ wash | Bổ sung test nâng cấp vì cần bảo vệ dữ liệu. Ghi sai số vào rủi ro do chưa có quy định độ chính xác ngoài bước nhập của web | `263311a` |
| 8 | Hoàn thành bàn giao | Cập nhật README, sơ đồ, kết quả đỏ/xanh, cách phục hồi và nhật ký | Kiểm tra 4 test đạt và liên kết tới 6 ảnh | Giữ tài liệu, loại bản sao DB, thư mục build và các gói cài đặt khỏi Git | Commit tài liệu |
