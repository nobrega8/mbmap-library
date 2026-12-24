# Ghi vào thiết bị Modbus có an toàn không?

Đọc một thanh ghi thì vô hại. Ghi thì làm thay đổi thiết bị, đôi khi theo cách khó hoàn tác.

## Điều gì có thể xảy ra

- **Sai thanh ghi.** [Lệch một địa chỉ](modbus-address-off-by-one) sẽ ghi giá trị của bạn vào cài đặt bên cạnh: tỷ số CT, giới hạn bảo vệ, baud rate.
- **Cài đặt truyền thông.** Ghi unit ID, baud rate hoặc chẵn lẻ sẽ cắt kết nối cho đến khi bạn kết nối lại bằng giá trị mới.
- **Mòn bộ nhớ.** Nhiều thiết bị lưu cài đặt vào flash hoặc EEPROM với số lần ghi giới hạn. Ghi điểm đặt mỗi giây có thể làm mòn trong vài tháng. Một số thiết bị có địa chỉ chỉ ghi vào RAM cho việc ghi thường xuyên.
- **Lệnh có tác dụng ngay.** Chạy/dừng, đóng/cắt máy cắt, xóa bộ đếm điện năng và khôi phục cài đặt gốc diễn ra ngay khi ghi, không hỏi lại.
- **Giá trị ghi dở.** Ghi hai thanh ghi của một giá trị 32 bit bằng hai yêu cầu riêng có thể để lại giá trị lẫn lộn trong chốc lát, hoặc bị từ chối.

<mb-flow name="write"></mb-flow>

## Trước khi ghi

1. Đối chiếu bản đồ với tài liệu của nhà sản xuất, ưu tiên bản đồ *đã kiểm chứng* hoặc *chính thức*.
2. Đọc thanh ghi trước và xác nhận nó chứa đúng thứ bạn mong đợi.
3. Kiểm tra dải cho phép; nhiều thiết bị cắt hoặc từ chối giá trị ngoài dải.
4. Ghi giá trị nhiều thanh ghi trong một yêu cầu (hàm 16).
5. Biết cách khôi phục giá trị cũ.
6. Với thiết bị điều khiển điện hoặc máy móc, hãy thử khi đã cô lập.

## Bản đồ MBMap giúp gì

Thanh ghi có `access` (`R`, `W`, `RW`), và thanh ghi ghi được có thể kèm `write_min` và `write_max`. Mỗi bản đồ có trạng thái cho biết nó đã được thử trên thiết bị, lấy từ tài liệu của nhà sản xuất, hay chưa được kiểm tra. Công cụ nên cảnh báo trước khi ghi vào thiết bị có model không khớp với bản đồ.
