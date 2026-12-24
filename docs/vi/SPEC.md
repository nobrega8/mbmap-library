# `.mbmap` — định dạng Modbus Map, phiên bản 2

Tệp `.mbmap.json` mô tả bản đồ thanh ghi Modbus của một model thiết bị: ai sản xuất, giao tiếp với nó thế nào và mỗi thanh ghi nghĩa là gì. Đó là một tài liệu JSON, nên ngôn ngữ nào cũng đọc được bằng bộ phân tích JSON chuẩn, và một [JSON Schema](schema/mbmap-2.schema.json) mô tả cấu trúc của nó.

Các từ khóa **MUST** (bắt buộc), **SHOULD** (nên) và **MAY** (có thể) được dùng theo [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119).

## 1. Ví dụ

```json
{
  "$schema": "https://raw.githubusercontent.com/nobrega8/mbmap-library/main/schema/mbmap-2.schema.json",
  "mbmap": 2,
  "vendor": "Example Corp",
  "model": "EM-100",
  "description": "Single-phase energy meter",
  "protocol": "rtu",
  "unit_id": 1,
  "baudrate": 9600,
  "parity": "E",
  "stopbits": 1,
  "byte_order": "big",
  "word_order": "big",
  "address_base": 0,
  "enums": {
    "relay": {"0": "Open", "1": "Closed"}
  },
  "registers": [
    {"name": "Voltage", "group": "Measurements", "area": "input", "address": 0, "type": "float32", "unit": "V", "description": "RMS voltage"},
    {"name": "Current", "group": "Measurements", "area": "input", "address": 6, "type": "float32", "unit": "A", "description": "RMS current"},
    {"name": "Active energy", "group": "Energy", "area": "holding", "address": 256, "type": "uint32", "scale": 0.01, "unit": "kWh", "word_order": "little"},
    {"name": "Relay state", "group": "Status", "area": "holding", "address": 512, "type": "bool", "bit": 3, "enum": "relay", "description": "Bit 3 of the status word"},
    {"name": "Reset energy", "group": "Commands", "area": "coil", "address": 0, "type": "bool", "access": "W", "description": "Write 1 to reset counters"},
    {"name": "Serial number", "group": "Info", "area": "holding", "address": 1024, "type": "string", "length": 8, "description": "16 ASCII characters"}
  ]
}
```

Ví dụ đầy đủ nằm ở [examples/example-corp/em-100.mbmap.json](examples/example-corp/em-100.mbmap.json).

## 2. Tệp

