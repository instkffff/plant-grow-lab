/**
 * proxyTcp2com 使用示例
 * 
 * 功能：将 TCP 连接（可选通过 SOCKS 代理）桥接到串口，实现双向数据转发。
 */
import { createProxy, startProxy, stopProxy, writeToTcp, writeSerial, addListener, removeListener, emitEvent } from './proxyTcp2com.js';

// ──────────────────────────────────────────────
// 1. 创建代理实例
// ──────────────────────────────────────────────
// options 参数说明：
//   proxyHost  - SOCKS 代理服务器地址（默认 127.0.0.1）
//   proxyPort  - SOCKS 代理端口   （默认 1200）
//   tcpHost    - 目标 TCP 服务器地址（默认 192.168.80.201）
//   tcpPort    - 目标 TCP 服务器端口（默认 4000）
//   comPort    - 本地串口名称     （默认 COM9）
//   baudRate   - 串口波特率       （默认 9600）
//   useProxy   - 是否使用 SOCKS 代理（默认 true）

// 示例 A：通过 SOCKS 代理连接
const proxy = createProxy({
    proxyHost: '127.0.0.1',     // SOCKS 代理地址
    proxyPort: 1200,            // SOCKS 代理端口
    tcpHost: '192.168.80.211',  // 目标设备 IP
    tcpPort: 4000,              // 目标设备端口
    comPort: 'COM9',            // 本地串口
    baudRate: 9600,             // 波特率
    useProxy: true,             // 启用代理
});

// 示例 B：直连模式（不使用代理）
const direct = createProxy({
    tcpHost: '192.168.1.100',   // 目标设备 IP
    tcpPort: 4000,              // 目标设备端口
    comPort: 'COM3',            // 本地串口
    baudRate: 9600,
    useProxy: false,            // 禁用代理，直连 TCP
});

// ──────────────────────────────────────────────
// 2. 注册事件监听器
// ──────────────────────────────────────────────
// 支持的事件类型：
//   'connected'   - 连接成功时触发
//   'disconnected'- 连接断开时触发
//   'error'       - 发生错误时触发，携带 Error 对象
//   'stopped'     - 代理停止时触发
//   'data'        - 收到数据时触发，携带方向标识和数据 Buffer

addListener(proxy.state, 'connected', () => {
    console.log('[事件] 已成功连接到 TCP 服务器');
});

addListener(proxy.state, 'disconnected', () => {
    console.log('[事件] TCP 连接已断开，将在 3 秒后自动重连');
});

addListener(proxy.state, 'error', (err) => {
    console.error('[事件] 发生错误:', err.message);
});

addListener(proxy.state, 'stopped', () => {
    console.log('[事件] 代理已手动停止');
});

// 监听数据收发（tcp->serial 表示从 TCP 收到数据转发到串口）
addListener(proxy.state, 'data', (direction, data) => {
    console.log(`[数据] ${direction}:`, data.toString('hex'));
});

// ──────────────────────────────────────────────
// 3. 启动代理服务
// ──────────────────────────────────────────────
async function main() {
    try {
        // 启动代理（会自动打开串口并建立 TCP 连接）
        await startProxy(proxy.config, proxy.state);
        console.log('代理已启动');

        // ──────────────────────────────────────
        // 4. 发送数据
        // ──────────────────────────────────────
        // writeToTcp  — 向 TCP 服务器发送数据（经代理）
        // writeSerial — 向串口发送数据（经代理转发到 TCP）

        const msg = Buffer.from('Hello Device\n');

        // 方式一：直接向 TCP 发送
        // writeToTcp(proxy.config, proxy.state, msg);

        // 方式二：通过串口发送（同样会转发到 TCP）
        writeSerial(proxy.config, proxy.state, msg);

        // ──────────────────────────────────────
        // 5. 运行一段时间后停止
        // ──────────────────────────────────────
        // await new Promise(resolve => setTimeout(resolve, 10000)); // 等待 10 秒

        // 停止代理（关闭连接、释放资源）
        // await stopProxy(proxy.config, proxy.state);
        // console.log('代理已停止');

        // process.exit(0);
    } catch (err) {
        console.error('启动失败:', err.message);
        process.exit(1);
    }
}

main();
