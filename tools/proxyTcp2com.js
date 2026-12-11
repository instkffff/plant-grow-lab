import { SerialPort } from 'serialport';
import { SocksClient } from 'socks';

const PROXY_HOST = '127.0.0.1';
const PROXY_PORT = 2080;
const TCP_HOST = '192.168.80.200';
const TCP_PORT = 4000;
const COM_PORT = 'COM9';
const BAUD_RATE = 9600;

const serialPort = new SerialPort({ path: COM_PORT, baudRate: BAUD_RATE });

let proxySocket = null;
let connected = false;

async function connect() {
    if (connected) return;

    return new Promise(async (resolve, reject) => {
        try {
            const result = await SocksClient.createConnection({
                proxy: {
                    host: PROXY_HOST,
                    port: PROXY_PORT,
                    type: 5,
                },
                command: 'connect',
                destination: {
                    host: TCP_HOST,
                    port: TCP_PORT,
                },
            });

            proxySocket = result.socket;
            connected = true;
            console.log(`已连接到 TCP 服务器 ${TCP_HOST}:${TCP_PORT} (via ${PROXY_HOST}:${PROXY_PORT})`);
            resolve();
        } catch (err) {
            connected = false;
            console.error(`代理连接错误: ${err.message}`);
            reject(err);
        }

        proxySocket.on('error', (err) => {
            connected = false;
            console.error(`代理连接错误: ${err.message}`);
        });

        proxySocket.on('data', (data) => {
            if (connected) serialPort.write(data);
            console.log(`收到 TCP 数据: ${data.toString('hex')}`);
        });

        serialPort.on('data', (data) => {
            if (connected) proxySocket.write(data);
            console.log(`发送 TCP 数据: ${data.toString('hex')}`);
        });

        proxySocket.on('close', () => {
            connected = false;
            console.log('代理连接断开，3秒后重连...');
            serialPort.removeAllListeners('data');
            setTimeout(connect, 3000);
        });
    });
}

connect().catch(() => { });

serialPort.on('error', (err) => {
    console.error(`串口错误: ${err.message}`);
});

