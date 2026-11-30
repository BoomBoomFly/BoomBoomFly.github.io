---
title: "嵌入式与 FPGA 硬件学习路线"
description: "覆盖 STM32/Cube VS Code 开发、无人机航电通信总线，以及 AMD/Altera/Gowin FPGA RTL 时序收敛与 Vitis HLS 加速的硬件学习路线。"
editUrl: false
---

路径位置：[学习路线总览](/knowledge/tools/learning-paths/) → 嵌入式与 FPGA 硬件（可与 [ROS 2 与 PX4](/knowledge/tools/learning-paths/ros2-px4/) 并行按需选学）

本路线涵盖实验室硬件层的两条主线：STM32 与飞控航电总线（MCU 主线）、FPGA RTL 时序与 HLS 加速（可编程逻辑主线），直接从 32 位 MCU 与硬件描述语言起步。

```mermaid
flowchart LR
    subgraph MCU["主线 A: STM32 与航电总线"]
        S1["C / 3.3V 电路"] --> S2["CubeMX + VS Code / HAL"] --> S3["UART / SPI / I2C / CAN / DShot"] --> S4["衔接 PX4 NuttX 驱动"]
    end

    subgraph FPGA["主线 B: FPGA RTL 与 HLS (选读)"]
        F1["Verilog 与安全 FSM"] --> F2["综合 / PNR / STA / CDC"] --> F3["以太网 UDP / Vitis HLS"] --> F4["硬实时安全与异构加速"]
    end
```

---

### 主线 A：STM32 嵌入式与无人机航电总线

#### 硬件与工具链基线（2026）

- **主控芯片**：入门可使用 STM32F103 / STM32G4 最小系统板，进阶直接衔接 Pixhawk 飞控主流高性能平台 STM32H7。
- **开发工具链**：STM32CubeMX + VS Code（STM32CubeIDE for VS Code 扩展包，基于原生 CMake + `clangd` + DAP 调试），或使用传统 STM32CubeIDE；搭配 ST-LINK（SWD）调试器与逻辑分析仪。
- **电气注意**：STM32 GPIO 默认为 3.3 V 逻辑（部分引脚支持 5 V FT 容忍，接传感器或外部驱动板前必须核对 Datasheet 与原理图）。

#### 阶段安排

| 阶段 | 核心内容 |
| --- | --- |
| 1. 嵌入式 C 与电路基础 | 指针、位运算、结构体与字节序、`volatile`；上拉/下拉、开漏输出、限流电阻与万用表通断/电压检测 |
| 2. CubeMX 与 HAL/CMake | 用 `.ioc` 配置时钟树与外设，理解 `HAL_Init()`、`SystemClock_Config()`、DMA 通道及 `USER CODE` 隔离区 |
| 3. 核心片上外设 | GPIO、EXTI 外部中断、定时器编码器/PWM、ADC 采样、UART + DMA/IDLE 接收 |
| 4. 串行与无人机航电总线 | UART/SPI/I²C 关键时序、单字节中断状态机解包；CAN 2.0B/FD 与 DroneCAN（120 Ω 差分终端）、CRSF 双向 / SBUS 反相、DShot 与双向 DShot |
| 5. 关节执行器、RTOS 与实时控制 | 区分 QDD 准直驱、谐波关节与 SEA 特性；理解 PMSM FOC、MIT 5 参数混合阻抗控制（$\tau_{\text{ff}} + K_p\Delta q + K_d\Delta\dot{q}$）与 CAN-FD / EtherCAT（SOEM/IgH）实时总线；掌握线程、非阻塞调度与 Linux `PREEMPT_RT` / PX4 NuttX WorkQueue |

#### 关键通信工程规范

- **UART / SPI / I²C 排障要点**：SPI 属同步全双工交换（读从机需发哑字节提供时钟，核对 CPOL/CPHA）；I²C 在 `SCL=1` 时 `SDA` 必须稳定，遇从机异常拉死 `SDA` 时可发 9 个 `SCL` 脉冲解锁。
- **串口中断状态机**：在 `HAL_UART_RxCpltCallback()`（或 DMA IDLE 回调）中仅完成收字节与状态机入帧（帧头 $\to$ 长度 $\to$ 负载 $\to$ 校验），主循环再做解包与物理量转换。
- **ESP8266 无线串口**：调试前先发 `AT+GMR` 查固件版本；退出透传发不带 `\r\n` 的 `+++`；严禁把真实 Wi-Fi SSID 与密码写入代码或笔记。
- **延伸专题**：[嵌入式与机器人通信协议指南](/knowledge/research/perception-localization/embedded-and-robot-communication/)（含 Linux TCP Socket 与多跳 UDP 事务契约）。

