---
title: "机器人运动学与多体动力学建模指南"
description: "涵盖 SO(3)/SE(3) 刚体位姿变换、DH 与旋量指数积正运动学、解析/数值/QP 逆运动学、雅可比与奇异分析、Pinocchio 刚体动力学及轮式/足式底盘运动学。"
editUrl: false
---

运动学与刚体动力学是状态估计、运动规划、机械臂控制与多足协同共同的几何与物理底座。很多 ROS 2 外参对齐错误、机械臂奇异抖动或力控关节估算失真，根源都在坐标系变换、雅可比映射或动力学递推约定混淆。

```mermaid
flowchart LR
    T["1. SO(3)/SE(3) 刚体变换"] --> FK["2. DH / PoE 正运动学"]
    FK --> IK["3. 解析 / DLS / QP 逆运动学"]
    FK --> JAC["4. 雅可比 J 与静力对偶"]
    JAC --> IK
    JAC --> DYN["5. RNEA/CRBA 多体动力学 (Pinocchio)"]
    T --> MOB["6. 差速 / 麦轮 / 阿克曼 / 多足底盘"]
    IK --> MOB
```

---

### 1. 三维刚体位姿与空间变换

- **旋转表示选型**：
  - 旋转矩阵 $R \in SO(3)$：无奇异、可直接做矩阵复合与向量变换，是坐标变换与协方差传播 $P' = R P R^T$ 的内部计算标准；
  - 单位四元数 $q = (w, x, y, z)$：仅 4 个数、无万向节死锁、支持 SLERP 平滑插值，注意 $q$ 与 $-q$ 表示同一旋转（插值前须检查点积取同半球）且库间 `(x,y,z,w)` 与 `(w,x,y,z)` 顺序差异；
  - 欧拉角（RPY）：仅用于人机交互展示，严禁直接插值或用于大姿态飞控状态积分（$\pm 90^\circ$ 俯仰角存在万向节死锁）。
- **齐次变换矩阵 $SE(3)$**：
  $$
  T_{AB} = \begin{bmatrix} R_{AB} & p_{AB} \\ 0 & 1 \end{bmatrix}, \qquad T_{AB}^{-1} = \begin{bmatrix} R_{AB}^T & -R_{AB}^T p_{AB} \\ 0 & 1 \end{bmatrix}
  $$
  求逆不可直接调用通用 $4\times 4$ 矩阵求逆，应利用正交旋转矩阵转置构建以保证数值正交性与速度。
- **运动旋量（Twist）与伴随变换**：速度向量与角速度组成六维旋量 $\mathcal{V} = [\omega^T, v^T]^T$，跨坐标系搬运速度时须通过 $6\times 6$ 伴随矩阵 $\operatorname{Ad}_{T}$ 同步处理旋转与交叉项 $[p]_\times R$，不可只乘旋转矩阵 $R$。

---

### 2. 正运动学与 DH / PoE 建模

- **标准 DH（SDH）vs 改进 DH（MDH）**：SDH 将连杆坐标系 $\{i\}$ 建在关节 $i+1$ 轴线，MDH 建在关节 $i$ 轴线；同一型号机械臂若混用 SDH 与 MDH 参数表会导致末端位姿错位。
- **旋量指数积公式（PoE）**：选定零位位形 $M \in SE(3)$ 及各关节在基系下的螺旋轴 $\mathcal{S}_i$，末端位姿由 $T(\theta) = e^{[\mathcal{S}_1]\theta_1}\cdots e^{[\mathcal{S}_n]\theta_n} M$ 给出，避开了 DH 相邻平行轴奇异跳变。
- **URDF 一致性校验**：工程上务必使用与仿真/控制完全一致的 URDF 树对解析正运动学模型做多组随机关节角交叉比对，确保位置误差 $< 10^{-6}\,\text{m}$。

---

### 3. 逆运动学（IK）求解选型

| 求解方法 | 典型方案 | 优点 | 适用场景 |
| --- | --- | --- | --- |
| **解析法（Closed-form）** | 几何推导、Pieper 准则（6 轴球腕解耦）、IKFast | 微秒级求出全部合法多解分支、无迭代发散 | 工业 6-DoF 机械臂、多足单腿 3-DoF 实时 IK |
| **数值迭代（DLS）** | 阻尼最小二乘 $\Delta q = J^T(JJ^T + \lambda^2 I)^{-1} e$ | 通用任意构型、在奇异点附近可抑制关节超速 | 通用串联机械臂末端跟踪 |
| **优化型 QP-IK** | Pink / Mink / TRAC-IK | 支持关节限位、速度约束、碰撞避让与多任务权重 | 冗余机械臂（7-DoF）、全身运动控制前端 |

