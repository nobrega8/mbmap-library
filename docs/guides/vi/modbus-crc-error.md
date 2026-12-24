# Lỗi CRC Modbus trên RS-485

Lỗi CRC nghĩa là khung đã đến nhưng tổng kiểm tra không khớp: có byte bị đổi hoặc mất trên đường. Khác với sai địa chỉ, nó chỉ ra vấn đề ở đường truyền vật lý hoặc định thời.

## Nguyên nhân thường gặp

- **Nhiễu.** Cáp không chống nhiễu đi cạnh cáp động lực hoặc biến tần. Dùng cáp xoắn đôi có chống nhiễu, nối đất lớp chắn ở một đầu.
- **Thiếu hoặc thừa điện trở đầu cuối.** Một điện trở 120 Ω ở mỗi đầu bus; không có ở giữa.
- **Không có phân cực (bias).** Bus rảnh không có điện trở bias sẽ trôi nổi, byte đầu của khung có thể bị đọc sai. Nhiều bộ chuyển đổi và master có tùy chọn bias.
- **Rẽ nhánh và đấu hình sao.** RS-485 cần một đường đi từ thiết bị này sang thiết bị kia, không phân nhánh.
- **Baud rate hơi lệch** ở bộ chuyển đổi rẻ hoặc tốc độ cao. Thử baud rate thấp hơn.
- **Các khung dính nhau.** Nếu master gửi yêu cầu tiếp theo trước khi bus yên 3,5 ký tự, thiết bị thấy một khung dài bị hỏng. Tăng khoảng cách giữa các yêu cầu.
- **Hai master**, hoặc hai thiết bị cùng địa chỉ.

<mb-crc></mb-crc>

## Các bước

1. Giảm baud rate và xem lỗi có hết không.
2. Thử với một thiết bị và cáp ngắn. Nếu chạy được thì lỗi ở bus, không phải thiết bị.
3. Kiểm tra đầu cuối khi đã tắt nguồn: điện trở giữa A và B phải khoảng 60 Ω khi có đủ hai điện trở đầu cuối.
4. Thêm bias nếu master hoặc bộ chuyển đổi hỗ trợ.
5. Tăng chu kỳ quét và thời gian chờ.

Thỉnh thoảng có lỗi CRC trên bus công nghiệp dài là bình thường; công cụ nên thử lại. Lỗi ở hầu hết các khung thì không bình thường.
