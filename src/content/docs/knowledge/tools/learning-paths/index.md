---
title: "学习路线总览"
description: "覆盖工程基础（Git/Linux/C++）、ROS 2 与 PX4、嵌入式与 FPGA 硬件、机器人算法、AI Agent 与具身全栈实战的 2026 实验室学习导航。"
editUrl: false
---

全站学习路线分为一条主线底座、一条并行硬件线与四个进阶方向，使用 Ubuntu 24.04/26.04、ROS 2 Jazzy/Lyrical 与 PX4 v1.18.0 作为环境基线：

### 核心路线图

```mermaid
flowchart LR
    BASE["工程基础 (Git / Linux / C++17·20)"] --> ROS["ROS 2 (Jazzy/Lyrical) 与 PX4 (v1.18)"]
    BASE --> HW["嵌入式与 FPGA 硬件 (并行选学)"]
    ROS --> ALGO["机器人算法 (运动学 / SLAM / 规划 / 控制)"]
    ROS --> AGENT["AI Agent 与具身策略 (RL / VLA / Sim2Real)"]
    ROS --> FULL["具身机器人全栈实战 (阶段 00–13)"]
    HW --> FULL
```

| 路线 | 定位 | 核心覆盖内容 |
| --- | --- | --- |
| 1. [工程基础学习路线](/knowledge/tools/learning-paths/engineering-foundations/) | 主线起点 | Git 多仓库/子模块、Ubuntu 24.04/26.04（`uv`/`pixi`/WSL2 隔离）、现代 C++17/20 + CMake + GoogleTest |
| 2. [ROS 2 与 PX4 无人机学习路线](/knowledge/tools/learning-paths/ros2-px4/) | 无人机主干 | ROS 2 Jazzy/Lyrical（Executor/零拷贝/DDS/`ros2_control`/URDF）+ Gazebo Harmonic/Jetty + PX4 v1.18.0（uXRCE-DDS & Zenoh、MAVLink 签名、External Mode 与台架测试） |
| 3. [嵌入式与 FPGA 硬件学习路线](/knowledge/tools/learning-paths/embedded-and-fpga/) | 并行硬件线 | STM32Cube VS Code / STM32H7 / CAN-DroneCAN / CRSF-DShot / 关节 FOC 与 `PREEMPT_RT`；AMD Vivado 2026 / Altera Quartus 26 / Gowin RTL、CDC 与 Vitis HLS |
| 4. [机器人算法学习路线](/knowledge/tools/learning-paths/robotics-algorithms/) | 算法进阶 | 运动学与 Pinocchio 多体动力学底座、几何视觉/3DGS、ESKF/因子图/FAST-LIVO2、EGO-Planner/MPPI、$SE(3)$ 几何控制 / MPC / WBC |
| 5. [AI Agent 开发学习路线](/knowledge/tools/learning-paths/agent/) | 智能体进阶 | 通用 Agent 四层工程栈（Workflow 选型、MCP 与 Skills、上下文治理、LangGraph、评测护栏）与具身双系统 / VLA 衔接 |
| 6. [具身机器人全栈实战路线](/knowledge/tools/learning-paths/embodied-robotics/) | 纵向收口 | 从 C++17/20、二进制帧、FPGA 安全闭环到 ROS 2 Jazzy、VIO 与 PX4 v1.18 自治的 14 阶段系统工程实战 |

> 有基础的话直接从对应专题开始即可，不必从头看。

### 按方向分流建议

| 目标方向 | 推荐学习组合 | 核心配套专题 |
| --- | --- | --- |
| **飞控与无人机自治** | 工程基础 → ROS 2 与 PX4 → 机器人算法 | [无人机平台与自主导航架构](/knowledge/research/flight-control/uav-platform-and-autonomy-architecture/) · [PX4 Offboard 与 External Mode](/knowledge/research/flight-control/px4-ros2-offboard-architecture/) · [ROS 2 性能优化与硬件驱动](/knowledge/research/flight-control/ros2-performance-and-hardware-drivers/) |
| **感知定位与 SLAM** | 工程基础 → ROS 2 与 PX4 → 机器人算法 | [视觉感知与点云建图](/knowledge/research/perception-localization/vision-pointcloud-and-mapping/) · [状态估计与 SLAM 融合](/knowledge/research/perception-localization/state-estimation-and-slam/) · [VIO 接入 PX4](/knowledge/research/perception-localization/vio-px4-integration/) |
| **运动学与具身策略** | 工程基础 → ROS 2 与 PX4 → 机器人算法 | [机器人运动学与多体动力学](/knowledge/research/robotics-intelligence/robot-kinematics-and-dynamics/) · [具身智能策略与 Sim-to-Real 部署](/knowledge/research/robotics-intelligence/embodied-ai-sim2real-and-vla/) |
| **嵌入式与 FPGA 硬件** | 工程基础 → 嵌入式与 FPGA 硬件 → 具身全栈实战 | [FPGA 软硬件协同与时序设计](/knowledge/research/robotics-intelligence/fpga-hw-sw-codesign/) · [嵌入式与机器人通信](/knowledge/research/perception-localization/embedded-and-robot-communication/) |
| **具身 AI Agent** | 工程基础 → ROS 2 与 PX4 → AI Agent 开发 | [具身 AI Agent 与 ROS 2 安全集成](/knowledge/research/robotics-intelligence/embodied-agent-ros2-integration/) · [具身智能策略与 Sim-to-Real 部署](/knowledge/research/robotics-intelligence/embodied-ai-sim2real-and-vla/) |

### 通关原则

每学完一个阶段，建议完成三件事：独立写出最小可运行工程、补充异常输入测试或故障注入、用结构图与实测日志记录“已证明 / 未证明”的边界，再进入下一阶段。
