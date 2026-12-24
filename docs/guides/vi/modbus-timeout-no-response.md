# Modbus hết thời gian chờ: thiết bị không trả lời

Hết thời gian chờ nghĩa là không có gì trở về mà công cụ chấp nhận được. Hãy đi qua danh sách từ tầng thấp nhất lên.

<mb-flow name="timeout"></mb-flow>

## Modbus RTU (RS-485)

1. **Dây.** A và B (hoặc D+ và D−, hoặc + và −) không được mọi hãng đặt tên giống nhau. Nếu không có gì trả lời, đảo hai dây: không gây hại.
2. **Mass chung.** Nối dây mass tín hiệu (GND, C, 0 V) nếu thiết bị có; cáp dài không có nó gây lỗi chập chờn.
3. **Điện trở đầu cuối.** Đặt điện trở 120 Ω ở hai đầu bus, không phải ở mọi thiết bị. Cáp ngắn trên bàn thường chạy được không cần nó.
4. **Cài đặt nối tiếp.** Baud rate, bit dữ liệu, chẵn lẻ và bit dừng phải khớp chính xác. Mặc định nhà máy phổ biến là 9600 hoặc 19200 baud, 8 bit dữ liệu, chẵn hoặc không chẵn lẻ. Sai chẵn lẻ thì im lặng.
5. **Unit ID.** Mỗi thiết bị trên bus cần địa chỉ riêng, 1 đến 247. Thiết bị đặt là 1 không trả lời yêu cầu cho 2. Xem [unit ID](modbus-unit-id-slave-id).
6. **Một master.** Hai master trên cùng bus (PLC và laptop) sẽ va chạm.
7. **Chiều của bộ chuyển đổi.** Bộ chuyển USB–RS-485 rẻ đôi khi đổi chiều quá chậm ở baud cao. Thử tốc độ thấp hơn.

## Modbus TCP

1. **Kết nối được tới thiết bị trước đã.** `ping` nó và kiểm tra cổng 502 đang mở.
2. **Giới hạn kết nối.** Nhiều thiết bị chỉ nhận vài kết nối TCP. Công cụ để kết nối mở có thể chặn công cụ khác cho đến khi thiết bị tự ngắt.
3. **Unit ID qua gateway.** Sau gateway TCP sang RTU, unit ID chọn thiết bị nối tiếp và phải khớp địa chỉ của nó; một số gateway cần 0 hoặc 255 cho chính mình.
4. **Modbus TCP đã bật chưa?** Một số thiết bị xuất xưởng ở trạng thái tắt, hoặc chỉ trả lời trên cổng khác.

## Thiết bị trả lời yêu cầu này nhưng không trả lời yêu cầu khác

- Yêu cầu quá lớn, hoặc bao trùm khoảng trống trong bảng thanh ghi, có thể bị trả ngoại lệ hoặc bị bỏ qua. Đọc khối nhỏ hơn.
- Một số thiết bị cần nghỉ giữa các yêu cầu (3,5 ký tự trên RTU, lâu hơn với thiết bị chậm). Tăng chu kỳ quét.
- Một số chỉ trả lời sau vài chục hoặc vài trăm mili giây; hãy tăng thời gian chờ phản hồi trước tiên.
