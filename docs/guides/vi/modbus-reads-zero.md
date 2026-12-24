# Thanh ghi Modbus đọc ra 0, 0xFFFF hoặc 0x8000

Yêu cầu thành công nhưng giá trị vô nghĩa. Trước khi nghi ngờ thiết bị, hãy xem nó đang muốn nói gì.

## Lý do thường gặp

- **Sai vùng.** Cùng một địa chỉ có thể vừa là thanh ghi đầu vào vừa là holding với nội dung khác nhau. Đọc holding khi giá trị nằm ở đầu vào có thể ra toàn số 0. Xem [mã chức năng](modbus-function-codes).
- **Lệch một.** Đọc nửa sau của giá trị 32 bit thay vì nửa đầu thường ra 0 khi giá trị nhỏ. Xem [địa chỉ](modbus-address-off-by-one).
- **Không được hiện thực.** Nhiều thiết bị trả lời lệnh đọc thanh ghi không dùng bằng 0, 0xFFFF, 0x7FFF hoặc 0x8000 thay vì ngoại lệ. Thiết bị SunSpec dùng 0x8000 (−32768) cho "not implemented" ở trường có dấu và 0xFFFF ở trường không dấu.
- **Không được đo.** Dòng trung tính trên đấu nối ba dây, pha không đấu, hoặc đầu cảm biến không cắm gì sẽ đọc ra 0 hoặc một giá trị đánh dấu cố định.
- **Chưa sẵn sàng.** Một số thiết bị trả về số 0 vài giây sau khi cấp nguồn, hoặc cho đến khi xong chu kỳ đo đầu tiên.
- **Khác biệt giữa các model.** Thanh ghi có trong tài liệu dòng có thể chỉ tồn tại ở vài model: các model khác trả về 0.
- **Hệ số quá thô.** Dòng nhỏ với hệ số 1 A đọc ra 0.

<mb-scaling></mb-scaling>

## Bản đồ MBMap ghi điều này ra sao

Bản đồ có thể liệt kê `sentinels`, các giá trị có nghĩa "không có" cho từng kiểu, để công cụ hiển thị là thiếu thay vì là số đo. Mô tả thanh ghi ghi chú model hoặc cách đấu dây mà giá trị cần.
