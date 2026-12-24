# Unit ID Modbus (slave ID): thiết bị nào trả lời

Mỗi yêu cầu Modbus mang một unit ID dài một byte, còn gọi là slave ID, địa chỉ slave hay địa chỉ thiết bị.

## Trên RS-485 (Modbus RTU)

- Mỗi thiết bị trên bus có địa chỉ riêng từ 1 đến 247, đặt trên màn hình, bằng công tắc DIP hoặc trong phần mềm cấu hình.
- Địa chỉ 0 là quảng bá: mọi thiết bị thực hiện lệnh ghi và không thiết bị nào trả lời. Lệnh đọc tới 0 không có hồi đáp.
- Thiết bị đặt địa chỉ khác sẽ bỏ qua hoàn toàn yêu cầu của bạn, nên sai unit ID trông giống thiết bị chết: bạn nhận [hết thời gian chờ](modbus-timeout-no-response), không phải lỗi.

## Trên Modbus TCP

- Thiết bị truy cập trực tiếp bằng IP thường bỏ qua unit ID hoặc đợi giá trị 1. Một số đợi 0 hoặc 255, và vài thiết bị từ chối mọi giá trị khác giá trị đã cấu hình.
- Sau gateway TCP sang RTU, unit ID chọn thiết bị nối tiếp: nó phải khớp địa chỉ RS-485 của thiết bị đó. Bản thân gateway thường trả lời ở 0, 255 hoặc một ID cấu hình sẵn.
- Một số thiết bị có nhiều phần bên trong (biến tần kèm đồng hồ và pin) trả lời bằng unit ID khác nhau cho từng phần.

<mb-gateway></mb-gateway>

## Tìm địa chỉ chưa biết

- Đọc trên màn hình hoặc nhãn của thiết bị.
- Quét: gửi lệnh đọc một thanh ghi phổ biến đến mọi địa chỉ từ 1 đến 247 ở baud rate của thiết bị và ghi lại địa chỉ nào trả lời. Chỉ làm khi chỉ nối thiết bị đó.
- Khôi phục cài đặt gốc; tài liệu cho biết giá trị mặc định (thường là 1).

## Bản đồ MBMap ghi điều này ra sao

Bản đồ đưa ra `unit_id` mặc định của thiết bị (cùng cài đặt nối tiếp và cổng TCP). Giá trị mặc định chỉ là điểm bắt đầu: thiết bị thường được cấu hình lại khi lắp đặt.
