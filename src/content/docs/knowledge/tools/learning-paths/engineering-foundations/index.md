---
title: "工程基础学习路线（Git / Linux / C++）"
description: "面向机器人、ROS 2 与 PX4 开发的 Git 版本协作、Ubuntu 24.04/26.04 Linux 工程环境与现代 C++17/20 学习路线。"
editUrl: false
---

路径位置：[学习路线总览](/knowledge/tools/learning-paths/) → 工程基础 → [ROS 2 与 PX4](/knowledge/tools/learning-paths/ros2-px4/)

本路线覆盖 Git、Linux 与现代 C++ 三部分前置能力，按版本协作 $\to$ Linux 系统与环境隔离 $\to$ 现代 C++ 与构建测试的顺序推进。

### 2026 环境基线

- **操作系统**：Ubuntu 24.04 LTS（Noble，主力生产基线）或 Ubuntu 26.04 LTS（Resolute，配合 ROS 2 Lyrical）；命令行基础可在 WSL2 练习，涉及 USB、串口、显卡直通或局域网服务发现时以原生 Ubuntu 为准。
- **Git 工具链**：Git 2.43+、SSH Ed25519 密钥认证、递归子模块与 `git worktree`。
- **C++ 与构建**：C++17 / C++20、GCC 13+ / Clang 18+、现代 CMake（target-based）+ Ninja + `compile_commands.json` + `clangd`、GoogleTest、GDB、ASan / UBSan。

```bash
# 上手前先确认当前系统、编译器与 Git 配置
cat /etc/os-release
g++ --version && cmake --version
git config --global --list
```

```mermaid
flowchart LR
    M1["1. Git 版本协作 (分支 / 子模块 / worktree)"] --> M2["2. Linux 工程环境 (Ubuntu 24.04·26.04 / uv / 排障)"]
    M2 --> M3["3. 现代 C++ (C++17·20 / CMake / GoogleTest)"]
    M3 --> OUT["进入 ROS 2 与 PX4 开发"]
```

---

### 模块 1：Git 版本管理与多仓库协作

#### 核心阶段安排

| 阶段 | 核心命令与工程概念 |
| --- | --- |
| 1. 本地提交与过滤 | `init`、`status`、`diff`、`add`、`commit`、`log`；配置 `.gitignore` 过滤 `build/`、`install/` 与密钥凭证 |
| 2. 安全撤销与历史定位 | `restore`（撤工作区/暂存区）、`revert`（安全回滚已推送提交）；先用 `git status` 和 `git reflog` 核对状态，不盲目 `reset --hard` |
| 3. 分支、合并与并行开发 | `switch -c`、`merge`、手动解决 `<<<<<<<` 冲突；用 `git worktree` 在同一仓库同时检出多个分支对照调试 |
| 4. 远程协作与子模块 | `clone`、`fetch`、`pull`、`push`、Pull Request；**禁止将 Token、SSH 私钥或 Wi-Fi 密码提交进仓库** |

#### 机器人多仓库工程协作铁律

1. **固定上游参考版本**：拉取 PX4、OpenVINS、`px4_msgs` 等上游仓库时，先用 `git describe --tags`、`git rev-parse HEAD` 与 `git submodule status` 锁定精确版本；子模块异常时执行 `git submodule sync --recursive && git submodule update --init --recursive`。
2. **嵌套仓库边界**：ROS 2 工作区内的 `src/<pkg>` 与底层固件常各自维护独立 `.git` 历史，操作前务必在目标子仓库内确认 `git status`，防止在父目录误判树状态。
3. **保护未提交工作树**：提交或汇报实测结果前运行 `git diff --check` 消除空白冲突，不要轻易执行 `git clean -fdx` 误删他人或未保存成果。

---

### 模块 2：Linux 工程环境与机载排障

#### 核心阶段安排

| 阶段 | 核心内容 |
| --- | --- |
| 1. 文件、文本与管道 | 路径、软硬链接、`rg`/`grep`、`find`、`awk`、`sed`、I/O 重定向与 `man` |
| 2. 权限与环境 | 用户/组、`chmod`/`chown`、`sudo`、串口权限（将用户加入 `dialout` 组免 `sudo` 访问 `/dev/ttyUSB*` / `/dev/ttyACM*`） |
| 3. 软件包与现代环境隔离 | `apt` / `dpkg`；Ubuntu 24.04+ 采用 DEB822 软件源格式 `/etc/apt/sources.list.d/ubuntu.sources`（修改前先 `cp -p` 备份，核对发行代号 `noble`/`resolute`） |
| 4. 进程与服务监控 | `ps`、`top`/`htop`、`kill` 信号、`systemctl`、`journalctl` 查看服务日志 |
| 5. 网络、端口与远端会话 | `ip`、`ss -tulnp`、`ping`、`curl`；SSH 密钥登录、`scp`/`rsync` 与 `tmux` 持久会话 |
| 6. 自动化脚本 | Bash 脚本规范与 `shellcheck` 静态检查 |

#### 现代 Python 与 WSL2 隔离规范