- Một bản đồ là một đối tượng JSON ([RFC 8259](https://www.rfc-editor.org/rfc/rfc8259)), mã hóa UTF-8. Trình đọc **MUST** chấp nhận và bỏ qua BOM ở đầu. Trình ghi **SHOULD NOT** ghi BOM.
- Tên tệp kết thúc bằng `.mbmap.json`.
- Bản đồ viết bằng ngôn ngữ khác tiếng Anh có thẻ ngôn ngữ đứng trước tên tệp, chữ thường: ISO 639-1, cộng thêm vùng ISO 3166-1 khi phương ngữ quan trọng (`pt-br-st9250r.mbmap.json` cho bản tiếng Anh `st9250r.mbmap.json`). Chỉ văn bản tự do được dịch; mọi khóa và giá trị mà công cụ đọc giữ nguyên. Xem [CONTRIBUTING.md](CONTRIBUTING.md#maps-in-other-languages).
- Một đối tượng **MUST NOT** lặp lại khóa. Các bộ phân tích JSON xử lý khóa trùng khác nhau, nên tệp có khóa trùng là không hợp lệ.
- Chuỗi được dùng đúng như đã viết: không cắt khoảng trắng, và giá trị liệt kê phân biệt hoa thường (`"holding"`, không phải `"Holding"`).
- JSON `null` không phải giá trị hợp lệ cho bất kỳ khóa nào; hãy bỏ khóa đó đi.
- JSON không có chú thích. Ghi chú về cả tệp đặt trong `notes`, ghi chú về một thanh ghi đặt trong `comment` của nó. Cả hai là văn bản tự do mà công cụ **MAY** hiển thị và **MUST NOT** diễn giải.
- Trình ghi **SHOULD** dùng bố cục như §1: thụt lề hai dấu cách, mỗi thanh ghi và mỗi bảng `enums`/`sentinels` một dòng, để thay đổi một thanh ghi chỉ là khác biệt một dòng.
- `$schema` là tùy chọn và trỏ trình soạn thảo tới JSON Schema. Trình đọc **MUST** bỏ qua nó.

### 2.1 Số nguyên

Ở chỗ giá trị là **số nguyên**, nó **MAY** được viết là số nguyên JSON (`1040`) hoặc chuỗi chứa số nguyên thập phân hay hex `0x` (`"0x0410"`). Chuỗi giữ cách viết hex mà tài liệu dùng cho địa chỉ và mã định danh, và mang được giá trị 64 bit mà không phải bộ phân tích JSON nào cũng đọc chính xác dưới dạng số (lớn hơn 2^53). Khóa của bảng `enums` và `sentinels` luôn là chuỗi, theo hai dạng đó.

### 2.2 Bảng

Một **bảng** ánh xạ giá trị thô sang nhãn: đối tượng có khóa là số nguyên viết dưới dạng chuỗi (§2.1) và giá trị là nhãn không rỗng, ví dụ `{"0": "Stopped", "1": "Idle", "0xFFFF": "Unimplemented"}`. Bảng có ít nhất một mục, và hai khóa **MUST NOT** chỉ cùng một giá trị (`"1"` và `"0x1"`).

## 3. Các khóa cấp cao nhất

`mbmap`, `vendor`, `model` và `registers` là bắt buộc. Mọi khóa khác là tùy chọn; khi thiếu thì dùng giá trị mặc định.

| Khóa | Kiểu JSON | Mặc định | Ý nghĩa |
|---|---|---|---|
| `mbmap` | số nguyên `2` | | Phiên bản định dạng (§3.1, §8) |
| `vendor` | chuỗi không rỗng | | Nhà sản xuất |
| `model` | chuỗi không rỗng | | Model hoặc dòng model, như hiển thị cho người dùng |
| `models` | mảng chuỗi không rỗng | `[model]` | Mọi tên hoặc mã model mà bản đồ áp dụng (§3.2) |
| `vendor_website` | chuỗi: tên miền hoặc URL `http(s)://` | | Trang web của nhà sản xuất, ví dụ `se.com` hoặc `https://www.se.com` |
| `description` | chuỗi | | Mô tả ngắn |
| `revision` | số nguyên ≥ 1 | | Bản sửa đổi của nội dung bản đồ (§3.1) |
| `revised` | chuỗi `YYYY-MM-DD` | | Ngày của bản sửa đổi đó |
| `firmware` | chuỗi | | Văn bản tự do về firmware mà bản đồ áp dụng |
| `firmware_min` | chuỗi phiên bản (§3.2) | | Firmware cũ nhất mà bản đồ áp dụng |
| `firmware_max` | chuỗi phiên bản (§3.2) | | Firmware mới nhất mà bản đồ áp dụng |
| `source` | chuỗi | | Tóm tắt tự do về nguồn gốc bản đồ |
| `sources` | mảng đối tượng nguồn | | Tài liệu dùng để dựng hoặc kiểm tra bản đồ (§3.3) |
| `notes` | mảng chuỗi | | Ghi chú tự do về tệp |
| `protocol` | `"tcp"`, `"rtu"`, `"tcp+rtu"` | `"tcp+rtu"` | Các đường truyền thiết bị hỗ trợ |
| `unit_id` | số nguyên `0`–`255` | `1` | Unit / slave id mặc định |
| `port` | số nguyên `1`–`65535` | `502` | Cổng TCP mặc định |
| `baudrate` | số nguyên | `9600` | Baud rate RTU mặc định |
| `parity` | `"N"`, `"E"`, `"O"` | `"E"` | Chẵn lẻ RTU mặc định |
| `databits` | `7`, `8` | `8` | Số bit dữ liệu RTU mặc định |
| `stopbits` | `1`, `2` | `1` | Số bit dừng RTU mặc định |
| `byte_order` | `"big"`, `"little"` | `"big"` | Thứ tự byte mặc định trong mỗi thanh ghi (§6) |
| `word_order` | `"big"`, `"little"` | `"big"` | Thứ tự mặc định của các thanh ghi trong giá trị nhiều thanh ghi (§6) |
| `address_base` | `0`, `1` | `0` | `address` đánh số từ 0 hay từ 1 (§5) |
| `max_read_registers` | số nguyên `1`–`125` | `125` | Khối lớn nhất thiết bị nhận mỗi lần đọc (FC03/04) |
| `max_read_bits` | số nguyên `1`–`2000` | `2000` | Khối lớn nhất thiết bị nhận mỗi lần đọc (FC01/02) |
| `enums` | đối tượng: tên → bảng | | Bảng chuyển đổi có tên (§4.1). Tên dùng `a`–`z`, `0`–`9` và `_` |
| `sentinels` | đối tượng: kiểu → bảng | | Giá trị thô dành riêng theo từng kiểu số nguyên (§4.2) |
| `identify` | đối tượng | | Cách đọc nhận dạng thiết bị bằng Report Slave ID (FC17) hoặc Read Device Identification (FC43) (§4.8) |
| `function_reads` | mảng đối tượng đọc hàm | | Các lệnh đọc dùng mã chức năng ngoài bốn vùng dữ liệu (§4.11) |
| `registers` | mảng đối tượng thanh ghi | | Các thanh ghi (§4) |

Giá trị kết nối là **mặc định**: người dùng vẫn đổi được khi kết nối.

### 3.1 Phiên bản định dạng và bản sửa đổi của bản đồ

Hai con số mô tả một bản đồ, và chúng thay đổi vì những lý do khác nhau:

- **`mbmap`, phiên bản định dạng**, cho biết tệp tuân theo phiên bản nào của đặc tả này, để trình đọc biết mình có đọc được không (§8). Nó giống nhau cho mọi bản đồ viết theo đặc tả này và chỉ đổi khi định dạng đổi.
- **`revision`, bản sửa đổi của bản đồ**, cho biết tệp là ấn bản nào của nội dung bản đồ. Nó bắt đầu từ `1` và **SHOULD** tăng thêm một với mỗi thay đổi được công bố ảnh hưởng tới cách đọc hoặc ghi thiết bị: một thanh ghi, một giá trị kết nối mặc định, một bảng, một dải firmware hay một model. Nó **MAY** giữ nguyên nếu chỉ đổi văn bản tự do (`description`, `notes`, `comment`, `source`). `revised` ghi ngày của thay đổi đó.

Công cụ có hai bản của cùng một bản đồ (cùng `vendor` và `model`) **SHOULD** coi bản có `revision` cao hơn là mới hơn, và **MAY** đề nghị người dùng dùng bản mới. Bản đồ không có `revision` không so sánh được theo cách này. Bản sửa đổi không phải phiên bản firmware của thiết bị: firmware thuộc về §3.2.

### 3.2 Model và firmware

Bản đồ áp dụng cho các model trong `models`, hoặc chỉ cho `model` khi thiếu `models`. `model` là tên hiển thị cho người dùng: một thiết bị, hoặc tên dòng hay series khi bản đồ bao nhiều thiết bị (`"PM5100 and PM5300 series"`), không phải danh sách thiết bị. `models` liệt kê từng tên hoặc mã mà thiết bị có thể báo về, để công cụ so sánh với thiết bị đang kết nối (§9):

```json
"model": "PM5100 and PM5300 series",
"models": ["PM5110", "PM5111", "PM5310", "PM5320", "PM5330"]
```

`firmware_min` và `firmware_max` cho biết bản đồ áp dụng cho phiên bản firmware nào. Cả hai đều tùy chọn: không có chúng thì bản đồ áp dụng cho mọi firmware, đây cũng là lựa chọn đúng khi không biết phiên bản. `firmware` vẫn dùng được cho những điều mà một dải không diễn tả nổi ("2.x, trừ 2.3 beta").

**Chuỗi phiên bản** là một hoặc nhiều số nguyên cách nhau bằng dấu chấm: `"2"`, `"2.1"`, `"1.02.7"`. Các thành phần được so sánh như số, từ trái sang (`"1.10"` mới hơn `"1.9"`, còn `"1.02"` giống `"1.2"`), nên hãy viết phiên bản đúng như thiết bị báo. Một mốc bao gồm mọi phiên bản bắt đầu bằng nó:

- `firmware_min` `"2.1"` gồm `2.1`, `2.1.4` và `3.0`, nhưng không gồm `2.0.9`;
- `firmware_max` `"2"` gồm mọi `2.x` và `2.x.y`, nhưng không gồm `3.0`; `firmware_max` `"2.3"` gồm `2.3.7` nhưng không gồm `2.4`.

Vậy `"firmware_min": "1", "firmware_max": "2"` nghĩa là "firmware 1.x và 2.x". `firmware_min` **MUST NOT** đứng sau `firmware_max`.

**Thanh ghi phụ thuộc firmware.** Một thanh ghi có thể mang `firmware_min` và `firmware_max` riêng, cùng ý nghĩa, khi nó chỉ tồn tại ở một số phiên bản firmware. Nhờ vậy chỉ cần một tệp cho các bản firmware khác nhau vài thanh ghi. Thanh ghi không có chúng áp dụng ở mọi nơi bản đồ áp dụng. Hai thanh ghi có thể trùng `name` (và địa chỉ) khi dải firmware của chúng không chồng nhau: công cụ dùng cái khớp với thiết bị.

Ví dụ: firmware 2.1 đã dời bộ đếm điện năng và thêm thanh ghi hệ số công suất:

```json
"firmware_min": "1",
"firmware_max": "2",
"registers": [
  {"name": "Firmware version", "area": "holding", "address": 0, "type": "string", "length": 4, "role": "firmware"},
  {"name": "Voltage", "area": "input", "address": 10, "type": "float32", "unit": "V"},
  {"name": "Active energy", "area": "input", "address": 20, "type": "uint32", "unit": "Wh", "firmware_max": "2.0"},
  {"name": "Active energy", "area": "input", "address": 40, "type": "uint64", "unit": "Wh", "firmware_min": "2.1"},
  {"name": "Power factor", "area": "input", "address": 30, "type": "int16", "scale": 0.001, "firmware_min": "2.1"}
]
```

Khi khác biệt lớn (đa số địa chỉ đổi, hoặc cài đặt kết nối đổi), tách tệp sẽ rõ ràng hơn: mỗi dải firmware một bản đồ, mỗi bản có `firmware_min` và `firmware_max` riêng.

### 3.3 Nguồn

`sources` ghi lại các tài liệu dùng để dựng hoặc kiểm tra bản đồ, để người đọc tìm được và biết ấn bản nào đã được dùng. Mỗi mục là một đối tượng:

| Khóa | Kiểu JSON | Ý nghĩa |
|---|---|---|
| `title` | chuỗi không rỗng, bắt buộc | Tên tài liệu, ví dụ `"EM530/EM540 Modbus communication protocol"` |
| `version` | chuỗi | Ấn bản hoặc bản sửa đổi của tài liệu, như in trên đó |
| `date` | chuỗi `YYYY`, `YYYY-MM` hoặc `YYYY-MM-DD` | Ngày phát hành của ấn bản đó |
| `url` | URL `http(s)://` | Nơi tìm thấy tài liệu |
| `note` | chuỗi | Phần nào đã được dùng, hoặc bản đồ được kiểm tra ra sao (ví dụ `"tables 4.1-4.24"`, `"tested on a device with firmware 2.1"`) |
| `accessed` | chuỗi `YYYY-MM-DD` | Thời điểm tải hoặc đọc tài liệu, vì tài liệu ở cùng URL có thể đổi mà không có phiên bản mới |
| `sha256` | chuỗi 64 chữ số hex | SHA-256 của tệp đã dùng, để biết tài liệu tại `url` còn là tài liệu đó không |

```json
"sources": [
  {"title": "EM530/EM540 Modbus communication protocol", "version": "1.3", "date": "2024-02-13", "url": "https://www.gavazziautomation.com/...", "note": "tables 4.1-4.24", "accessed": "2026-11-14", "sha256": "9f2b…"}
]
```

Ở trên `sha256` được viết rút gọn; trong tệp nó đủ 64 chữ số hex. Công cụ **MAY** so nó với tài liệu tải về và cảnh báo khi khác: tài liệu đã cập nhật, và bản đồ có thể cần kiểm tra lại.

`source` vẫn là tóm tắt tự do một dòng cho người đọc và cho bản đồ mà nguồn không được biết chi tiết đến vậy. Bản đồ **MAY** có cả hai.

## 4. Thanh ghi

Mỗi mục của `registers` là một đối tượng. `name`, `area`, `address` và `type` là bắt buộc; mọi khóa khác tùy chọn, và giá trị mặc định được dùng khi thiếu.

| Khóa | Kiểu JSON | Mặc định | Ý nghĩa |
|---|---|---|---|
| `name` | chuỗi không rỗng | | Tên biến. **SHOULD** duy nhất trong tệp |
| `group` | chuỗi | | Nhóm tự do để hiển thị (ví dụ `Measurements`) |
| `area` | `"coil"`, `"discrete"`, `"input"`, `"holding"` | | Vùng dữ liệu Modbus (§5) |
| `address` | số nguyên (§2.1) | | Địa chỉ thanh ghi / bit đầu tiên (§5) |
| `type` | xem §6 | | Kiểu dữ liệu |
| `length` | số nguyên ≥ 1 | | Số thanh ghi. Bắt buộc với `string`, bỏ qua với kiểu khác |
| `bit` | số nguyên `0`–`15` | | Với `bool` trong `input`/`holding`: bit nào của thanh ghi, 0 = bit thấp nhất. Với trường bit `uint16`: bit thấp nhất của nó |
| `bits` | số nguyên `1`–`16` | | Với `uint16` trong `input`/`holding`: độ rộng trường bit bắt đầu tại `bit` (§4.3) |
| `scale` | số | `1` | Hệ số nhân |
| `scale_factor` | chuỗi: `name` của một thanh ghi | | Thanh ghi có giá trị nguyên là số mũ của mười cho thanh ghi này (§4.4) |
| `offset` | số | `0` | Cộng thêm sau khi nhân hệ số |
| `unit` | chuỗi | | Đơn vị kỹ thuật (`V`, `kWh`, `°C`…) |
| `access` | `"R"`, `"W"`, `"RW"` | `"R"` | Thao tác được phép |
| `byte_order` | `"big"`, `"little"` | `byte_order` của tệp | Ghi đè mặc định của tệp cho thanh ghi này (§6) |
| `word_order` | `"big"`, `"little"` | `word_order` của tệp | Ghi đè mặc định của tệp cho thanh ghi này (§6) |
| `write_min` | số | | Giá trị nhỏ nhất được chấp nhận khi ghi, theo đơn vị kỹ thuật (§4.5) |
| `write_max` | số | | Giá trị lớn nhất được chấp nhận khi ghi, theo đơn vị kỹ thuật (§4.5) |
| `enum` | chuỗi (một tên trong `enums`) hoặc bảng | | Nhãn cho giá trị số nguyên hoặc bool (§4.1) |
| `reference` | xem §4.6 | | Giá trị thô mà thanh ghi này được kỳ vọng chứa trên thiết bị bình thường |
| `firmware_min` | chuỗi phiên bản (§3.2) | | Firmware cũ nhất có thanh ghi này |
| `firmware_max` | chuỗi phiên bản (§3.2) | | Firmware mới nhất có thanh ghi này |
| `role` | `"model"`, `"firmware"`, `"serial"` | | Thanh ghi này nhận dạng thiết bị (§4.7) |
| `read_alone` | boolean | `false` | Thanh ghi được đọc trong một yêu cầu riêng (§4.9) |
| `read_group` | chuỗi không rỗng | | Thanh ghi chỉ được đọc chung với thanh ghi cùng nhóm (§4.9) |
| `parts` | mảng đối tượng | | Đặt tên các giá trị bên trong thanh ghi khối, hoặc các trường bit của thanh ghi word, để công cụ hiển thị và sửa từng cái (§4.10) |
| `description` | chuỗi | | Văn bản tự do |
| `comment` | chuỗi | | Ghi chú tự do về thanh ghi, dành cho người sửa bản đồ |

Giá trị kỹ thuật = thô × 10^`scale_factor` × `scale` + `offset` (không có `scale_factor`: thô × `scale` + `offset`). Khi ghi, công cụ áp phép nghịch đảo và làm tròn đến số nguyên gần nhất với kiểu số nguyên.

### 4.1 Bảng chuyển đổi

Nhiều thanh ghi chứa một số đại diện cho trạng thái: `0` là dừng, `1` là chờ, `2` là đang khởi động, v.v. `enum` biến các số đó thành nhãn. Nó là một trong hai:

- **một bảng** viết ngay trong thanh ghi: `"enum": {"0": "Stopped", "1": "Idle", "2": "Starting"}`;
- **tên một bảng** trong `enums` cấp cao nhất, để cùng một danh sách chỉ viết một lần cho mọi thanh ghi dùng nó:

```json
"enums": {
  "run_state": {"0": "Stopped", "1": "Idle", "2": "Starting", "3": "Running", "4": "Fault"}
},
"registers": [
  {"name": "Pump 1 state", "area": "holding", "address": 100, "type": "uint16", "enum": "run_state"},
  {"name": "Pump 2 state", "area": "holding", "address": 101, "type": "uint16", "enum": "run_state"}
]
```

Giá trị được so với giá trị **thô**, trước `scale` và `offset`. Giá trị không có trong bảng được hiển thị là số thường. Công cụ **SHOULD** đưa ra các nhãn khi ghi.

### 4.2 Giá trị sentinel

Một số thiết bị trả về một giá trị thô dành riêng thay vì số đo: một giá trị nghĩa là "không hiện thực", giá trị khác là "vượt dải", giá trị khác nữa là "lỗi cảm biến". `sentinels` khai báo chúng cho mọi thanh ghi của một kiểu:

```json
"sentinels": {
  "uint16": {"0xFFFF": "Unimplemented", "0xFFFE": "Over range", "0xFFFD": "Under range"},
  "int16": {"0x7FFF": "Unimplemented", "0x7FFE": "Over range", "0x7FFD": "Under range"},
  "uint32": {"0xFFFFFFFF": "Unimplemented"}
}
```

- Khóa của `sentinels` là `int16`, `uint16`, `int32`, `uint32`, `int64`, `uint64`. Một bảng áp dụng cho mọi thanh ghi kiểu đó.
- Giá trị **MUST** vừa với kiểu, và được so với giá trị **thô**, trước `scale` và `offset`.
- Khi số đọc khớp, công cụ **SHOULD** hiển thị nhãn thay cho số và **SHOULD NOT** coi đó là phép đo (trong biểu đồ, giới hạn hay trung bình).
- Nhãn `enum` cho cùng giá trị thô được ưu tiên hơn sentinel.

### 4.3 Trường bit

Một số thiết bị nhét nhiều giá trị nhỏ vào một thanh ghi, ví dụ bốn mã cảnh báo 4 bit. Thanh ghi `uint16` có `bit` và `bits` đọc một trong số đó: giá trị thô = (thanh ghi >> `bit`) & (2^`bits` − 1). `bit` + `bits` **MUST NOT** vượt quá 16.

```json
{"name": "Alarm A", "area": "holding", "address": 100, "type": "uint16", "bit": 12, "bits": 4, "enum": "alarm_condition"},
{"name": "Alarm B", "area": "holding", "address": 100, "type": "uint16", "bit": 8, "bits": 4, "enum": "alarm_condition"}
```

Các thanh ghi đọc những trường khác nhau của cùng một thanh ghi không bị coi là chồng nhau. Khi ghi một trường, **SHOULD** đọc thanh ghi, chỉ đổi các bit của trường rồi ghi lại.

### 4.4 Thanh ghi hệ số

Một số thiết bị, đáng chú ý là biến tần và đồng hồ SunSpec, gửi một thanh ghi số mũ riêng cho mỗi giá trị thay vì hệ số cố định: giá trị là thô × 10^số mũ, và số mũ có thể đổi theo dải đo của thiết bị. `scale_factor` nêu tên thanh ghi số mũ đó:

```json
{"name": "AC power", "area": "holding", "address": 40083, "type": "int16", "unit": "W", "scale_factor": "W_SF"},
{"name": "W_SF", "area": "holding", "address": 40084, "type": "int16"}
```

- Thanh ghi được nêu **MUST** là thanh ghi trong cùng tệp, kiểu số nguyên (`int16` … `uint64`) và không có `bits`, và **MUST NOT** tự có `scale_factor`. Nếu nhiều thanh ghi trùng tên, lấy cái đầu tiên.
- Chỉ kiểu số mới được có `scale_factor` (không phải `bool` hay `string`).
- Công cụ đọc thanh ghi số mũ cùng với giá trị, kể cả khi người dùng chọn không hiển thị nó. Nếu không đọc được số mũ, hoặc nó là sentinel (§4.2, ví dụ `-32768` của SunSpec = không hiện thực), giá trị không khả dụng.
- Khi ghi, công cụ đọc số mũ trước rồi áp phép nghịch đảo.

### 4.5 Giới hạn ghi

`write_min` và `write_max` khai báo giá trị nào thanh ghi chấp nhận khi ghi, để công cụ từ chối giá trị sai trước khi nó đến thiết bị.

- Cả hai là số theo **đơn vị kỹ thuật**: giá trị người dùng nhìn thấy, sau khi áp `scale_factor`, `scale` và `offset`. Giới hạn `0.5` trên thanh ghi có `scale` `0.1` nghĩa là giá trị thô 5.
- Có thể bỏ một trong hai: thiếu giới hạn nào thì phía đó để mở. Thiếu cả hai thì thanh ghi không khai báo giới hạn (thiết bị quyết định).
- `write_min` **MUST NOT** lớn hơn `write_max`. Giới hạn tính cả hai đầu.
- Công cụ **MUST NOT** gửi lệnh ghi có giá trị kỹ thuật dưới `write_min` hoặc trên `write_max`, và **SHOULD** cho người dùng biết giới hạn nào bị vượt.
- Chúng áp dụng cho giá trị người dùng yêu cầu, trước khi chuyển thành giá trị thô và làm tròn. Giá trị nằm trong giới hạn nhưng vẫn không vừa kiểu của thanh ghi sẽ bị các kiểm tra kiểu thông thường từ chối.
- Chúng không có ý nghĩa với thanh ghi `bool` và `string` hoặc thanh ghi không ghi được (`access` `"R"`), và bị bỏ qua ở đó.

```json
{"name": "Setpoint", "area": "holding", "address": 100, "type": "uint16", "scale": 0.1, "unit": "°C", "access": "RW", "write_min": 5, "write_max": 30}
```

### 4.6 Giá trị tham chiếu

`reference` cho một giá trị mà thiết bị bình thường được biết là chứa trong thanh ghi này (số model, mã giao thức cố định, mã nhà sản xuất). Công cụ có thể đọc thanh ghi và so với tham chiếu để phát hiện sai địa chỉ, sai cơ số, sai thứ tự byte hay sai kiểu dữ liệu trước khi người dùng tin các giá trị khác. Không phải thiết bị nào cũng có thanh ghi như vậy, nên đa số thanh ghi không có `reference`.

- Đây là giá trị **thô**, trước `scale_factor`, `scale` và `offset`, theo kiểu JSON của giá trị đó: số nguyên (§2.1) cho các kiểu số nguyên và trường bit, số cho `float32` và `float64`, `true` / `false` cho `bool`, chuỗi cho `string`. Nó **MUST** vừa với kiểu (và độ rộng trường bit, hoặc `2 × length` ký tự với chuỗi).
- Phép kiểm tra chính là thanh ghi: công cụ đọc `area` và `address` (đã điều chỉnh theo `address_base`) và giải mã `type` theo thứ tự byte và word của nó.
- Bản đồ có thể có bất kỳ số thanh ghi nào mang `reference`.
- Kết quả mỗi phép kiểm tra: **match** (giá trị thô giải mã bằng tham chiếu), **mismatch** (khác), **failed** (lệnh đọc báo lỗi hoặc hết thời gian, nên không biết gì), **not checked** (thanh ghi chưa được đọc). Công cụ **SHOULD** báo riêng từng loại: mismatch chỉ ra bản đồ hoặc cài đặt sai, đọc thất bại chỉ ra vấn đề kết nối hoặc địa chỉ.
- Float được so theo độ chính xác của chính kiểu (tham chiếu `float32` được so như float 32 bit). Chuỗi được so sau khi cắt NUL và dấu cách ở cuối.
- Tham chiếu chỉ hỗ trợ chẩn đoán. Nhiều thứ tự byte hoặc word có thể giải mã cùng các byte thành cùng một giá trị (số nhỏ hoặc số đối xứng đọc giống nhau theo nhiều thứ tự), nên match không chứng minh cả bản đồ đúng. Bản đồ **SHOULD** dùng giá trị đặc trưng và **SHOULD** đưa hơn một giá trị khi thiết bị có.
- `reference` trên thanh ghi không đọc được (`access` `"W"`) là lỗi.

```json
{"name": "Manufacturer code", "area": "holding", "address": 768, "type": "uint16", "reference": "0x016A"},
{"name": "Serial prefix", "area": "holding", "address": 770, "type": "uint32", "word_order": "little", "reference": "0x00010002"}
```

### 4.7 Thanh ghi nhận dạng

`role` đánh dấu các thanh ghi cho biết thiết bị nào đang được kết nối, để công cụ đối chiếu bản đồ với nó (§9):

- **`"model"`**: tên hoặc mã model của thiết bị. Giá trị của nó, hoặc nhãn `enum` nếu có, được so với `models`. Mã model dạng số nên được gán nhãn: `"enum": {"0x016A": "EM-100"}`.
- **`"firmware"`**: phiên bản firmware. Thanh ghi chuỗi được đọc như văn bản, và dùng chuỗi phiên bản đầu tiên trong đó (`"V2.01b"` cho `2.01`). Thanh ghi số cho giá trị kỹ thuật của nó (`102` với `scale` `0.01` cho `1.02`). Khi nhiều thanh ghi mang vai trò này, giá trị của chúng được nối bằng dấu chấm theo thứ tự trong tệp, phù hợp với thiết bị tách số chính và số phụ, ví dụ hai trường bit của một thanh ghi (`"bit": 8, "bits": 8` và `"bit": 0, "bits": 8`).
- **`"serial"`**: số sê-ri. Công cụ **MAY** hiển thị; nó không bao giờ được so sánh.

Nhiều nhất một thanh ghi **MAY** mang vai trò `"model"` và nhiều nhất một mang `"serial"`. Thanh ghi có vai trò **MUST** đọc được. Ngoài ra chúng là thanh ghi bình thường: được đọc và hiển thị như các thanh ghi khác, và cũng có thể có `reference`.

### 4.8 Nhận dạng từ thiết bị (FC17, FC43)

Một số thiết bị báo mình là gì bằng một chức năng riêng và không có thanh ghi nhận dạng. `identify` cho biết gửi chức năng nào và thông tin nhận dạng nằm đâu trong câu trả lời, để công cụ đối chiếu bản đồ như với các thanh ghi ở §4.7 (§9). Bản đồ có nhiều nhất một `identify`.

```json
"enums": {"type_codes": {"0x41": "DMG610", "0x57": "DMG620"}},
"identify": {
  "function": 17,
  "fields": [
    {"name": "Type", "offset": 0, "type": "uint8", "role": "model", "enum": "type_codes"},
    {"name": "Software revision", "offset": 1, "type": "uint8", "role": "firmware"},
    {"name": "Hardware revision", "offset": 2, "type": "uint8"}
  ]
}
```

```json
"identify": {
  "function": 43,
  "fields": [
    {"name": "Vendor name", "object": 0},
    {"name": "Product code", "object": 1, "role": "model"},
    {"name": "Revision", "object": 2, "role": "firmware"}
  ]
}
```

| Khóa | Kiểu JSON | Mặc định | Ý nghĩa |
|---|---|---|---|
| `function` | `17` hoặc `43` | | `17`: Report Slave ID. `43`: Read Device Identification (encapsulated interface transport, MEI type `0x0E`) |
| `fields` | mảng không rỗng các đối tượng trường | | Các giá trị cần lấy từ câu trả lời |

Mỗi trường là một đối tượng. `name` luôn bắt buộc. `role` và các khóa bên dưới tùy thuộc `function`.

| Khóa | Kiểu JSON | Mặc định | Ý nghĩa |
|---|---|---|---|
| `name` | chuỗi không rỗng | | Tên hiển thị cho người dùng |
| `role` | `"model"`, `"firmware"`, `"serial"` | | Ý nghĩa của giá trị, như với thanh ghi (§4.7). Nhiều nhất một `"model"` và một `"serial"` |
| `offset` | số nguyên ≥ 0 | | **Chỉ FC17, bắt buộc.** Vị trí của trường, tính bằng byte, trong dữ liệu trả lời. Offset `0` là byte đầu tiên sau byte đếm, nên dữ liệu là các byte mà tài liệu thiết bị liệt kê sau "byte count" |
| `type` | `"uint8"`, `"uint16"`, `"string"` | | **Chỉ FC17, bắt buộc.** `uint16` là big-endian. `string` là ASCII, cắt NUL và dấu cách ở cuối |
| `length` | số nguyên ≥ 1 | | **Chỉ FC17.** Độ dài tính bằng byte. Bắt buộc với `string` |
| `enum` | tên bảng hoặc bảng viết tại chỗ | | **Chỉ FC17.** Chuyển số thành nhãn (§4.1). Mã model nên được gán nhãn, rồi nhãn được so với `models` |
| `object` | số nguyên 0–255 | | **Chỉ FC43, bắt buộc.** Id đối tượng: `0x00` VendorName, `0x01` ProductCode, `0x02` MajorMinorRevision, `0x03` VendorUrl, `0x04` ProductName, `0x05` ModelName, `0x06` UserApplicationName, `0x80`–`0xFF` do thiết bị định nghĩa |

- **FC43:** giá trị của một đối tượng là chuỗi ASCII, cắt NUL và dấu cách ở cuối. Công cụ yêu cầu mức truy cập (basic, regular hoặc extended) bao gồm mọi đối tượng mà các trường nêu, và theo cờ "more follows" đến khi có đủ. Với `"firmware"`, dùng chuỗi phiên bản đầu tiên trong văn bản, như với thanh ghi chuỗi (§4.7).
- **Cả hai chức năng:** thiết bị trả lời theo unit id, không theo địa chỉ thanh ghi, nên `address_base` không áp dụng.
- **Không có giá trị:** câu trả lời ngắn hơn mức trường cần, câu trả lời ngoại lệ, thiếu đối tượng, hoặc thiết bị không hỗ trợ chức năng thì không cho giá trị. Phép kiểm tra là **unknown** (§9), không phải mismatch.
- **Nhiều nguồn:** `identify` và thanh ghi có `role` có thể cùng tồn tại. Khi cả hai cho giá trị cho cùng một vai trò, công cụ **SHOULD** dùng thanh ghi và **MAY** dùng `identify` cho vai trò không thanh ghi nào cung cấp.

### 4.9 Đọc bằng các yêu cầu riêng

Trình đọc thường gộp các thanh ghi liền nhau vào một yêu cầu. Một số thiết bị từ chối yêu cầu vắt qua ranh giới giữa hai bảng nội bộ, dù mọi thanh ghi trong đó đều tồn tại. Hai khóa tùy chọn giới hạn cách gộp:

- **`read_alone`**: `true` nghĩa là thanh ghi được đọc trong một yêu cầu không chứa thanh ghi nào khác. Trường bit và các thanh ghi khác chiếm cùng các word được tính là cùng một thanh ghi.
- **`read_group`**: một tên. Các thanh ghi cùng tên **MAY** được đọc trong một yêu cầu, và một yêu cầu **MUST NOT** chứa thanh ghi của các nhóm khác nhau hoặc thanh ghi không có nhóm. Thanh ghi không có `read_group` được gộp như trước.

```json
{"name": "Digital input status", "area": "holding", "address": 768, "type": "uint16", "read_group": "status"},
{"name": "Active tariff", "area": "holding", "address": 769, "type": "uint16", "read_group": "status"},
{"name": "Firmware", "area": "holding", "address": 770, "type": "uint16", "read_alone": true}
```

Khi có cả hai khóa, `read_alone` thắng. Các khóa chỉ giới hạn việc gộp: trình đọc được tự do tạo nhiều yêu cầu hơn cần thiết, và `max_read_registers`, `max_read_bits` vẫn áp dụng. Chúng chỉ ảnh hưởng cách yêu cầu thanh ghi, không ảnh hưởng ý nghĩa, nên trình đọc không biết chúng vẫn đọc cùng các thanh ghi, gộp như trước nay. Vì vậy chúng không cần phiên bản `mbmap` mới (§8): trên thiết bị từ chối yêu cầu gộp, trình đọc cũ thất bại đúng như khi không có các khóa này.

### 4.10 Các phần của một khối

Một số thiết bị giữ nhiều giá trị trong một khối và chỉ chấp nhận trọn khối: lệnh ghi bắt đầu giữa khối, hoặc không phủ hết khối, bị từ chối (ngoại lệ `0x02` hoặc `0x03`). Trường hợp điển hình là gateway SMS có khối chứa số người nhận rồi đến nội dung tin nhắn. Bản đồ mô tả khối đó là **một** thanh ghi, như trước nay, và `parts` cho biết bên trong có gì:

```json
{
  "name": "Add SMS", "area": "holding", "address": 397, "type": "string", "length": 90, "access": "RW",
  "parts": [
    {"name": "Recipient", "offset": 0, "length": 10, "description": "Phone number as 00 + digits (00 stands for +)"},
    {"name": "Text", "offset": 10, "length": 80}
  ]
}
```

| Khóa | Kiểu JSON | Mặc định | Ý nghĩa |
|---|---|---|---|
| `name` | chuỗi không rỗng | | Tên hiển thị cho người dùng |
| `offset` | số nguyên ≥ 0 | | Vị trí của phần trong khối, tính bằng **thanh ghi** từ thanh ghi đầu tiên |
| `type` | `"string"` hoặc kiểu số (§6) | `"string"` | Cách đọc và ghi phần đó |
| `length` | số nguyên ≥ 1 | | Số thanh ghi. Bắt buộc với `string`, bỏ qua với kiểu khác |
| `description` | chuỗi | | Văn bản tự do |

- `parts` chỉ dành cho thanh ghi `string`. Nó **MUST NOT** rỗng. Mọi phần **MUST** nằm trong khối (`offset` cộng số thanh ghi của nó tối đa bằng `length` của thanh ghi), và các phần **MUST NOT** chồng nhau. Thanh ghi không phần nào phủ được phép: đó là phần đệm.
- Bản thân thanh ghi giữ nguyên ý nghĩa. Trình đọc không biết `parts` đọc và ghi cả khối như một chuỗi, trong một yêu cầu, đúng như trước, nên bản đồ như vậy vẫn chạy trong mọi công cụ.
- Công cụ biết `parts` **SHOULD** hiển thị mỗi phần thành một trường riêng. Khi đọc, nó giải mã từng phần từ khối, theo `byte_order` và `word_order` của thanh ghi (§6). Khi ghi, nó dựng **toàn bộ** khối từ các phần và gửi trong một yêu cầu (FC16): phần người dùng để trống được gửi là byte 0, nên trường trống không bao giờ vô tình giữ giá trị cũ. Công cụ **MUST NOT** gửi lệnh ghi chỉ phủ một số phần, vì thiết bị sẽ từ chối.
- Phần `string` là ASCII, đệm ký tự NUL cho đủ `length`. Công cụ **MUST** từ chối văn bản dài hơn `2 × length` ký tự. Phần số được mã hóa như thường (§6).
- `access` là của thanh ghi: các phần không thể ghi được hơn khối.
- `parts` chỉ mô tả bên trong thanh ghi, nên không cần phiên bản `mbmap` mới (§8). Trình đọc bỏ qua nó hoạt động như trước.

#### Trường bit của một word

Một số thiết bị giữ nhiều cài đặt trong một word mà chúng chỉ nhận **trọn vẹn**: lệnh ghi bật một bit sẽ xóa các bit khác. Cùng khóa `parts` mô tả word đó trên thanh ghi `uint16`, `uint32` hoặc `uint64`. Thanh ghi vẫn là một số bình thường, nên trình đọc không biết `parts` đọc và ghi nó đúng như trước.

```json
{
  "name": "Control word", "area": "holding", "address": 2001, "type": "uint32", "access": "RW",
  "parts": [
    {"name": "Command", "bit": 0, "bits": 4, "enum": "command", "description": "Play, ready or stop"},
    {"name": "Error acknowledge", "bit": 4},
    {"name": "Enable unit 1", "bit": 21}
  ]
}
```

| Khóa | Kiểu JSON | Mặc định | Ý nghĩa |
|---|---|---|---|
| `name` | chuỗi không rỗng | | Tên hiển thị cho người dùng |
| `bit` | số nguyên ≥ 0 | | Bit thấp nhất của trường, 0 = bit thấp nhất của giá trị sau khi giải mã theo `byte_order` và `word_order` của thanh ghi (§6) |
| `bits` | số nguyên ≥ 1 | `1` | Độ rộng của trường |
| `enum` | chuỗi | | Tên bảng chuyển đổi (§4.1) cho giá trị của trường |
| `description` | chuỗi | | Văn bản tự do |

- `bit` + `bits` **MUST NOT** vượt độ rộng thanh ghi (16, 32 hoặc 64). Các trường **MUST NOT** chồng nhau. Bit không trường nào phủ được phép: chúng không dùng hoặc dự trữ.
- Trường bit không có `offset`, `length` hay `type`: những khóa đó thuộc về các phần của thanh ghi `string`, và hai loại không trộn trong một thanh ghi.
- Công cụ biết `parts` **SHOULD** hiển thị từng trường riêng. Khi đọc, nó tách trường từ giá trị đã giải mã. Khi ghi, nó dựng **toàn bộ** giá trị từ các trường (trường người dùng không đặt được gửi là 0) và ghi mọi thanh ghi của word trong một yêu cầu (FC16). Nó **MUST NOT** gửi lệnh ghi chỉ phủ một số trường hoặc thanh ghi.
- `access` là của thanh ghi. Trường bit chỉ đọc trong thanh ghi đọc được tiếp tục dùng `bit` và `bits` trên chính thanh ghi (§4.3); `parts` dành cho word phải ghi trọn vẹn.
- Thanh ghi dùng `parts` kiểu này sẽ không qua được bộ kiểm tra cũ (`bad-parts`: trước bổ sung này `parts` chỉ dành cho chuỗi), nhưng trình đọc bỏ qua `parts` đọc thanh ghi như trước. Vì vậy không cần phiên bản `mbmap` mới (§8).

### 4.11 Đọc bằng mã chức năng khác

Một số thiết bị chỉ cung cấp một phần trạng thái trực tiếp qua một chức năng không đọc bốn vùng nào (§5), ví dụ byte trạng thái đọc bằng Read Exception Status (FC07). `function_reads` liệt kê các lệnh đọc như vậy. Đây là khóa cấp cao nhất, một mảng không rỗng:

```json
"function_reads": [
  {
    "name": "Controller status",
    "function": 7,
    "fields": [
      {"name": "Alarm", "bit": 0},
      {"name": "Fan speed", "bit": 1, "bits": 2, "enum": {"0": "Stopped", "1": "Low", "2": "High"}}
    ]
  }
]
```

| Khóa | Kiểu JSON | Mặc định | Ý nghĩa |
|---|---|---|---|
| `name` | chuỗi không rỗng, bắt buộc | | Tên hiển thị cho người dùng |
| `function` | số nguyên, bắt buộc | | Mã chức năng, một trong bảng dưới |
| `description` | chuỗi | | Văn bản tự do |
| `fields` | mảng không rỗng các đối tượng trường, bắt buộc | | Các giá trị cần lấy từ câu trả lời |

| `function` | Tên | Dữ liệu yêu cầu | Trả lời |
|---|---|---|---|
| `7` | Read Exception Status | không | một byte trạng thái |

Mỗi trường là một giá trị của byte trạng thái:

| Khóa | Kiểu JSON | Mặc định | Ý nghĩa |
|---|---|---|---|
| `name` | chuỗi không rỗng, bắt buộc | | Tên hiển thị cho người dùng |
| `bit` | số nguyên `0`–`7` | | Bit thấp nhất của giá trị, 0 = thấp nhất. Không có `bit` thì giá trị là cả byte, từ 0 đến 255 |
| `bits` | số nguyên `1`–`8` | `1` | Độ rộng của giá trị. Cần `bit`, và `bit` + `bits` **MUST NOT** vượt 8 |
| `enum` | tên bảng hoặc bảng viết tại chỗ | | Chuyển giá trị thành nhãn (§4.1) |
| `description` | chuỗi | | Văn bản tự do |

- **Danh sách chức năng là đóng.** Bản đồ là dữ liệu do người khác viết, công cụ đọc nó mà không hỏi từng yêu cầu, trong khi một mã chức năng mà công cụ không hiểu có thể làm thay đổi hoặc khởi động lại thiết bị. Vì vậy bản đồ không thể nêu chức năng nào khác, công khai hay do người dùng định nghĩa, và không thể đưa dữ liệu yêu cầu. Một chức năng chỉ được thêm vào đặc tả này khi nó chỉ đọc, với yêu cầu và trả lời được định nghĩa ở đây.
- Công cụ **MUST NOT** gửi chức năng mà bảng của phiên bản đặc tả nó dùng không liệt kê, kể cả khi người dùng xác nhận. Nó bỏ qua mục đó và đọc phần còn lại của bản đồ.
- Yêu cầu chỉ gồm mã chức năng. Bản đồ có nhiều nhất một mục cho mỗi chức năng.
- Các giá trị này chỉ đọc: không thể ghi một trường.
- Thiết bị trả lời theo unit id, không theo địa chỉ thanh ghi, nên `address_base` không áp dụng.
- **Không có giá trị:** câu trả lời ngoại lệ, không trả lời, trả lời không phải một byte trạng thái, hoặc thiết bị hay gateway không hỗ trợ chức năng thì không cho giá trị. Đó không phải lỗi của bản đồ, và các thanh ghi được đọc như thường. Modbus định nghĩa FC07 cho đường nối tiếp, nên gateway Modbus TCP có thể từ chối.
- Ý nghĩa từng bit của byte FC07 tùy thuộc thiết bị.
- `function_reads` chỉ thêm giá trị chứ không đổi gì khác, nên trình đọc bỏ qua nó hoạt động như trước và không cần phiên bản `mbmap` mới (§8).

## 5. Vùng và địa chỉ

| `area` | Đơn vị | Đọc | Ghi | `access` được phép |
|---|---|---|---|---|
| `coil` | bit | FC01 | FC05 / FC15 | `R`, `W`, `RW` |
| `discrete` | bit | FC02 | — | `R` |
| `input` | thanh ghi 16 bit | FC04 | — | `R` |
| `holding` | thanh ghi 16 bit | FC03 | FC06 / FC16 | `R`, `W`, `RW` |

Với `address_base` `0`, `address` là địa chỉ gửi trên đường truyền (0–65535). Với `address_base` `1`, địa chỉ trên đường truyền là `address − 1` (1–65536), khớp với tài liệu đánh số thanh ghi từ 1.

Ký hiệu "Modicon" 5 và 6 chữ số (`40001`, `300010`) **không** hợp lệ trong `address`. Hãy viết thành vùng cộng số: `40001` thành `"area": "holding"`, `"address": 1`, kèm `"address_base": 1`.

## 6. Kiểu, thứ tự byte và thứ tự word

| `type` | Số thanh ghi | Ghi chú |
|---|---|---|
| `bool` | — | Trong `coil`/`discrete`: một bit. Trong `input`/`holding`: một bit của thanh ghi, nên bắt buộc có `bit` |
| `int16`, `uint16` | 1 | |
| `int32`, `uint32`, `float32` | 2 | Float theo IEEE 754 |
| `int64`, `uint64`, `float64` | 4 | |
| `string` | `length` | 2 ký tự ASCII mỗi thanh ghi. NUL và dấu cách ở cuối được cắt khi đọc |

Hai cài đặt độc lập cho biết các byte của một giá trị đến thế nào:

- **`byte_order`**, bên trong mỗi thanh ghi 16 bit: `"big"` gửi byte cao trước (chuẩn Modbus), `"little"` gửi byte thấp trước.
- **`word_order`**, giữa các thanh ghi của giá trị 32 hoặc 64 bit: `"big"` đặt thanh ghi cao nhất trước (ở địa chỉ thấp nhất), `"little"` đặt thanh ghi thấp nhất trước.

Khóa cấp cao nhất đặt mặc định cho tệp; `byte_order` và `word_order` của thanh ghi ghi đè từng cái riêng (thanh ghi chỉ đặt `"word_order": "little"` vẫn giữ thứ tự byte của tệp).

| Kiểu | `byte_order` | `word_order` |
|---|---|---|
| `bool` | không dùng | không dùng |
| `int16`, `uint16` | đảo hai byte của thanh ghi | không dùng (một thanh ghi) |
| `int32`, `uint32`, `float32` | đảo hai byte của mỗi thanh ghi | quyết định thanh ghi nào trong 2 là word cao |
| `int64`, `uint64`, `float64` | đảo hai byte của mỗi thanh ghi | `"little"` đảo ngược cả 4 thanh ghi |
| `string` | `"big"`: byte nhận đầu tiên là ký tự đầu; `"little"`: byte nhận thứ hai là ký tự đầu | không dùng (thanh ghi đọc theo thứ tự địa chỉ) |

Với giá trị 64 bit, word order little đảo ngược cả chuỗi bốn thanh ghi; nó không đảo riêng hai nửa 32 bit.

Thứ tự truyền của giá trị 32 bit `0x0A0B0C0D`:

| `byte_order` | `word_order` | Byte trên đường truyền | Tên thường gọi |
|---|---|---|---|
| `big` | `big` | `0A 0B 0C 0D` | chuẩn Modbus |
| `big` | `little` | `0C 0D 0A 0B` | "word swap", nhiều đồng hồ và PLC dùng |
| `little` | `big` | `0B 0A 0D 0C` | "byte swap" (hiếm) |
| `little` | `little` | `0D 0C 0B 0A` | little-endian |

## 7. Kiểm tra hợp lệ

Trình đọc **SHOULD** báo mọi vấn đề bằng một trong các mã dưới đây kèm [JSON Pointer](https://www.rfc-editor.org/rfc/rfc6901) tới giá trị (`/registers/3/address`, `/enums/relay`), để các công cụ thống nhất về lỗi. Vấn đề thuộc về cả tệp không có pointer. **Error** làm tệp không hợp lệ. **Warning** được báo nhưng tệp vẫn dùng được.

| Mã | Mức độ | Khi nào |
|---|---|---|
| `not-utf8` | error | Tệp không phải UTF-8 hợp lệ |
| `not-json` | error | Tệp không phải một đối tượng JSON hợp lệ, hoặc lặp khóa trong đối tượng. Báo cho cả tệp: các bộ phân tích đặt lỗi cú pháp ở vị trí khác nhau, nên vị trí ghi trong thông báo |
| `bad-json-type` | error | Khóa đã biết chứa sai kiểu JSON (chuỗi ở chỗ cần số, `null`, …) |
| `missing-key` | error | Thiếu `mbmap`, `vendor`, `model` hoặc `registers` (cho cả tệp), hoặc thanh ghi thiếu `name`, `area`, `address` hay `type`, hoặc để rỗng (tại thanh ghi) |
| `bad-meta-value` | error | Khóa cấp cao nhất có giá trị ngoài tập hoặc dải cho phép, kể cả `mbmap` khác `2` |
| `bad-area` | error | `area` không biết, hoặc không viết thường |
| `bad-type` | error | `type` không biết, hoặc không viết thường |
| `type-area` | error | Kiểu khác `bool` trong `coil` hoặc `discrete` |
| `bad-address` | error | `address` không phải số nguyên |
| `address-range` | error | Địa chỉ nhỏ hơn `address_base`, hoặc giá trị vượt quá địa chỉ 65535 |
| `missing-bit` | error | `bool` trong `input`/`holding` mà không có `bit` |
| `bad-bit` | error | `bit` ngoài `0`–`15` |
| `missing-length` | error | `string` không có `length` |
| `bad-length` | error | `length` không phải số nguyên ≥ 1 |
| `bad-access` | error | `access` không biết (hoặc không viết hoa), hoặc không được phép cho `area` |
| `bad-byte-order` | error | `byte_order` hoặc `word_order` của thanh ghi không phải `"big"` hay `"little"` |
| `bad-enum` | error | Bảng enum (§2.2) có khóa không phải số nguyên, nhãn rỗng, giá trị lặp hoặc không có mục, hoặc tên trong `enums` không thuộc `a`–`z`, `0`–`9`, `_` |
| `bad-sentinel` | error | `sentinels` nêu kiểu không hỗ trợ, hoặc bảng không hợp lệ (§2.2) hay có giá trị không vừa kiểu |
| `bad-bits` | error | `bits` không phải số nguyên từ 1 đến 16, dùng cho kiểu khác `uint16` hoặc ngoài `input`/`holding`, không có `bit`, hoặc `bit` + `bits` vượt 16 |
| `unknown-enum` | error | `enum` nêu một bảng mà `enums` không định nghĩa |
| `bad-write-limit` | error | `write_min` lớn hơn `write_max` |
| `bad-reference` | error | `reference` không phải giá trị thô hợp lệ cho `type` của thanh ghi (không nguyên, ngoài dải kiểu, rộng hơn trường bit, không phải boolean với `bool`, không phải số hữu hạn với float, dài hơn chuỗi), hoặc đặt trên thanh ghi không đọc được |
| `unknown-scale-factor` | error | `scale_factor` không trỏ tới thanh ghi nào của tệp (thanh ghi có lỗi không tính) |
| `bad-scale-factor` | error | `scale_factor` đặt trên `bool` hoặc `string`, hoặc trỏ tới thanh ghi không phải số nguyên trọn (float, `bool`, `string` hoặc trường bit) hay bản thân có `scale_factor` |
| `bad-version` | error | `firmware_min` hoặc `firmware_max`, ở tệp hoặc thanh ghi, không phải chuỗi phiên bản (§3.2) |
| `bad-firmware-range` | error | `firmware_min` đứng sau `firmware_max`, ở tệp hoặc thanh ghi |
| `bad-source` | error | Một mục của `sources` không phải đối tượng có `title` không rỗng, hoặc có `version`, `date`, `url`, `note`, `accessed` hay `sha256` sai dạng |
| `bad-role` | error | `role` không phải `"model"`, `"firmware"` hay `"serial"`, đặt trên thanh ghi không đọc được, hoặc `"model"` hay `"serial"` dùng hơn một lần |
| `bad-identify` | error | `identify` không hợp lệ (§4.8): `function` không phải `17` hay `43`, `fields` rỗng, hoặc một trường thiếu `name`, có `role` không biết hoặc lặp với `"model"` hay `"serial"`, hoặc phạm quy tắc của chức năng (FC17: `offset` thiếu hoặc âm, `type` thiếu hoặc không biết, `string` không có `length`, `enum` không trỏ tới bảng nào hoặc bảng không hợp lệ, có `object`; FC43: `object` thiếu hoặc ngoài 0–255, có `offset`, `type`, `length` hoặc `enum`) |
| `bad-parts` | error | `parts` rỗng, đặt trên thanh ghi không phải `string` có `length` hợp lệ cũng không phải `uint16`, `uint32` hay `uint64`, hoặc có phần thiếu `name` hay `offset`, `offset` âm, `type` không biết hoặc là `bool`, phần `string` không có `length`, phần vượt khối, hoặc các phần chồng nhau. Trên thanh ghi `uint16`, `uint32` hay `uint64` các phần là trường bit, và lỗi là phần thiếu `bit`, `bit` âm, `bits` dưới 1, có `offset`, `length` hay `type`, trường vượt độ rộng thanh ghi, hoặc các trường chồng nhau; `enum` không trỏ tới bảng nào là `unknown-enum` (§4.10) |
| `bad-function-read` | error | `function_reads` không hợp lệ (§4.11): rỗng, hoặc một mục không phải đối tượng, thiếu `name`, có `function` không nằm trong bảng §4.11 hoặc dùng hai lần, có `request`, hoặc không có `fields`; hoặc một trường không phải đối tượng, thiếu `name`, có `bit` ngoài `0`–`7`, `bits` không kèm `bit` hoặc vượt 8 bit của byte, hay `enum` không trỏ tới bảng nào hoặc bảng không hợp lệ; hoặc `description` không phải chuỗi |
| `no-rows` | warning | `registers` rỗng |
| `duplicate-name` | warning | Một `name` được dùng nhiều lần bởi các thanh ghi có dải firmware chồng nhau (§3.2) |
| `model-list` | warning | `model` liệt kê thiết bị cách nhau bằng " / "; hãy ghi tên dòng và liệt kê thiết bị trong `models` (§3.2) |
| `overlap` | warning | Một giá trị bắt đầu bên trong các thanh ghi của giá trị khác trong cùng vùng, thường nghĩa là sai địa chỉ hoặc kiểu. Các thanh ghi bắt đầu cùng địa chỉ là cách đọc khác của cùng dữ liệu (ví dụ một mã đọc dạng số và dạng văn bản) và không bao giờ tính là chồng; bit và trường bit của một thanh ghi (`bool` + `bit`, `uint16` + `bit` + `bits`) cũng vậy, cũng như thanh ghi có dải firmware không chồng nhau |
| `firmware-outside-map` | warning | Dải firmware của thanh ghi không có phiên bản chung nào với dải của tệp, nên không bao giờ áp dụng |
| `bad-read` | error | `read_group` là chuỗi rỗng |
| `unknown-key` | warning | Thanh ghi có khóa không nằm trong đặc tả này và không bắt đầu bằng `x_` |
| `unused-write-limit` | warning | `write_min` hoặc `write_max` đặt trên thanh ghi mà nó không có tác dụng (`bool`, `string`, hoặc `access` `"R"`) |
| `unused-bit` | warning | `bit` đặt trên thanh ghi mà nó không có tác dụng (mọi kiểu trừ `bool`, trừ khi `bits` cũng được đặt trên `uint16`) |

Thanh ghi có lỗi ở `name`, `area`, `address` hoặc `type` không được kiểm tra thêm. Thanh ghi có bất kỳ lỗi nào bị loại khỏi phép kiểm tra `overlap`.

[JSON Schema](schema/mbmap-2.schema.json) kiểm tra cấu trúc, kiểu JSON và dải giá trị; các quy tắc liên hệ nhiều giá trị (`unknown-enum`, hệ số, `overlap`, `address-range`, `bad-reference` theo kiểu, khóa trùng) cần mã. Thư mục [`tests/`](tests/) chứa các tệp mẫu cùng chẩn đoán mà mỗi tệp phải sinh ra, để mọi hiện thực tự đối chiếu.

## 8. Tương thích và đánh phiên bản

- Trình đọc **MUST** bỏ qua khóa không biết, ở cấp cao nhất và trong thanh ghi. Nhờ vậy tệp mới mở được trong trình đọc cũ.
- Khóa riêng của hãng hoặc công cụ **SHOULD** bắt đầu bằng `x_` (`"x_modbench_icon"`, `"x_alarm_high"`) để không bao giờ đụng với phiên bản sau của đặc tả. Giá trị của chúng **MAY** thuộc bất kỳ kiểu JSON nào.
- `mbmap` là phiên bản **chính**. Trình đọc **MUST** từ chối tệp có `mbmap` nó không hỗ trợ, và **SHOULD** nói nó thấy phiên bản nào.
- Khóa tùy chọn mới mà trình đọc cũ bỏ qua được an toàn thì thêm vào không đổi `mbmap`. Khóa mà trình đọc cũ sẽ hiểu sai nếu bỏ qua thì cần phiên bản chính mới.
- Tệp schema được đặt tên theo phiên bản chính (`mbmap-2.schema.json`) và trong phạm vi đó chỉ thêm khóa tùy chọn.

## 9. Đối chiếu bản đồ với thiết bị đang kết nối

Công cụ đọc thanh ghi nhận dạng (§4.7), hoặc câu trả lời nhận dạng do `identify` mô tả (§4.8), của thiết bị đang kết nối **SHOULD** so chúng với bản đồ, để người dùng không tin giá trị từ bản đồ viết cho model hay firmware khác. Nó cũng có thể cho người dùng tự khai model hoặc firmware khi thiết bị không báo.

Mỗi phép kiểm tra có một trong ba kết quả:

| Kết quả | Model | Firmware |
|---|---|---|
| **match** | Model của thiết bị, so không phân biệt hoa thường và khoảng trắng quanh, là một trong `models` (hoặc `model`) | Phiên bản của thiết bị nằm trong `firmware_min` … `firmware_max` |
| **mismatch** | Không phải | Nằm ngoài dải |
| **unknown** | Bản đồ không có thanh ghi `"model"`, không đọc được, hoặc không cho giá trị | Bản đồ không có thanh ghi `"firmware"`, không đọc được, không tìm thấy chuỗi phiên bản trong đó, hoặc bản đồ không khai báo dải |

Công cụ làm gì với từng kết quả:

- **match**: không có gì cần báo; công cụ **MAY** cho biết thiết bị đã được nhận ra.
- **mismatch**: công cụ **SHOULD** cảnh báo rõ, nói bản đồ kỳ vọng gì và thiết bị báo gì, và **SHOULD** hỏi xác nhận trước lệnh ghi đầu tiên vào thiết bị. Nó **MUST NOT** ngừng đọc vì chuyện này: đọc vô hại, và người dùng có thể biết rõ hơn (thiết bị dán nhãn lại, firmware mới hơn vẫn giữ các thanh ghi đó).
- **unknown**: không phải vấn đề. Đa số thiết bị không báo model hay firmware, và đa số bản đồ áp dụng cho mọi firmware. Công cụ **MUST NOT** coi là mismatch, và **MAY** nhắc rằng bản đồ khai báo một dải firmware không kiểm tra được.

Thanh ghi có dải firmware riêng (§3.2):

- Khi **biết** firmware, công cụ **SHOULD** chỉ dùng thanh ghi có dải bao gồm nó: các thanh ghi khác không tồn tại trên thiết bị này, và một tên thanh ghi dùng chung cho nhiều dải firmware khi đó chỉ là một thanh ghi.
- Khi **không biết** firmware, công cụ **SHOULD** đọc mọi thanh ghi và **SHOULD** chỉ ra cái nào phụ thuộc firmware (ví dụ "firmware 2.1 trở lên"), và **MAY** cho người dùng chọn phiên bản.

Bản đồ không có `models`, `firmware_min`, `firmware_max` và thanh ghi nhận dạng thì không được đối chiếu với gì, điều này đúng với bản đồ áp dụng cho mọi thiết bị cùng model.

## 10. Tệp cũ

Phiên bản 1 của định dạng, dựa trên CSV, đã lỗi thời. Trình đọc mới không cần hỗ trợ; tệp định dạng đó có thể chuyển đổi bằng [`tools/migrate/migrate.py`](tools/migrate/migrate.py) (xem [legacy/v1](https://github.com/nobrega8/mbmap-library/tree/legacy/legacy/v1)).
