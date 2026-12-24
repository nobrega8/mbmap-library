# Mã chức năng Modbus và các vùng thanh ghi

Mỗi yêu cầu Modbus nêu một mã chức năng. Nó quyết định cả thao tác lẫn vùng của thiết bị mà thao tác tác động.

| Mã | Tên | Vùng | Kích thước |
|---|---|---|---|
| 01 | Read Coils | coil (0x) | bit, đọc/ghi |
| 02 | Read Discrete Inputs | đầu vào rời rạc (1x) | bit, chỉ đọc |
| 03 | Read Holding Registers | thanh ghi holding (4x) | 16 bit, đọc/ghi |
| 04 | Read Input Registers | thanh ghi đầu vào (3x) | 16 bit, chỉ đọc |
| 05 | Write Single Coil | coil | ghi `0xFF00` để bật, `0x0000` để tắt |
| 06 | Write Single Register | thanh ghi holding | một thanh ghi |
| 15 (0x0F) | Write Multiple Coils | coil | nhiều bit |
| 16 (0x10) | Write Multiple Registers | thanh ghi holding | nhiều thanh ghi |
| 17 (0x11) | Report Server ID | — | nhận dạng thiết bị, định dạng do thiết bị quy định |
| 43 / 14 (0x2B/0x0E) | Read Device Identification | — | hãng, mã sản phẩm, phiên bản dạng văn bản |

## Holding hay đầu vào?

Bảng trong tài liệu hoặc tiền tố địa chỉ cho bạn biết: `3xxxx` đọc bằng 04, `4xxxx` bằng 03. Một số thiết bị trả lời cả hai chức năng với cùng dữ liệu; số khác từ chối chức năng sai bằng ngoại lệ 01 (illegal function). Nếu tài liệu không ghi tiền tố hay chức năng, thử 03 trước.

## Ghi

- Giá trị 32 bit cần hai thanh ghi ghi cùng lúc bằng 16; ghi từng nửa bằng 06 có thể khiến thiết bị giữ giá trị lẫn lộn, hoặc bị từ chối.
- Một số thiết bị chỉ nhận 06, số khác chỉ nhận 16. Danh sách chức năng được hỗ trợ trong tài liệu sẽ trả lời.
- Coil ghi bằng 05 phải mang đúng `0xFF00` hoặc `0x0000`.

## Bản đồ MBMap ghi điều này ra sao

Mỗi thanh ghi có `area` (`coil`, `discrete`, `input`, `holding`) và `access` (`R`, `W`, `RW`); công cụ chọn chức năng từ đó. Bản đồ cũng có thể mô tả các hàm nhận dạng 17 và 43 để công cụ kiểm tra nó đang nói chuyện với thiết bị nào.