- **推荐轻量包管理**：AI / 算法脚本优先使用 `uv` 或 `pixi` / Miniforge 隔离虚拟环境，避免污染系统 Python；在独立虚拟环境运行 YOLO / PyTorch 等深度学习推理前，务必执行 `unset PYTHONPATH` 隔离 `/opt/ros/<distro>`，防止底层依赖冲突。
- **WSL2 防宿主 PATH 污染**：在 `/etc/wsl.conf` 的 `[interop]` 段设置 `appendWindowsPath=false` 并执行 `wsl --shutdown` 重启，避免 Windows 侧 Anaconda 或旧 `protoc` 污染 Linux 编译时的 Protobuf 头文件查找（详见 [PX4 + Gazebo 仿真安装指南](/knowledge/research/flight-control/px4-gazebo-simulation-setup/)）。
- **机载端端口排障**：在 Jetson 上联调前用 `ss -tulnp` 核对 UDP/TCP 端口占用（防止录包工具与在线网桥争抢端口），用 `ps aux | grep -E 'px4|gz'` 清理残留仿真进程。

---

### 模块 3：现代 C++ 与机器人代码分层

#### 核心阶段安排

| 阶段 | 核心内容 |
| --- | --- |
| 1. 编译链路与基础语法 | 预处理/编译/汇编/链接、Debug/Release；值、引用、`const`、`struct`、`enum class` |
| 2. STL 与现代特性 | `std::vector`、`std::string_view`、`std::array`、`std::unordered_map`、`std::optional`、`<algorithm>` |
| 3. 所有权与生命周期 | RAII、`std::unique_ptr` / `std::shared_ptr`、移动语义，明确每个资源由谁持有与析构 |
| 4. 泛型、Lambda 与并发 | 函数模板、Lambda 捕获（严防异步回调悬空引用）；`std::thread`、`std::mutex`、`std::atomic` |
| 5. 现代 CMake 与测试 | target-based CMake + GoogleTest + ASan/UBSan 内存越界与未定义行为排查 |

练习阶段建议开启严格告警与导出 `compile_commands.json` 配合 `clangd` 实时静态诊断：

```bash
g++ -std=c++17 -Wall -Wextra -Wpedantic -Wconversion -g main.cpp statistics.cpp -o statistics
```

#### 机器人工程分层与错误契约

- **纯 C++ 核心与 ROS 解耦**：算法、状态机与二进制帧解包库不直接依赖 `rclcpp`，确保主机端可直接用 GoogleTest 快速离线测试（参见 [PX4 + ROS 2 Offboard 与 External Mode 架构指南](/knowledge/research/flight-control/px4-ros2-offboard-architecture/)）。
- **目标传播（Target-based CMake）**：使用 `PUBLIC` / `PRIVATE` / `INTERFACE` 精确管理头文件路径（配合 `$<BUILD_INTERFACE:...>` / `$<INSTALL_INTERFACE:...>`）与 C++17/20 标准要求。
- **显式错误返回与实时红线**：关键操作优先返回带 `[[nodiscard]]` 的 `Status` / `StatusOr<T>`；在飞控与高频控制环内禁止隐式堆分配与异常跨循环传播。
- **防离线单测“假通过”**：改动源码后必须先重新执行构建命令再跑 `ctest`，并核对输出不为 `Running 0 tests`。

---

### 通关自检清单

- 能熟练使用 `git switch`/`revert`/`reflog` 与递归子模块命令，并在多仓库 ROS 2/PX4 工作区中准确核对各仓 tag 与工作树状态；
- 能通过 `ip`、`ss -tulnp`、`journalctl`、`dialout` 组检查及 WSL2/Python 环境隔离，快速定位串口权限、端口冲突与编译依赖污染；
- 能搭建“纯 C++ 核心库 + 可执行程序 + GoogleTest 单元测试”的现代 CMake 工程，并在 `-Wall -Wextra -Wpedantic` 与 ASan/UBSan 下全部通过。

### 参考资料

- [Pro Git 简体中文版](https://git-scm.com/book/zh/v2.html) · [Learn Git Branching 中文版](https://learngitbranching.js.org/?locale=zh_CN)
- [Ubuntu Server Documentation](https://ubuntu.com/server/docs/) · [Ubuntu Software Package Management](https://ubuntu.com/server/docs/how-to/software/package-management/)
- [uv 官方文档](https://docs.astral.sh/uv/) · [ShellCheck](https://www.shellcheck.net/)
- [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines) · [cppreference](https://en.cppreference.com/)
- [CMake 官方教程](https://cmake.org/cmake/help/latest/guide/tutorial/index.html) · [GoogleTest User's Guide](https://google.github.io/googletest/)
- [Clang AddressSanitizer](https://clang.llvm.org/docs/AddressSanitizer.html) · [clang-tidy 官方文档](https://clang.llvm.org/extra/clang-tidy/)
- 衔接下一步：[ROS 2 与 PX4 无人机学习路线](/knowledge/tools/learning-paths/ros2-px4/) · [具身机器人全栈实战路线](/knowledge/tools/learning-paths/embodied-robotics/)
