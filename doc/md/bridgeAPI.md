# 植物生长实验室

## 概述

本文档描述通过 **WebSocket** 与植物生长控制系统进行通信的桥接 API。客户端发送 JSON 指令，服务端返回对应的响应数据，用于读取和写入各种植架的设备参数。

---

## 连接信息

只能实验室局域网使用。

| 项目 | 值 |
| ------ | ----- |
| 协议 | WebSocket |
| 地址 | 屏幕左上角IP地址 |
| 端口 | `30000` |

---

## 基础概念

### 消息结构

所有消息均为 JSON 格式，包含以下公共字段：

| 字段 | 类型 | 说明 |
| ------ | ------ | ------ |
| `func` | string | 功能类型：`read`（读取）、`write`（写入） |
| `node` | string | 节点标识，固定为 `"PLANT"` |
| `group` | string | 种植架编号（见下方列表） |
| `tag` | string | 标签名称（见下方标签定义） |
| `value` | number | 写入值（仅 `write` / `read` 需要） |

### 种植架（Group）列表

系统共有 **12 个种植架**，命名规则为 `G{排}{列}`：

| 第一排 | 第二排 | 第三排 |
| -------- | -------- | -------- |
| G11 | G21 | G31 |
| G12 | G22 | G32 |
| G13 | G23 | G33 |
| — | G41 | G42 |
| — | — | G43 |

---

## 标签定义

### 灯光颜色标签

| 标签 | 含义 | 取值范围 |
| ------ | ------ | ---------- |
| `R` | 红色通道亮度 | 0 – 255 |
| `B` | 蓝色通道亮度 | 0 – 255 |
| `W1` | 白光通道1 亮度 | 0 – 255 |
| `W2` | 白光通道2 亮度 | 0 – 255 |
| `Y` | 亮度/强度（通用） | 0 – 255+ |

### 模式标签

| 标签 | 含义 | 取值 |
| ------ | ------ | ------ |
| `MODE` | 运行模式 | `1` = 自动 &nbsp; `0` = 手动 |

### 开关标签

| 标签 | 含义 | 取值 |
| ------ | ------ | ------ |
| `K` | 设备开关 | `1` = 开 &nbsp; `0` = 关 |

---

## API 操作

### 1. read — 读取标签值

从指定种植架读取某个标签的当前值。

**请求：**

```json
{
    "func": "read",
    "node": "PLANT",
    "group": "G11",
    "tag": "Y"
}
```

**响应：**

```json
{
    "func": "read",
    "node": "PLANT",
    "group": "G11",
    "tag": "Y",
    "value": 100
}
```

---

### 2. write — 写入标签值

向指定种植架的某个标签写入新值，并等待确认。

**请求：**

```json
{
    "func": "write",
    "node": "PLANT",
    "group": "G11",
    "tag": "Y",
    "value": 2000
}
```

**响应：**

```json
{
    "func": "write",
    "node": "PLANT",
    "group": "G11",
    "tag": "Y",
    "value": 2000,
    "status": "success"
}
```

> `status` 字段：`"success"` 表示写入成功，`"error"` 表示写入失败。

---

## 使用示例

### JavaScript (浏览器端)

```javascript
const ws = new WebSocket('ws://127.0.0.1:30000');

ws.onopen = () => {
    // 读取 G11 的 Y 标签值
    ws.send(JSON.stringify({
        func: 'read',
        node: 'PLANT',
        group: 'G11',
        tag: 'Y'
    }));
};

ws.onmessage = (event) => {
    const resp = JSON.parse(event.data);
    console.log('读取结果:', resp.value);
};
```

### Python

```python
import asyncio
import aiohttp
import json

async def read_tag():
    async with aiohttp.ClientSession() as session:
        async with session.ws_connect('ws://127.0.0.1:30000') as ws:
            await ws.send_str(json.dumps({
                "func": "read",
                "node": "PLANT",
                "group": "G11",
                "tag": "Y"
            }))
            msg = await ws.receive_json()
            print('读取结果:', msg['value'])

asyncio.run(read_tag())
```

---

## 快速参考速查表

| 操作 | func 值 | 需要 value? | 同步/异步 |
| ------ | --------- | ------------ | ---------- |
| 读取 | `read` | ❌ | 同步（等响应） |
| 写入 | `write` | ✅ | 同步（等确认） |
