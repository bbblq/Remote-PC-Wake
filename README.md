# Remote PC Wake · 3D 可视化远程开机面板

一个基于 **Three.js 3D WebGL + Python 轻量后端** 的一体化远程开机（Wake-on-LAN）控制面板，打包为单个 Docker 镜像（`bbblq/wol-panel:latest`），适合运行在 **CasaOS / 软路由 / Ubuntu / NAS** 等 24 小时开机的局域网设备上，配合 **Cloudflare Tunnel** 实现无需公网 IP 的安全远程唤醒。

## ✨ 功能特性

- **交互式 3D 实机界面**（无外部 CDN 依赖，全部本地打包）：
  - 以白色八角柱立式全景玻璃机箱（Thermaltake Tower 300 风格）为原型，包含三面无立柱拼接玻璃、镂空六边形蜂窝侧网、白色主板/内存/240mm 双风扇水冷、竖装显卡灯效及机箱内小熊猫玩偶。
  - **关机态**：风扇完全静止，整体暗光待机，机箱内小熊猫闭眼歪头睡觉并飘起 `z Z` 气泡。
  - **唤醒与开机态**：点击机箱顶部前置 I/O 的 **3D 圆形物理电源键**，风扇起转、内部灯效与水冷屏点亮，小熊猫抬头睁眼（带自然眨眼）。
  - **移动端友好**：密码框采用 `16px` 字号防止手机自动放大，支持单指 360° 旋转、双指捏合缩放，**空白处连续点击 3 次**平滑重置初始视角（页面无任何多余按钮）。
- **隐私脱敏与安全校验**：
  - 页面与 `/api/status`、`/api/wake` 接口响应均**不暴露**内网 IP、MAC 地址与广播目标。
  - 支持环境变量 `WAKE_PASSWORD`：仅在关机状态下点击电源键时，在按键旁弹出轻量半透明小窗校验密码（服务端 `hmac.compare_digest` 常量时间比对）。
- **轻量单镜像**：基于 `python:3.12-alpine`，零第三方 Python 依赖，同时提供在线状态检测（ICMP Ping 优先 + TCP 端口回退）。

---

## 🛠️ 一、被唤醒电脑准备（Windows + BIOS）

在部署 Docker 之前，请先确保被唤醒的台式机已开启 WoL：

1. **主板 BIOS 设置**：
   - 关闭 **ErP Ready**（设为 `Disabled`），保证关机后网卡仍有待机供电。
   - 开启 **Power On By PCI-E / Wake on LAN**（设为 `Enabled`）。
2. **Windows 网卡与电源设置**：
   - 打开「设备管理器 → 网络适配器 → 你的有线网卡属性 → 高级」：
     - 开启 **魔术封包唤醒（Wake on Magic Packet）**
     - 开启 **关机网络唤醒（Shutdown Wake-On-Lan）**
     - 建议关闭 `节能以太网（EEE）`、`环保节能`
   - 在「电源管理」选项卡勾选 **允许此设备唤醒计算机** 与 **只允许幻数据包唤醒计算机**。
   - 建议关闭 Windows「快速启动」，并在路由器后台为该网卡 MAC 绑定 **静态局域网 IP**。

---

## 🐳 二、Docker / Docker Compose 部署

### 方式 A：使用 `docker-compose.yml`（推荐）

创建目录并保存根目录的 [`docker-compose.yml`](docker-compose.yml)，按你的实际局域网信息修改环境变量：

```yaml
services:
  wol-agent:
    image: bbblq/wol-panel:latest
    container_name: remote-pc-wake
    network_mode: host
    restart: unless-stopped
    environment:
      PORT: "8787"
      BIND_HOST: "0.0.0.0"
      PC_NAME: "My-PC"
      WAKE_PASSWORD: "change_me"
      TARGET_MAC: "AA:BB:CC:DD:EE:FF"
      TARGET_IP: "192.168.1.100"
      BROADCAST_IP: "192.168.1.255"
      CHECK_TCP_PORTS: "139,445"
```

启动容器：

```bash
docker compose pull && docker compose up -d
```

### 方式 B：使用 `docker run` 一条命令启动

```bash
docker run -d \
  --name remote-pc-wake \
  --network host \
  --restart unless-stopped \
  -e PORT=8787 \
  -e PC_NAME="My-PC" \
  -e WAKE_PASSWORD="change_me" \
  -e TARGET_MAC="AA:BB:CC:DD:EE:FF" \
  -e TARGET_IP="192.168.1.100" \
  -e BROADCAST_IP="192.168.1.255" \
  -e CHECK_TCP_PORTS="139,445" \
  bbblq/wol-panel:latest
```

启动后在浏览器访问 `http://宿主机IP:8787` 即可看到 3D 控制界面。

---

## 🏠 三、CasaOS 配置教程（保姆级）

CasaOS 非常适合运行本服务，提供 **导入 YAML（最快）** 与 **界面手动配置** 两种方式：

### 方法 1：CasaOS 一键导入 Compose（推荐）

