---
title: "ROS 2 与 PX4 无人机学习路线"
description: "面向 Ubuntu 24.04/26.04、ROS 2 Jazzy/Lyrical、Gazebo Harmonic/Jetty 与 PX4 v1.18.0（uXRCE-DDS & Zenoh）的无人机开发一体化学习路线。"
editUrl: false
---

路径位置：[学习路线总览](/knowledge/tools/learning-paths/) → [工程基础](/knowledge/tools/learning-paths/engineering-foundations/) → ROS 2 与 PX4 →（进阶：[机器人算法](/knowledge/tools/learning-paths/robotics-algorithms/) / [具身全栈实战](/knowledge/tools/learning-paths/embodied-robotics/)）

本路线把 ROS 2 与 PX4 串成端到端开发流程，基于 ROS 2 Jazzy / Lyrical、Gazebo Harmonic / Jetty 与 PX4 v1.18.0。

### 2026 版本基线选择

| 定位 | 系统与 ROS 2 | Gazebo 仿真 | PX4 与机载通信 | 适用说明 |
| --- | --- | --- | --- | --- |
| **主力推荐（生产/科研首选）** | Ubuntu 24.04 LTS + ROS 2 Jazzy LTS（EOL 2029-05） | Gazebo Harmonic LTS（`ros-jazzy-ros-gz` 原生匹配） | PX4 v1.18.0 + `px4_msgs (release/1.18)` + uXRCE-DDS / Zenoh | 文档和社区包适配较成熟的主线组合 |
| **前沿尝鲜（新硬件/Zenoh）** | Ubuntu 26.04 LTS + ROS 2 Lyrical LTS（EOL 2031-05，C++20） | Gazebo Jetty LTS（EOL 2031-05） | PX4 v1.18.0+ + `rmw_zenoh_cpp` | 适合新立项且全面采用 Zenoh RMW 的系统 |
| **存量维护（仅旧硬件）** | Ubuntu 22.04 + ROS 2 Humble（2027-05 EOL） | Gazebo Harmonic（需配 `ros-humble-ros-gzharmonic`） | 仅维护遗留 JetPack / 旧项目 | 新项目不再选用 |

> 安装核心环境可参考 PX4 官方 `Tools/setup/ubuntu.sh` 与 [PX4 + Gazebo 仿真安装指南](/knowledge/research/flight-control/px4-gazebo-simulation-setup/)（注意结合目标 ROS 2 发行版确认 `ros_gz` 桥接包版本）。

```mermaid
flowchart LR
    ROS["ROS 2 (Jazzy / Lyrical)"] <-->|"话题 / Action / 控制目标"| MID["uXRCE-DDS / Zenoh (rmw_zenoh)"]
    MID <-->|"uORB 双向桥接 + Timesync"| PX4["PX4 v1.18 (uORB / EKF2 / Mode)"]
    PX4 <-->|"MAVLink v2 签名"| GCS["QGroundControl 地面站"]
    PX4 -->|"协议输出与硬件检验"| ACT["双向 DShot / DroneCAN / bench_test 实机验收"]
```

---

### 七阶段一体化学习路径

