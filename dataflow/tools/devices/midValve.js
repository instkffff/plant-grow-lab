import { msgMaker } from '../../../mqtt/msgMaker.js'
import { mqttPublish, reqWrite } from '../../../mqtt/mqtt.js'

/**
 * 中间阀控制模块
 * @module midValve
 * @description 通过 MQTT 发布指令控制中间阀的开关状态。
 * @path /HEATDEHUM/S1/K3 中间阀开启（值 1001）
 * @path /HEATDEHUM/S1/K4 中间阀关闭（值 1001）
 */

/**
 * 控制指定中间阀的开关状态。
 * @param {string} group - 中间阀组标识，如 "S1"。
 * @param {number} state - 开关状态，1 为开启（使用标签 K3），0 为关闭（使用标签 K4）。
 * @returns {void}
 */
// 存储定时器引用，用于取消之前的定时器
const timers = {}

function midValve(group, state) {
    let tagName = ""
    let delay = 0
    if (state === 1) {
        tagName = "K3"
        delay = 2000  // K3 开启后 2s 关闭
    } else if (state === 0) {
        tagName = "K4"
        delay = 3000  // K4 开启后 3s 关闭
    } else {
        console.error(`Error: Invalid state (${state}) for midValve`);
        return;
    }
    
    // 清除之前的定时器
    const timerKey = `${group}-${tagName}`
    if (timers[timerKey]) {
        clearTimeout(timers[timerKey])
        delete timers[timerKey]
    }
    
    const msg = {
        node: "HEATDEHUM",
        group: group,
        tag: tagName,
        value: 1
    }
    const msgobj = msgMaker(msg)
    try {
        mqttPublish(reqWrite, JSON.stringify(msgobj))
        
        // 延时后自动关闭
        timers[timerKey] = setTimeout(() => {
            const closeMsg = {
                node: "HEATDEHUM",
                group: group,
                tag: tagName,
                value: 0
            }
            const closeMsgobj = msgMaker(closeMsg)
            mqttPublish(reqWrite, JSON.stringify(closeMsgobj))
            delete timers[timerKey]
        }, delay)
    } catch (error) {
        console.error(`Error publishing message midValve:`, error);
    }
}

export { midValve }