1. 打开 CasaOS 网页后台 → 点击 **应用商店（App Store）**。
2. 点击右上角 **自定义安装（Custom Install）** → 点击右上角 **导入（Import）**。
3. 将本仓库根目录 [`docker-compose.yml`](docker-compose.yml) 的全部内容粘贴进去，点击 **Submit**。
4. 在弹出的配置页中修改以下环境变量：
   - `TARGET_MAC`：填你的台式机有线网卡 MAC（例如 `AA:BB:CC:DD:EE:FF`）
   - `TARGET_IP`：填台式机的内网固定 IP（例如 `192.168.1.100`）
   - `BROADCAST_IP`：填局域网广播地址（例如 `192.168.1.255`，若子网掩码为 `255.255.254.0` 则填对应网段广播地址）
   - `WAKE_PASSWORD`：设置点击开机键时要输入的密码（留空则不弹窗直接唤醒）
5. 点击 **安装（Install）** 即可，后续可以直接从 CasaOS 桌面图标点击打开（默认端口 `8787`）。

### 方法 2：CasaOS 界面手动新建容器

如果不想导入 YAML，在 **自定义安装（Custom Install）** 页面逐项填写如下内容：

| CasaOS 配置项 | 填写值 | 说明 |
| :--- | :--- | :--- |
| **Docker 镜像（Image）** | `bbblq/wol-panel:latest` | Docker Hub 官方镜像（`linux/amd64`） |
| **标题（Title）** | `远程开机` | 任意显示名称 |
| **图标 URL（Icon）** | 可选 | 留空或自定义图标 |
| **Web UI 端口** | `8787` | 协议选 `http`，路径 `/`（需与下方 `PORT` 一致） |
| **网络（Network）** | **`host`** ⚠️ | **必须选 `host`！** `bridge` 模式无法发二层广播唤醒包 |
| **端口映射（Ports）** | **不要添加（留空）** ⚠️ | `host` 模式下端口直接监听宿主机，添加端口映射会冲突报错 |
| **重启策略（Restart Policy）** | `unless-stopped` | 宿主机重启后自动拉起 |

在 **环境变量（Environment Variables）** 中逐条添加：

| 变量名（Key） | 示例值（Value） | 必填 | 说明 |
| :--- | :--- | :---: | :--- |
| `TARGET_MAC` | `AA:BB:CC:DD:EE:FF` | ✅ | 目标电脑有线网卡 MAC 地址 |
| `TARGET_IP` | `192.168.1.100` | ✅ | 目标电脑固定局域网 IP（用于探测开关机状态） |
| `BROADCAST_IP` | `192.168.1.255` | 推荐 | 局域网广播 IP；跨 VLAN/特殊掩码务必填写正确广播地址 |
| `WAKE_PASSWORD` | `your_password` | 推荐 | 关机点开机键的验证密码；留空则免密直接开机 |
| `PORT` | `8787` | 可选 | 监听端口；若宿主机 `8787` 被占用可改为其他端口（如 `8788`） |
| `PC_NAME` | `My-PC` | 可选 | 页面标题与提示文字中的主机名 |
| `CHECK_TCP_PORTS` | `139,445` | 可选 | 当目标主机禁 Ping 时的 TCP 回退检测端口，逗号分隔 |
| `BIND_HOST` | `0.0.0.0` | 可选 | 监听网卡地址，默认 `0.0.0.0` |

> **CasaOS 常见问题**：
> - 如果点击安装提示端口被占用，把环境变量 `PORT` 和 `Web UI 端口` 同时改成未占用的端口（例如 `18787`）即可。
> - 如果发现页面能打开但无法唤醒，99% 是 **Network 没有选成 `host`**，或 `BROADCAST_IP` / BIOS `ErP` 未配置。

---

## 🌐 四、配合 Cloudflare Tunnel 远程访问（外网开机）

无需公网 IP、无需路由器端口映射：

1. 在 CasaOS / Ubuntu 上运行 `cloudflared`（Cloudflare Zero Trust Tunnel）。
2. 在 **Cloudflare Zero Trust Dashboard → Networks → Tunnels** 添加一条 **Public Hostname**：
   - **Domain**：例如 `wake.example.com`
   - **Service Type**：`HTTP`
   - **URL**：`127.0.0.1:8787`（如果 `cloudflared` 运行在非 `host` 模式的独立 Docker 容器内，请填写 CasaOS 宿主机的局域网 IP，例如 `192.168.1.10:8787`）
3. 保存后直接用手机/电脑打开 `https://wake.example.com` 即可随时远程开机。

---

## 🔧 五、本地自行构建镜像

如果你修改了 [`ubuntu-agent/static/tower3d.js`](ubuntu-agent/static/tower3d.js) 或后端代码，可以在 `ubuntu-agent` 目录自行构建：

```bash
cd ubuntu-agent
docker build --platform linux/amd64 -t yourname/wol-panel:latest .
```

## 📄 开源协议

[MIT License](LICENSE)
