# Modbus RTU, Modbus TCP và RS-485

Ba cái tên thường bị lẫn lộn.

| | Modbus RTU | Modbus TCP |
|---|---|---|
| Môi trường | đường nối tiếp, gần như luôn là RS-485 (đôi khi RS-232) | Ethernet hoặc Wi-Fi |
| Định địa chỉ | unit ID 1–247 trên bus | địa chỉ IP và cổng (502), cộng unit ID |
| Kiểm lỗi | CRC-16 trong mỗi khung | kiểm tra của TCP; không CRC |
| Phân khung | khoảng lặng 3,5 ký tự giữa các khung | header 7 byte (MBAP) có độ dài |
| Số thiết bị mỗi đường | tối đa 32 unit load mỗi đoạn (nhiều hơn với bộ thu phát tải thấp), một master | nhiều client mỗi thiết bị, giới hạn bởi thiết bị |
| Tốc độ thường gặp | 9600–115200 baud | 10/100 Mbit/s, giới hạn bởi thiết bị |

**RS-485** chỉ là lớp điện: hai dây, tín hiệu vi sai, một bus. Modbus RTU chạy trên nó, và các giao thức khác cũng vậy (BACnet MS/TP, DMX, M-Bus qua bộ chuyển RS-485).

**Modbus ASCII** gửi cùng các yêu cầu dưới dạng văn bản hex đọc được; ngày nay hiếm gặp.

<mb-adu></mb-adu>

## Cùng các thanh ghi

Bản đồ thanh ghi giống nhau bất kể đường truyền: thiết bị hỗ trợ cả hai trả lời với cùng địa chỉ, kiểu và hệ số. Cái thay đổi là cách bạn kết nối: cài đặt nối tiếp và unit ID với RTU, địa chỉ IP và cổng với TCP.

## Gateway

Gateway Modbus TCP sang RTU cho phép công cụ Ethernet truy cập thiết bị nối tiếp. Unit ID của yêu cầu TCP chọn thiết bị ở phía nối tiếp. Gateway thêm thời gian chờ riêng; nếu thiết bị phía sau không trả lời, hãy kiểm tra cài đặt nối tiếp trên gateway trước.

## Bản đồ MBMap ghi điều này ra sao

Bản đồ cho biết thiết bị hỗ trợ đường truyền nào (`protocol`: `rtu`, `tcp` hoặc cả hai) và giá trị mặc định (`baudrate`, `parity`, `databits`, `stopbits`, `port`, `unit_id`).
