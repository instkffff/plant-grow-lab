import { SerialPort } from 'serialport';
import { SocksClient } from 'socks';
import net from 'net';

/**
 * TCP over SOCKS Proxy 到串口桥接器（ES6 纯函数式）
 * 
 * @example
 * ```javascript
 * import { createProxy, startProxy, stopProxy, writeToTcp, writeSerial, addListener } from './tools/proxyTcp2com.js';
 * 
 * // 使用代理
 * const proxy = createProxy({ tcpHost: '192.168.80.201', comPort: 'COM9' });
 * await startProxy(proxy.config, proxy.state);
 * 
 * // 直连（不使用代理）
 * const direct = createProxy({ tcpHost: '192.168.1.100', useProxy: false });
 * await startProxy(direct.config, direct.state);
 * 
 * addListener(proxy.state, 'connected', () => console.log('已连接'));
 * writeToTcp(proxy.config, proxy.state, Buffer.from('hello'));
 * 
 * await stopProxy(proxy.config, proxy.state);
 * ```
 */

const createConfig = (options = {}) => ({
    proxyHost: options.proxyHost || '127.0.0.1',
    proxyPort: options.proxyPort || 1200,
    tcpHost: options.tcpHost || '192.168.80.201',
    tcpPort: options.tcpPort || 4000,
    comPort: options.comPort || 'COM9',
    baudRate: options.baudRate || 9600,
    useProxy: options.useProxy !== undefined ? options.useProxy : true,
});

const createState = () => ({
    serialPort: null,
    proxySocket: null,
    connected: false,
    reconnecting: false,
    listeners: {},
});

const addListener = (state, event, listener) => {
    if (!state.listeners[event]) state.listeners[event] = [];
    state.listeners[event].push(listener);
    return state;
};

const removeListener = (state, event, listener) => {
    if (!state.listeners[event]) return state;
    state.listeners[event] = state.listeners[event].filter(l => l !== listener);
    return state;
};

const emitEvent = (state, event, ...args) => {
    if (state.listeners[event]) {
        state.listeners[event].forEach(listener => listener(...args));
    }
    return state;
};

const connectToTcp = (config, state) => new Promise(async (resolve, reject) => {
    try {
        let socket;
        
        if (config.useProxy) {
            const result = await SocksClient.createConnection({
                proxy: { host: config.proxyHost, port: config.proxyPort, type: 5 },
                command: 'connect',
                destination: { host: config.tcpHost, port: config.tcpPort },
            });
            socket = result.socket;
            console.log(`已连接到 TCP 服务器 ${config.tcpHost}:${config.tcpPort} (via ${config.proxyHost}:${config.proxyPort})`);
        } else {
            socket = net.createConnection({ host: config.tcpHost, port: config.tcpPort });
            console.log(`已直连 TCP 服务器 ${config.tcpHost}:${config.tcpPort}`);
        }

        state.proxySocket = socket;
        state.connected = true;
        state.reconnecting = false;

        emitEvent(state, 'connected');
        resolve();
    } catch (err) {
        state.connected = false;
        console.error(`连接错误: ${err.message}`);
        emitEvent(state, 'error', err);
        reject(err);
    }
});

const setupSocketListeners = (config, state) => {
    state.proxySocket.on('error', (err) => {
        state.connected = false;
        console.error(`代理连接错误: ${err.message}`);
        emitEvent(state, 'error', err);
    });

    state.proxySocket.on('data', (data) => {
        if (state.connected && state.serialPort) {
            state.serialPort.write(data);
        }
        emitEvent(state, 'data', 'tcp->serial', data);
    });

    state.proxySocket.on('close', () => {
        state.connected = false;
        console.log('代理连接断开，3秒后重连...');
        emitEvent(state, 'disconnected');
        state.serialPort.removeAllListeners('data');
        
        if (!state.reconnecting) {
            state.reconnecting = true;
            setTimeout(() => {
                connectToTcp(config, state).catch(() => {});
            }, 3000);
        }
    });
};

const setupSerialListeners = (config, state) => {
    state.serialPort.on('data', (data) => {
        if (state.connected && state.proxySocket) {
            state.proxySocket.write(data);
        }
        emitEvent(state, 'data', 'serial->tcp', data);
    });

    state.serialPort.on('error', (err) => {
        console.error(`串口错误: ${err.message}`);
        emitEvent(state, 'error', err);
    });
};

const doConnect = async (config, state) => {
    if (state.connected) return state;
    
    await connectToTcp(config, state);
    setupSocketListeners(config, state);
    setupSerialListeners(config, state);
    return state;
};

const startProxy = async (config, state) => {
    if (state.connected) return { config, state };

    state.serialPort = new SerialPort({ path: config.comPort, baudRate: config.baudRate });
    await doConnect(config, state);
    
    return { config, state };
};

const writeToTcp = (config, state, data) => {
    if (state.connected && state.proxySocket) {
        state.proxySocket.write(data);
        return true;
    }
    return false;
};

const writeSerial = (config, state, data) => {
    if (state.connected && state.serialPort) {
        state.serialPort.write(data);
        return true;
    }
    return false;
};

const stopProxy = async (config, state) => {
    state.connected = false;
    state.reconnecting = false;

    if (state.proxySocket) {
        state.proxySocket.destroy();
        state.proxySocket = null;
    }

    if (state.serialPort) {
        await new Promise(resolve => { state.serialPort.close(resolve); });
        state.serialPort = null;
    }

    Object.keys(state.listeners).forEach(key => delete state.listeners[key]);
    console.log('代理连接已关闭');
    emitEvent(state, 'stopped');
    
    return { config, state };
};

const createProxy = (options = {}) => {
    const config = createConfig(options);
    const state = createState();
    return { config, state };
};

export {
    createProxy,
    startProxy,
    stopProxy,
    writeToTcp,
    writeSerial,
    addListener,
    removeListener,
    emitEvent,
};

