# Cách tìm bản đồ thanh ghi Modbus của một thiết bị

Bản đồ thanh ghi (còn gọi là bảng Modbus, danh sách điểm, bản đồ bộ nhớ hay giao thức truyền thông) hiếm khi có trong tờ hướng dẫn lắp đặt. Nơi nên tìm:

1. **Tìm trong thư viện này** theo model, mã model hoặc tên gọi khác. Mỗi bản đồ đều dẫn đến tài liệu mà nó được viết từ đó.
2. **Khu tải xuống của nhà sản xuất.** Tìm "communication protocol", "Modbus protocol", "Modbus register map", "Modbus table" hoặc "point map" kèm tên model. Thường đó là một tệp PDF riêng, không nằm trong sách hướng dẫn sử dụng.
3. **Sách hướng dẫn đầy đủ.** Nhiều sách có bảng này ở một chương gần cuối ("Communication", "Modbus", "Appendix B").
4. **Phần mềm cấu hình.** Một số hãng kèm bản đồ trong phần mềm hoặc dưới dạng tệp Excel bên cạnh.
5. **Tài liệu của dòng sản phẩm.** Một model thường dùng chung bản đồ với cả dòng ("EM24 DIN", "PM5000 series"). Hãy chắc rằng tài liệu dòng có bao gồm biến thể của bạn.
6. **Hỏi bộ phận hỗ trợ của nhà sản xuất.** Một số bản đồ chỉ gửi khi được yêu cầu, đôi khi kèm NDA; hãy kiểm tra xem bạn có được chia sẻ không trước khi công bố bản đồ viết từ đó.
7. **Phần tích hợp của dự án khác.** Cấu hình Home Assistant, openHAB, Node-RED và EVCC thường có danh sách thanh ghi dùng được, nhưng hãy đối chiếu với tài liệu.

<mb-flow name="find"></mb-flow>

## Cần đọc gì trong đó

- **Quy ước đánh địa chỉ** (địa chỉ truyền, đếm từ 1 hoặc Modicon). Xem [địa chỉ](modbus-address-off-by-one).
- **Kiểu dữ liệu**, **thứ tự word** và **hệ số** của từng giá trị. Xem [thứ tự byte và word](byte-and-word-order) và [hệ số](scaling-and-units).
- **Các mã chức năng được hỗ trợ** và số thanh ghi tối đa mỗi yêu cầu.
- **Cài đặt nối tiếp mặc định** và unit ID.

## Không có trong thư viện?

[Yêu cầu bản đồ](https://github.com/nobrega8/mbmap-library/issues/new/choose) kèm đường dẫn đến tài liệu, hoặc tự viết: định dạng là JSON thuần và [đặc tả](/spec) giải thích mọi khóa.
