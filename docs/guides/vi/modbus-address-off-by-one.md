# Địa chỉ Modbus: vì sao giá trị đọc ra lệch một thanh ghi

Bạn đọc thanh ghi 40001 và nhận giá trị mà tài liệu ghi cho 40002, hoặc thiết bị trả lời *illegal data address* cho một thanh ghi có trong bảng. Gần như luôn cùng một nguyên nhân: tài liệu và công cụ đếm thanh ghi khác nhau.

## Ba cách viết cùng một thanh ghi

| Tài liệu in | Ý nghĩa | Gửi trên đường truyền |
|---|---|---|
| `40001` (tham chiếu Modicon) | thanh ghi holding số 1, đếm từ 1, với `4` là tiền tố vùng | địa chỉ `0` |
| `1` (số thanh ghi) | thanh ghi holding 1, đếm từ 1 | địa chỉ `0` |
| `0` hoặc `0x0000` (độ lệch) | chính là địa chỉ | địa chỉ `0` |

Khung Modbus luôn mang địa chỉ từ 0 đến 65535. Các tiền tố `4` (holding), `3` (đầu vào), `1` (đầu vào rời rạc) và `0` (coil) không được gửi đi: vùng được chọn bởi mã chức năng (03 cho holding, 04 cho đầu vào, 02 cho đầu vào rời rạc, 01 cho coil). Số còn lại thường đếm từ 1, nên địa chỉ truyền là số đó **trừ một**.

Tham chiếu sáu chữ số như `400001` hay `300013` cũng tương tự: bỏ chữ số đầu và trừ một (`300013` → thanh ghi đầu vào `12`).

<mb-address></mb-address>

## Làm sao biết tài liệu dùng cách nào

- **Địa chỉ hex** (`0x0BB7`, `1004h`) gần như luôn là địa chỉ truyền.
- **Thanh ghi đầu tiên là 40001 hoặc 30001** nghĩa là tham chiếu Modicon: trừ 40001 hoặc 30001.
- **Thanh ghi đầu tiên là 1** thường là đánh số từ 1; là 0 thì là địa chỉ truyền.
- **Tìm ví dụ minh họa.** Nhiều tài liệu có một khung yêu cầu ("read register 40011: 01 03 00 0A 00 01 …"). Hai byte sau mã chức năng là địa chỉ truyền và giải quyết được câu hỏi.
- **Một số tài liệu trộn lẫn**, chẳng hạn cột "register" thập phân lớn hơn cột "address" hex bên cạnh một đơn vị. Hãy tin cột hex và các khung ví dụ.

## Công cụ của bạn cần gì

Công cụ cũng khác nhau. Có cái hỏi địa chỉ truyền, có cái hỏi số thanh ghi đếm từ 1, có cái nhận tham chiếu Modicon rồi bỏ tiền tố. Nếu giá trị bị dịch đúng một thanh ghi (giá trị 32 bit trông như rác, hoặc mọi giá trị dường như thuộc về thanh ghi bên cạnh), hãy thử địa chỉ thấp hơn hoặc cao hơn một đơn vị.

## Bản đồ MBMap ghi điều này ra sao

Mỗi tệp `.mbmap.json` cho biết địa chỉ của nó theo quy ước nào bằng `address_base`: `0` nghĩa là địa chỉ chính là địa chỉ truyền, `1` nghĩa là đếm từ 1 và địa chỉ truyền nhỏ hơn một. Trang thiết bị, bản xuất CSV và bản xuất Home Assistant đều hiện địa chỉ truyền bên cạnh địa chỉ như viết trong bản đồ, nên bạn không phải đoán.