---

### 主线 B：FPGA RTL 设计与 HLS 硬件加速（选读）

> 适用场景：硬实时物理安全急停仲裁、高精度多路编码器/PWM、高速以太网/传感器前端聚合作业或图像/矩阵异构加速。

#### 工具链选择（2026）

- **AMD / Xilinx**：Vivado & Vitis HLS 2026.x（采用分级许可模型，Basic 免费档覆盖 7-Series/Zynq 等常用入门与教学器件；约束文件为 `.xdc`）。
- **Altera（原 Intel FPGA，现已独立运营）**：Quartus Prime Pro/Standard 26.x（约束文件为 `.qsf` / `.sdc`）。
- **高云（Gowin）**：云源工具链（`.cst` / `.sdc`），常见于国产实板与以太网项目。

#### 阶段安排

| 阶段                      | 核心内容                                                                                                                   |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 1. 数字电路与安全 RTL          | 组合/时序逻辑、阻塞 `=` 与非阻塞 `<=`、三段式安全状态机（独热码、急停/超时优先恢复、带 `default` 防锁死）及自检 Testbench（Verilog / cocotb）                        |
| 2. 综合实现与片上抓取            | 综合、布局布线（PNR）、ILA / SignalTap / GAO 在线逻辑分析；软核协同工程保留 ELF/BIN/位流哈希可追溯链                                                    |
| 3. 高速接口与数据通路            | UART/SPI/I²C 控制器、AXI4-Stream 与以太网 MAC/UDP 数据流缓冲与背压处理                                                                   |
| 4. 时序收敛与 CDC            | 读懂 PNR 后 STA 报告（WNS/WHS/WPWS）；单比特两级同步器或 Req-Ack 握手，多比特流用格雷码异步 FIFO；严禁滥用 `false_path` 掩盖真跨时钟域路径                         |
| 5. Vitis HLS 与 PS-PL 协同 | 用 Vitis HLS 跑通 `csim → syn → cosim`，优化 `pipeline II=1`、`array_partition`/`array_reshape`、`dataflow` 及 Zynq/PYNQ DMA 联调 |

#### 实板开源参考

- [TangPrimer-20K examples](https://github.com/sipeed/TangPrimer-20K-example)：Gowin 器件工程结构与外设/以太网 bring-up 参考
- [Project F Explore](https://github.com/projf/projf-explore)：现代 Verilog / SystemVerilog 模块与仿真实践
- [FPGA 软硬件协同与时序设计指南](/knowledge/research/robotics-intelligence/fpga-hw-sw-codesign/) · [具身机器人全栈实战路线](/knowledge/tools/learning-paths/embodied-robotics/)（阶段 4～8）

---

### 通关自检清单

- **MCU 主线**：能基于 STM32CubeMX + VS Code/CMake 配置定时器 PWM/编码器、UART 中断状态机与 SPI/I²C 外设，并能解释 CAN 终端电阻（并联 ~60 Ω）与 DShot/CRSF 信号约束；
- **FPGA 主线**：能独立手写三段式安全状态机与自检 Testbench，正确实现跨时钟域两级同步器与格雷码异步 FIFO，并在 PNR 后读懂 WNS/WHS 时序报告。

### 参考资料

- [STM32Cube for Visual Studio Code 文档](https://www.st.com/en/development-tools/stm32cube-for-vscode.html) · [STM32CubeMX 官方页面](https://www.st.com/en/development-tools/stm32cubemx.html)
- [AMD Vivado Design Suite 入门指南](https://docs.amd.com/) · [AMD Vitis HLS 文档](https://docs.amd.com/)
- [Altera Quartus Prime 软件支持文档](https://www.altera.com/products/design-software/fpga-design/quartus-prime)
- [FPGA 软硬件协同与时序设计指南](/knowledge/research/robotics-intelligence/fpga-hw-sw-codesign/) · [嵌入式与机器人通信协议指南](/knowledge/research/perception-localization/embedded-and-robot-communication/)
