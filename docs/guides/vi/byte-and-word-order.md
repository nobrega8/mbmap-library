# Thứ tự byte và word: khi giá trị 32 bit đọc ra sai

Điện áp đọc ra 1,7 × 10³⁸, bộ đếm điện năng nhảy mỗi lần 65 536, hoặc nhiệt độ là một số âm rất nhỏ. Các thanh ghi đúng; cái sai là thứ tự ghép hai thanh ghi của một giá trị 32 bit.

## Một thanh ghi thì dễ, hai thì không

Một thanh ghi Modbus dài 16 bit, gửi byte cao trước. Chuẩn không nói gì về giá trị dài hơn một thanh ghi, nên mỗi nhà sản xuất tự chọn cách chia số nguyên hoặc float 32 bit ra hai thanh ghi (và giá trị 64 bit ra bốn).

Bốn thứ tự thường được đặt tên theo các byte của giá trị, `A` là byte cao nhất:

| Tên | Thanh ghi 1 | Thanh ghi 2 | Còn gọi là |
|---|---|---|---|
| `ABCD` | A B | C D | big-endian, word cao trước |
| `CDAB` | C D | A B | đảo word, word thấp trước, LSW first |
| `BADC` | B A | D C | đảo byte |
| `DCBA` | D C | B A | little-endian, đảo cả hai |

`ABCD` và `CDAB` bao quát hầu hết thiết bị. `CDAB` phổ biến ở Schneider, Carlo Gavazzi và nhiều đồng hồ Trung Quốc; `ABCD` ở Siemens, Janitza và đa số thiết bị SunSpec.

<mb-byte-order></mb-byte-order>

## Cách tìm thứ tự đúng

1. **Đọc phần định dạng dữ liệu trong tài liệu.** Tìm "word order", "LSW first", "MSW first", "high word first" hoặc "big endian".
2. **Đọc một giá trị đã biết.** Đọc một điện áp lẽ ra khoảng 230 V dưới dạng float theo từng thứ tự. Chỉ một thứ tự cho ra số hợp lý.
3. **Theo dõi một bộ đếm.** Nếu thanh ghi thấp của bộ đếm điện năng tràn sang phần mà công cụ coi là phần cao, hãy đảo word.
4. **Kiểm tra riêng giá trị 64 bit.** Một số thiết bị lưu giá trị 32 bit với word cao trước nhưng giá trị 64 bit theo thứ tự khác.

## Chuỗi ký tự

Văn bản thường là hai ký tự mỗi thanh ghi, ký tự đầu ở byte cao. Một vài thiết bị đặt ký tự đầu ở byte thấp, khiến "EM24" đọc thành "ME42".

## Bản đồ MBMap ghi điều này ra sao

Bản đồ đặt `byte_order` và `word_order` cho cả thiết bị, và từng thanh ghi có thể ghi đè. Trang thiết bị hiển thị thứ tự của mọi giá trị nhiều thanh ghi theo ký hiệu trên (ví dụ `float32 CDAB`), còn bản xuất cho Home Assistant chuyển nó thành tùy chọn `swap:` phù hợp.