| 阶段 | 核心内容与工程要点 |
| --- | --- |
| **1. ROS 2 通信与构建** | `ros2 node/topic/service/action/param`、`rqt_graph`；`colcon` + `ament_cmake`、`rclcpp` 节点与独立自定义接口包（`.msg`/`.srv`/`.action`） |
| **2. 内核调优、驱动抽象与排障** | Python Launch（后传入覆盖前者，及 `30` vs `30.0` 类型匹配）；Executor 与 CallbackGroup 隔离、Composition + `unique_ptr` 零拷贝与 Loaned Messages；DDS（Fast DDS / Cyclone DDS / Zenoh）QoS 与 Linux UDP `rmem_max` 调优；`LifecycleNode`、TF2 非阻塞查表、`message_filters` 与 MCAP 录包；URDF/Xacro（REP-103/105）、`ros2_control` `SystemInterface` 与 `udev` 外设驱动规范；边缘低内存编译与 Overlay 隔离 |
| **3. PX4 仿真与固件内核** | `make px4_sitl gz_x500` + QGroundControl 完成起飞/航点/返航；理解 NuttX WorkQueue 非阻塞约束、uORB 发布订阅、`rcS` 启动脚本、参数迁移脚本 `Tools/migrate_param_file.py` 与 ULog 日志分析 |
| **4. 飞控外部通信与安全链路** | uXRCE-DDS 与 PX4 v1.17–v1.18 树内 Zenoh（`rmw_zenoh_cpp`）对比：共用 `dds_topics.yaml` 数据源、`Timesync` 时钟同步；v1.18 标准 MAVLink v2 签名（移除 `MAV_SIGN_CFG`，使用 SD 卡 `/mavlink/mavlink-signing-key.bin` 与全链路 `SETUP_SIGNING`）；DroneCAN SD 卡 `.uavcan.bin` OTA |
| **5. Offboard 与 External Mode** | 基于 `px4-ros2-interface-lib` 区分 Direct Offboard 与 Owned Mode / `ModeExecutor`（含固定翼 `FwLateralLongitudinalSetpointType` 与无人车 `RoverSetpointTypes`）；Setpoint 优先停留在 `Goto` / `Trajectory` 层；严守单 Writer 与防“新鲜度洗白” |
| **6. 外部视觉定位与多源融合** | 严格执行 ROS（ENU/FLU）$\to$ PX4（NED/FRD）坐标与协方差转换及五层 EKF2 验收；了解 v1.18 多 GNSS 独立参数（`SENS_GPSn_*`）与 EKF2 融合最多 4 路外部定位源空中切换，以及 MicroStrain / `sbgECom` 外部 INS 接入 |
| **7. 真机安全与台架资质** | 双向 DShot eRPM 动态陷波滤波；注意 v1.18 RC Override 改为按摇杆拨动速率触发；利用 v1.18 `Tools/bench_test`（`px4bench`）无桨台架自动化验收与 SPDX 2.3 SBOM 溯源；落实 Remote ID / GNSS / 降落伞 Failsafe 与双人安全复核 |

---

### 工程红线与避坑速查

1. **串口抢占冲突**：使用串口连接 `uxrce_dds_client`（如 `TELEM2`）前，务必先将对应端口的 MAVLink 关闭（如 `MAV_1_CONFIG = 0`）并重启飞控。
2. **ROS 2 QoS 静默丢包**：使用 uXRCE-DDS 订阅 `/fmu/out/*` 话题时，节点须采用 **`BestEffort`** 可靠性策略（`rmw_qos_profile_sensor_data`），否则 `ros2 topic list` 可见但收不到数据。
3. **Overlay 隔离检查**：怀疑运行到旧编译产物时，先用 `ros2 pkg prefix <pkg>` 核对包路径，禁止在同一终端混载多个工作空间。

---

### 通关自检清单

- 能在 Ubuntu 24.04 + ROS 2 Jazzy + Gazebo Harmonic + PX4 v1.18.0 中独立完成自定义接口包构建、仿真飞行、uXRCE-DDS/Zenoh 话题互通与 ULog 日志定位；
- 能用纯 C++ 状态机 + GoogleTest 验证 Offboard 超时、定位过期与人工接管边界，并完成 ENU/FLU $\to$ NED/FRD 转换与 EKF2 融合验收；
- 能通过 `Tools/bench_test`（或无桨台架检查清单）完成传感器校准、双向 DShot eRPM 验证、RC Override 速率接管与双人安全复核。

### 相关资料与参考文献

- **站内专题指南**：[ROS 2 性能优化与硬件驱动架构指南](/knowledge/research/flight-control/ros2-performance-and-hardware-drivers/) · [PX4 + Gazebo 仿真安装指南](/knowledge/research/flight-control/px4-gazebo-simulation-setup/) · [PX4 + ROS 2 Offboard 与 External Mode 架构指南](/knowledge/research/flight-control/px4-ros2-offboard-architecture/) · [视觉里程计接入 PX4 指南](/knowledge/research/perception-localization/vio-px4-integration/) · [无人机平台设计与自主导航架构](/knowledge/research/flight-control/uav-platform-and-autonomy-architecture/)
- **ROS 2 & Gazebo 官方**：[ROS 2 Jazzy 文档](https://docs.ros.org/en/jazzy/) · [ROS 2 Lyrical 文档](https://docs.ros.org/en/lyrical/) · [Gazebo 安装与 ROS 兼容矩阵](https://gazebosim.org/docs/harmonic/ros_installation/)
- **PX4 v1.18 官方文档**：[PX4 User & Developer Guide](https://docs.px4.io/main/en/) · [PX4 ROS 2 & Zenoh 指南](https://docs.px4.io/main/en/ros2/user_guide) · [MAVLink 协议与签名](https://mavlink.io/en/) · [MAVSDK-Python 快速开始](https://mavsdk.mavlink.io/main/en/python/quickstart.html) · [QGroundControl 指南](https://docs.qgroundcontrol.com/)