- **多解筛选原则**：解析法常输出 4～8 组解（肘上/肘下、肩左/肩右、腕翻），工程上按**满足关节限位 + 离当前构型 $q_{\text{curr}}$ 加权距离最小**原则选解，防止轨迹中途突然翻转。

---

### 4. 微分运动学、雅可比矩阵与静力对偶

- **速度映射**：$\dot{x} = J(q)\dot{q}$。注意**几何雅可比**直接映射空间角速度 $\omega$，**解析雅可比**映射欧拉角导数 $\dot{\phi}$，仅在计算具体姿态参数偏导时转换，日常控制与静力学推荐统一使用几何雅可比。
- **静力学对偶（虚功原理）**：
  $$
  \tau = J(q)^T \mathcal{F}_{\text{ext}}
  $$
  四足支撑腿将期望地面反力映射为关节前馈力矩，以及机械臂柔顺阻抗控制输出关节力矩，都依赖这一公式（$\tau$ 无需对 $J$ 求逆，奇异处依然光滑稳定）。
- **奇异与冗余零空间**：通过 SVD 检查最小奇异值 $\sigma_{\min}(J)$ 判断是否逼近奇异位形；对 $n > 6$ 冗余机械臂，可借助零空间投影 $(I - J^\dagger J)\dot{q}_0$ 在不影响末端轨迹的前提下优化避障或远离限位。

---

### 5. 多体刚体动力学与 Pinocchio 建模

经典拉格朗日多体动力学方程为：

$$
M(q)\ddot{q} + C(q, \dot{q})\dot{q} + g(q) = S^T \tau + J_c(q)^T f_c
$$

- **三大递推算法**：
  - **RNEA**（$O(N)$）：给定 $(q, \dot{q}, \ddot{q})$ 算逆动力学力矩 $\tau$，用于计算力矩控制与重力补偿；
  - **CRBA**（$O(N^2)$）：计算关节空间惯性矩阵 $M(q)$，用于构建 QP-WBC；
  - **ABA**（$O(N)$）：给定力矩 $\tau$ 算正动力学加速度 $\ddot{q}$，用于物理仿真步进。
- **Pinocchio 工程关键点**：对浮动基座机器人（四足/人形），Pinocchio 中广义位置维度 `model.nq` 与广义速度维度 `model.nv` **并不相等**（因为浮动基旋转用 4 维四元数表示，而角速度是 3 维切空间向量），做状态差与积分必须调用 `pinocchio.difference` 与 `pinocchio.integrate`，严禁直接 `q2 - q1`。

---

### 6. 轮式与足式移动底盘运动学

| 底盘构型 | 运动学核心约束与正/逆解要点 | 工程常见坑点 |
| --- | --- | --- |
| **两轮差速** | 非完整约束（侧向速度 $v_y = 0$）；左右轮速 $v_{L,R} = v \mp \frac{L}{2}\omega$ | 轮距 $L$ 与轮径误差直接导致里程计航向漂移 |
| **四轮麦克纳姆轮** | 全向三自由度 $(v_x, v_y, \omega_z)$ 线性可逆；四轮轮速可显式映射为车身速度 | 对地面平整度敏感、悬空打滑会破坏航位推算 |
| **阿克曼（Ackermann）** | 自行车近似模型，最小转弯半径受最大前轮转角限制；前轮内侧转角大于外侧 | 低速不能原地自旋，局部规划需选用 Hybrid A\* / TEB |
| **多足（四足 / 六足）** | 单腿 3-DoF 解析 IK + 机身 $SE(3)$ 逆解得出各足端相对基座目标位置 | 严禁各足端相对坐标超出工作空间包络，步态切换需保证支撑多边形稳定 |

### 相关资料

- [路径规划与轨迹优化指南](/knowledge/research/flight-control/path-planning-and-trajectory-optimization/)
- [四旋翼动力学与轨迹跟踪控制](/knowledge/research/flight-control/quadrotor-dynamics-and-control/)
- [具身智能策略与 Sim-to-Real 部署指南](/knowledge/research/robotics-intelligence/embodied-ai-sim2real-and-vla/)
- [状态估计与 SLAM 融合架构](/knowledge/research/perception-localization/state-estimation-and-slam/)
- [机器人算法学习路线](/knowledge/tools/learning-paths/robotics-algorithms/)
