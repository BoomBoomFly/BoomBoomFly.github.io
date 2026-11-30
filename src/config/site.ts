export const site = {
  name: 'JMU AIR LAB',
  englishName: 'Jimei University Autonomous Intelligence & Robotics Laboratory',
  shortName: 'BoomBoomFly',
  chineseName: '集美大学无人机科创实验室',
  location: '集美大学克立楼 106–107',
  established: '2020',
  logo: '/brand/drone-lab-logo.svg',
  url: 'https://boomboomfly.github.io',
  github: 'https://github.com/BoomBoomFly',
  email: 'boomboomfly106@gmail.com',
} as const;

export const navigation = [
  { href: '/#projects', label: '公开项目' },
  { href: '/knowledge/', label: '知识库' },
  { href: '/about/', label: '关于实验室' },
  { href: '/about/#join', label: '加入我们' },
] as const;

export const researchDirections = [
  {
    id: 'flight',
    title: '无人飞行与控制',
    summary: 'PX4 v1.18 与 ROS 2 仿真、Offboard / External Mode 控制与自主导航规划。',
    guideTitle: '飞行控制与 ROS 2',
    href: '/knowledge/#flight-control',
  },
  {
    id: 'perception',
    title: '感知、定位与通信',
    summary: '视觉感知与点云建图、VIO / SLAM 多传感器状态估计与嵌入式实时通信。',
    guideTitle: '感知、定位与通信',
    href: '/knowledge/#perception-localization',
  },
  {
    id: 'robotics',
    title: '机器人与智能系统',
    summary: '机器人运动学与多体动力学、具身智能与 Sim-to-Real、FPGA 协同及具身 AI Agent。',
    guideTitle: '机器人与智能系统',
    href: '/knowledge/#robotics',
  },
  {
    id: 'tools',
    title: '工程基础与学习路线',
    summary: '覆盖工程基础、ROS 2 与 PX4、嵌入式与 FPGA、机器人算法、AI Agent 与具身全栈实战。',
    guideTitle: '学习路线',
    href: '/knowledge/tools/learning-paths/',
  },
] as const;
