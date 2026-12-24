# Mã ngoại lệ Modbus: thiết bị đang nói gì với bạn

Khi thiết bị Modbus hiểu yêu cầu nhưng không thực hiện được, nó trả lời bằng ngoại lệ: mã chức năng với bit cao nhất được bật (`0x83` khi đọc thanh ghi holding thất bại) và một mã một byte.

| Mã | Tên | Nguyên nhân thường gặp | Nên thử |
|---|---|---|---|
| 01 | Illegal function | Thiết bị không hỗ trợ mã chức năng này: đọc thanh ghi đầu vào (04) từ thiết bị chỉ có holding, hoặc ghi bằng 16 vào thiết bị chỉ nhận 06 | Dùng mã chức năng mà tài liệu ghi cho bảng đó |
| 02 | Illegal data address | Địa chỉ không tồn tại, hoặc khối bạn yêu cầu chạm vào khoảng trống | Kiểm tra [độ lệch địa chỉ](modbus-address-off-by-one); đọc ít thanh ghi hơn mỗi lần |
| 03 | Illegal data value | Số lượng quá lớn (hơn 125 thanh ghi) hoặc giá trị ghi ngoài dải | Đọc khối nhỏ hơn; kiểm tra dải cho phép trước khi ghi |
| 04 | Server device failure | Thiết bị lỗi khi đang thực hiện; một số thiết bị dùng mã này cho mọi lệnh ghi bị từ chối hoặc khi đọc khối không được phép | Đọc từng thanh ghi; kiểm tra trạng thái thiết bị |
| 05 | Acknowledge | Đã nhận nhưng cần thời gian (lập trình, lưu) | Chờ rồi đọc lại |
| 06 | Server device busy | Thiết bị đang bận | Thử lại sau |
| 0A | Gateway path unavailable | Gateway không đến được thiết bị phía sau | Kiểm tra phía nối tiếp của gateway và định tuyến |
| 0B | Gateway target failed to respond | Gateway đã chuyển yêu cầu nhưng thiết bị không trả lời | Kiểm tra unit ID, baud rate và dây sau gateway |

<mb-exceptions></mb-exceptions>

## Không có phản hồi thì không phải ngoại lệ

Thiết bị nhận khung sai CRC, sai unit ID hoặc lỗi chẵn lẻ sẽ im lặng: bạn nhận hết thời gian chờ, không phải ngoại lệ. Xem [hết thời gian chờ](modbus-timeout-no-response).

## Khối vắt qua khoảng trống

Nhiều thiết bị từ chối lệnh đọc bao trùm dù chỉ một địa chỉ không dùng, kể cả khi mọi thanh ghi bạn cần đều tồn tại. Nếu đọc 20 thanh ghi bị lỗi 02 nhưng đọc từng cái thì được, hãy tách yêu cầu tại các khoảng trống. Bản đồ có thể ghi số thanh ghi tối đa thiết bị nhận mỗi yêu cầu (`max_read_registers`).
