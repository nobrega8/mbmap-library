# Hệ số và đơn vị: khi giá trị lệch mười hoặc một nghìn lần

Thanh ghi được đọc đúng thứ tự mà điện áp vẫn là 2301 thay vì 230,1, hoặc dòng điện là 4560 thay vì 4,56 A. Đa số đồng hồ gửi số nguyên và đợi bạn áp một hệ số cố định.

## Hệ số cố định

Tài liệu viết hệ số theo nhiều cách cùng một nghĩa:

| Tài liệu ghi | Ý nghĩa | Giá trị đọc 2301 |
|---|---|---|
| "resolution 0.1 V", "× 0.1", "unit 0.1 V" | nhân với 0,1 | 230,1 V |
| "Value weight: Volt × 10", "÷ 10" | chia cho 10 | 230,1 V |
| "1 decimal", "format XXX.X" | chia cho 10 | 230,1 V |
| đơn vị là "mA", "mV", "Wh" | số nguyên đã ở đơn vị đó | 2301 mV |

Chú ý cả đơn vị lẫn hệ số: bộ đếm điện năng theo Wh và theo kWh × 0,01 khác nhau mười lần.

## Hệ số do cấu hình quyết định

Một số thiết bị đổi hệ số theo cài đặt: số chữ số thập phân trên màn hình, tỷ số CT hoặc dải điện áp. Khi đó tài liệu có một bảng ("nếu thanh ghi 40018 bằng 2 thì chia cho 100"). Hãy đọc cài đặt đó trước.

<mb-scaling></mb-scaling>

## Thanh ghi hệ số (SunSpec và khác)

Biến tần và đồng hồ SunSpec gửi mỗi giá trị kèm một thanh ghi *scale factor* riêng, là số mũ có dấu của mười. Giá trị là `thanh ghi × 10^scale_factor`: công suất 4523 với hệ số −1 là 452,3 W. Hệ số có thể đổi khi thiết bị đang chạy, nên hãy đọc nó cùng giá trị trong một yêu cầu.

## Float

Giá trị gửi dạng float 32 bit (IEEE 754) không cần hệ số; chúng đã ở đơn vị kỹ thuật. Nếu float trông vô lý, hãy kiểm tra [thứ tự word](byte-and-word-order) trước khi nghĩ đến hệ số.

## Bản đồ MBMap ghi điều này ra sao

Thanh ghi có `scale` (số nhân), `offset` tùy chọn, `unit`, hoặc `scale_factor` nêu tên thanh ghi chứa số mũ của mười. Trang thiết bị và các bản xuất áp dụng chúng, nên con số bạn cấu hình đúng là con số trong tài liệu.
