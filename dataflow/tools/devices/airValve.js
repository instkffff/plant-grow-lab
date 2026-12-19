import { msgMaker } from '../../../mqtt/msgMaker.js'
import { mqttPublish, reqWrite } from '../../../mqtt/mqtt.js'

/**
 * 新风阀控制模块
 * @module airValve
 * @description 通过 MQTT 发布指令控制新风阀的开度。
 * @path w1 /NEWAIR/VALVE/W1 新风机1
 * @path w2 /NEWAIR/VALVE/W2 新风机2
 * @range F 0-10V 对应 0-10000
 */

/**
 * 控制新风阀的开度。
 * @param {string} valve - 阀门标识，如 "W1" 或 "W2"。
 * @param {number} K - 风机开关，范围 0-1（对应开，1对应关）。
 * @returns {void}
 */
function newAirValve(valve, K) {
    let msg = {}

    if (valve == 'W1') {
        msg = {
            node: "COOLHUM",
            group: "S4",
            tag: "K2",
            value: K
        }
    } else if (valve == 'W2') {
        msg = {
            node: "COOLHUM",
            group: "S5",
            tag: "K2",
            value: K
        }
    }

    const msgobj = msgMaker(msg)
    try {
        mqttPublish(reqWrite, JSON.stringify(msgobj))
    } catch (error) {
        console.error(`Error publishing message newAirValve (${valve}):`, error);
    }
}

export { newAirValve }