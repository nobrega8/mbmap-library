# 兼容性

读取 `.mbmap` 文件的工具，以及它们各自支持格式（[SPEC.md](SPEC.md)）的哪些部分。

## 工具

| 工具 | 简介 | 对映射表的处理 |
|---|---|---|
| <img src="https://raw.githubusercontent.com/nobrega8/modbench/main/assets/icon.svg" width="20" height="20" alt="" align="top"> [Modbench](https://github.com/nobrega8/modbench) | 适用于 Windows、Linux 和 macOS 的 Modbus TCP/UDP/RTU/ASCII 客户端，带命令行（`modbench-cli`）和 MCP 服务器 | 打开映射表，并按寄存器名称读取（和写入）设备；浏览和下载本库；运行依照映射表构建的模拟设备。命令行方面：`validate` 和 `convert` 映射表，`map` 从设备读取映射表的所有寄存器；MCP 工具 `read_map` 和 `validate_map` 为 AI 助手提供同样的功能 |
| <img src="../../site/assets/tools/scanbus-br.png" width="20" height="20" alt="" align="top"> [ScanBus-BR](https://github.com/ortegahernandes/ScanBus-BR-Simulator-Modbus) | 适用于 Windows 和 Linux 的免费 Modbus RTU/TCP 主站、从站模拟器和 RTU 嗅探器（自 5.2.0 版起） | 搜索本库并显示设备的寄存器（名称、功能码、地址）；将寄存器名称导入为别名，并填入第一个寄存器的功能码、起始地址、类型和字节序，以及映射表的单元 ID、波特率、校验位和停止位。其主表读取连续的块（起始地址和数量），而不是按名称读取单个寄存器；点击某个寄存器会在单独的窗口中打开该寄存器。自 5.3.0 起，寄存器窗口（Alpha）列出所选设备的全部寄存器；5.3.1 增加了过滤器以及功能码组和固件选择器。显示每个映射表的状态，并可将映射表保存为 CSV（仅寄存器）、TXT 或 RTF（含说明和备注） |
| <img src="../../site/assets/tools/mtui.png" width="20" height="20" alt="" align="top"> [MTUI](https://github.com/inowattio/MTUI) | 键盘驱动的终端 Modbus TCP/RTU 客户端，适用于 Windows、Linux 和 macOS，并有网页演示（自 1.6.0 版起） | 导入粘贴的映射表：每个寄存器被固定并以其名称和单位标注，还会获得一条规则，用于解码其类型、字节序和字序、比例、偏移和对照表。无法解码的寄存器（多位字段）只保留标签。自 1.11.0 起，Library 视图可搜索本库并导入所选映射表；自 1.12.0 起，可将其标签和规则导出为新映射表，输出到剪贴板或文件 |
| <img src="../../site/assets/tools/modbus-tools.png" width="20" height="20" alt="" align="top"> [Modbus Tools](https://github.com/serhmarch/ModbusTools) | Modbus 客户端（ModbusClient）和服务器模拟器（ModbusServer），适用于 Windows 和 Linux，支持 TCP、UDP、RTU 和 ASCII（尚未发布：该支持已合并到 `v0.5dev` 分支） | `.mbmap.json` 文件可作为整个项目打开和保存（File › Open 和 Save，以及 Import Project）：端口、设备和包含所有寄存器的数据视图。**Data › Import Data View…** 和 **Import Items…** 也接受该文件，数据视图及其条目可再导出为映射表。每个寄存器成为一个数据视图条目（地址、格式、字节序和字序、比例、偏移、单位、访问权限，以及包含名称和描述的备注），视图以映射表命名。带 `bit` 或 `bits` 的寄存器成为一个位或位字段条目 |
| <img src="../../site/assets/tools/open-modscan.png" width="20" height="20" alt="" align="top"> [Open ModScan](https://github.com/sanny32/OpenModScan) | 适用于 Windows 和 Linux 的免费 Modbus 主站（客户端）（已合并到 `dev` 分支，尚未发布：1.16.2 版没有它） | File › Open 接受 `.mbmap.json` 文件：寄存器按区域、显示模式和字节序分组到各个窗口（最多容许 10 个地址的空隙，且在读取限制之内），每个窗口设置好点类型、起始地址、长度、设备 ID、地址基数和显示模式，寄存器名称（含单位和比例）作为地址说明。超过 8 个窗口的映射表会打开一个列表供选择。File › Device Map Library 会下载本库的索引，带筛选地列出映射表，并打开所选的那个 |
| <img src="../../site/assets/tools/modbuslens.png" width="20" height="20" alt="" align="top"> [ModbusLens](https://github.com/CraftParking/ModbusLens) | 适用于 Windows 和 Linux 的 Modbus TCP/RTU 客户端、服务器模拟器和网络诊断工具（已合并到 `main`，尚未发布：2.4.0 不含此功能） | **Profiles › mbmap Library** 按厂商或型号搜索本库，**Import .mbmap** 打开文件。映射表会转换为配置文件，可预览、作为标签应用或保存：地址、类型、字序、比例、偏移和分组，单位、说明和翻译表写入每个标签的注释；同一寄存器的各个位合并为一个带位名称的 `Bool` 标签。`sources` 中的文档列在 Datasheet 页面上 |
| <img src="../../site/assets/tools/mbscada.png" width="20" height="20" alt="" align="top"> [mbSCADA](https://github.com/kostyk348/mbscada-rs) | 用于 Modbus TCP、RTU 和 ASCII 的 Modbus 轮询与 SCADA 工具，用 Rust 编写（1.15.0 起） | 导入 `.mbmap.json` 文件（单独或在文件夹中）会把寄存器变成轮询：区域决定功能码，名称作为行标签，并保留比例、偏移和单位。区域、格式、比例、偏移、单位和分组都相同的相邻寄存器共用一个轮询。无法显示的寄存器会被跳过，并在控制台中列出 |
| <img src="../../site/assets/tools/fluenthmi-studio.png" width="20" height="20" alt="" align="top"> [FluentHMI Studio](https://github.com/txp666/FluentHMI-Studio) | C++/Qt 可视化 HMI 设计器，支持串口、TCP、MQTT、UDP 和 CAN 数据绑定，并可导出为独立应用（已合并到 `main`，尚未发布：0.10.7 没有） | 点表导入向导和连接卡的 `modbusMapFile` 附件会读取 `.mbmap.json` 文件：每个寄存器成为一个数据点（名称、分组、区域、地址、类型、字节和字顺序、比例、偏移、单位、访问权限、写入限值、描述和翻译表），可绑定到控件。预览中，没有对应关系的寄存器会列为问题；附件会跳过它们。格式错误的文件会被拒绝，并指出出错的寄存器 |

## 按功能的支持情况

图例：**Yes** 支持 · **Kept** 读取并写回，但不显示 · **—** 不支持或未说明。

| 功能（SPEC.md 章节） | <img src="https://raw.githubusercontent.com/nobrega8/modbench/main/assets/icon.svg" width="16" height="16" alt="" align="top"> [Modbench](https://github.com/nobrega8/modbench) | <img src="../../site/assets/tools/scanbus-br.png" width="16" height="16" alt="" align="top"> [ScanBus-BR](https://github.com/ortegahernandes/ScanBus-BR-Simulator-Modbus) | <img src="../../site/assets/tools/mtui.png" width="16" height="16" alt="" align="top"> [MTUI](https://github.com/inowattio/MTUI) | <img src="../../site/assets/tools/modbus-tools.png" width="16" height="16" alt="" align="top"> [Modbus Tools](https://github.com/serhmarch/ModbusTools) | <img src="../../site/assets/tools/open-modscan.png" width="16" height="16" alt="" align="top"> [Open ModScan](https://github.com/sanny32/OpenModScan) | <img src="../../site/assets/tools/modbuslens.png" width="16" height="16" alt="" align="top"> [ModbusLens](https://github.com/CraftParking/ModbusLens) | <img src="../../site/assets/tools/mbscada.png" width="16" height="16" alt="" align="top"> [mbSCADA](https://github.com/kostyk348/mbscada-rs) | <img src="../../site/assets/tools/fluenthmi-studio.png" width="16" height="16" alt="" align="top"> [FluentHMI Studio](https://github.com/txp666/FluentHMI-Studio) |
|---|---|---|---|---|---|---|---|---|
| 格式版本 2，JSON（§2、§3） | Yes | Yes：来自本库的映射表 | Yes：以 JSON 粘贴，或来自本库 | Yes：仅版本 2；其他版本和无效的 JSON 会被拒绝并给出提示 | Yes：仅版本 2；其他版本会被拒绝并给出提示 | Yes：仅版本 2；其他版本和无效 JSON 会提示并拒绝 | 是：`.mbmap.json` 文件，单独或在导入的文件夹中 | 是：仅版本 2；其他版本会被拒绝并给出提示 |
| 格式版本 1，CSV（§10，已弃用） | Yes：打开时给出警告，并转换为版本 2 | — | — | — | — | — | — | — |
| 所有类型：`bool`、16/32/64 位整数、`float32`、`float64`、`string`（§6） | Yes | Yes：使用第一个寄存器或所点击寄存器的类型 | Yes | Yes：每种成为一种数据视图格式；`bool` 仅限 `coil` 和 `discrete`，`string` 每个寄存器 2 个字符 | Yes：作为显示模式显示（整数、浮点数、ANSI 字符串）；寄存器中的 `bool` 是一个位 | Yes：`string` 以十六进制显示 | 是：每种类型成为一种显示格式；`string` 以 ASCII 显示 | 是：`bool`、16/32/64 位整数、`float32`、`float64`；`string` 被跳过 |
| `byte_order` 和 `word_order`，按文件和按寄存器（§6） | Yes，并且用户可以覆盖映射表的字节序 | Yes：使用第一个寄存器或所点击寄存器的字节序 | Yes | Yes：按文件和按寄存器 | Yes：按文件和按寄存器 | 仅 `word_order`；字节交换的寄存器会标出，但不解码 | 是：每种顺序都能解码并写回 | 是：按文件和按寄存器；单个寄存器的字节交换被跳过 |
| `address_base` 0 和 1（§5） | Yes | — | Yes | Yes | Yes | Yes | 是 | 是 |
| 连接默认值：`protocol`、`unit_id`、`port`、`baudrate`、`parity`、`databits`、`stopbits`（§3） | Yes：打开映射表时自动填入 | 仅 `unit_id`、`baudrate`、`parity` 和 `stopbits`：未连接时填入，并且可以编辑 | 不读取；导出时写入（1.12.0） | 仅 `protocol`、`port`、`baudrate`、`parity`、`databits` 和 `stopbits`：用于设置项目的端口；不读取 `unit_id` | 仅 `unit_id`：各窗口的设备 ID | 显示在日志中，不应用 | 是：全部用于导入连接 | 仅 `unit_id`：设备的默认从站 ID |
| `max_read_registers`、`max_read_bits`（§3） | Yes：更长的读取会被拆分 | — | — | 是：用于设定设备的读取上限 | Yes：窗口保持在其限制之内 | — | 是：取代固定的 125 / 2000 划分 | — |
| 对照表，具名（`enums`）和内联（§4.1） | Yes：显示标签，并在写入时提供选择 | — | Yes：显示标签 | — | — | 列在标签注释中，不解码 | 是：显示标签，并在写入时提供选择 | 是：命名表和内联表，显示标签；标签含 `|` 或换行的表被跳过 |
| 哨兵值（§4.2） | Yes：显示为其标签，不计入图表和报警 | — | Yes（1.11.0）：显示为其标签，不绘入图表；高于 `0x7FFFFFFFFFFFFFFF` 的 `uint64` 值会被忽略 | — | — | — | 是：显示为其标签，不进入迷你图、趋势、CSV 日志和阈值 | — |
| 位字段，`bit` 和 `bits`（§4.3） | Yes：读取，并且写入时只修改该字段 | — | 仅 `bit`：同一寄存器的各位共用一条规则；`bits` 仅作标注 | 是：每个位或位字段一个条目，使用位或位字段格式 | Yes：以二进制显示，每一位或字段的名称在说明中 | `bit`：每个寄存器一个带位名称的 `Bool` 标签；`bits`：显示整个寄存器 | `bit` 和 1 位的 `bits`：寄存器行中的命名位；更宽的字段会被跳过，并在报告中列出 | 仅 `bit` 和 1 位的 `bits`：寄存器某一位上的点；更宽的字段被跳过 |
| 比例因子寄存器，`scale_factor`（§4.4） | Yes：指数寄存器与数值一起读取 | — | Yes | — | — | 在标签注释中注明，不应用 | 跳过，在报告中列出 | 跳过 |
| 写入限制，`write_min` 和 `write_max`（§4.5） | Yes：超出范围的值在写入前被拒绝 | — | — | — | — | — | 是：超出限值的值在写入前被拒绝 | 是：成为该点的最小值和最大值 |
| 参考值（§4.6） | Yes：显示匹配、不匹配和检查失败 | — | — | — | — | — | 是（1.18.0）：由 Check map 检查为一致、不一致或失败；不适用于 `string` 和浮点参考值 | — |
| 标识寄存器，`role`，以及 `models`（§4.7、§9） | Yes：根据映射表的型号和固件核对设备 | — | — | — | — | — | 是（1.18.0）：由 Check map 对照映射的型号和固件检查 | — |
| 来自设备的标识，使用 FC17 或 FC43 的 `identify`（§4.8、§9） | Yes：读取、校验，在保存映射表时保留，并通过“检查设备”（应用和命令行）与映射表的型号和固件比较。FC43 完整。运行指示字节不是 `0x00` 或 `0xFF` 的 FC17 应答会被 Modbus 库拒绝，因此这些设备的检查结果为未知。映射表构建器暂时还没有相应字段 | — | — | — | — | — | 是（1.18.0）：设备标识对话框中的 FC17 和 FC43；型号与 `models` 比较，固件与固件范围比较 | — |
| 单独的读取请求，`read_alone` 和 `read_group`（§4.9） | Yes：校验，并在规划读取时遵守（轮询和 Node-RED 导出）。映射表构建器暂时还没有相应字段 | 部分支持 (5.3.1)： 选择一个组会禁用“单独”，反之亦然，因为其 Modbus 库会把组与其他选中的寄存器合并为一个块，这可能失败；使用 `read_alone` 时，上方和下方的寄存器会被禁用 | — | — | — | — | 是：决定哪些寄存器共用一个轮询 | — |
| 块的各部分，`parts`（§4.10） | Yes（0.7.3）：读取、校验，在保存映射表时保留。写入列表和寄存器表将各部分显示为单独的字段；写入时由各部分组成整个块，并通过一次请求发送，读取时数值会被拆分为各部分 | — | — | — | — | — | 部分：`string` 的各部分为其行命名，`uint16` 的位部分成为命名位；32/64 位字的部分会被跳过 | — |
| 使用其他功能码读取，`function_reads`（§4.11） | — | — | — | — | — | — | — | — |
| 固件范围，按映射表和按寄存器（§3.2、§9） | Yes：一旦知道固件版本，就只读取适用的寄存器 | Yes (5.3.1)： 有固件选择器；映射表含固件寄存器时据设备填入，并可随时更改 | 按寄存器（1.11.0）：导入时输入的固件版本会跳过不适用的寄存器；映射表的范围仅作显示 | — | — | — | 仅映射级别（1.18.0）：对照设备固件检查；单个寄存器上的范围会被跳过，并在报告中列出 | — |
| `revision` 和 `revised`（§3.1） | Yes：随映射表显示 | — | Yes（1.11.0）：导入时显示 | — | — | — | — | — |
| `source`、`sources`、`notes`、`comment`（§3.3、§2） | Kept | 备注和说明：将映射表保存为 TXT 或 RTF 时包含 | — | — | — | `sources`：显示在 Datasheet 页面 | — | — |
| 校验代码（§7） | Yes：全部支持，使用相同的代码和 JSON Pointer；已对照 [`tests/`](tests/) 检查 | — | — | — | — | — | — | — |
| `x_status`（本库的约定，不属于格式） | Yes：在库和映射表选择器中显示为图标 | Yes：显示为指示标记（官方、非官方、已验证） | Yes（1.11.0）：在库中和导入时显示 | — | — | Yes：未验证的映射表会在库中和日志中标出 | — | — |

## 添加工具

正在开发读取 `.mbmap` 的工具？请遵循 [SPEC.md](SPEC.md)，并对照 [`tests/`](tests/) 中的示例文件检查：每个文件都列出了读取方必须报告的诊断信息。然后提交拉取请求，把您的工具及其支持的内容添加到本页。部分支持也可以：请说明读取了哪些部分、忽略了哪些部分。
