import { getAH, getAagT, getAagH } from './tools/env/env.js'
import { getValue, getRow } from '../sqlite/read.js'

import { dryToggle, drySetH, drySetT } from './tools/devices/dry.js'
import { wetToggle, wetSetH, wetAdd, wetDrain } from './tools/devices/wet.js'

import { ENVSETTH, SYSSTART, THVIEW } from './trigger.js'

// 除湿器关闭时间记录 { [group: string]: number }
const dryOffTime = {}
const DRY_COOLDOWN_MS = 3 * 60 * 1000 // 3分钟冷静期

/**
 * 带冷静期检查的除湿器控制
 * @param {string} group - 除湿器组标识
 * @param {number} state - 开关状态，1 为开启，0 为关闭
 */
function dryToggleSafe(group, state) {
    // 开启时检查冷静期
    if (state === 1) {
        const now = Date.now()
        if (dryOffTime[group] && (now - dryOffTime[group]) < DRY_COOLDOWN_MS) {
            const remaining = Math.ceil((DRY_COOLDOWN_MS - (now - dryOffTime[group])) / 1000)
            console.log(`除湿器 ${group} 处于冷静期，剩余 ${remaining} 秒不允许开启`)
            return
        }
    }
    // 执行实际的开关操作
    dryToggle(group, state)
    // 关闭时记录时间
    if (state === 0) {
        dryOffTime[group] = Date.now()
        console.log(`除湿器 ${group} 已关闭，冷静期开始`)
    }
}

function getSystemSetting() {
    const TSET = getValue('ENVSYSTEM', 'SETTING', 'TSET')
    const HSET = getValue('ENVSYSTEM', 'SETTING', 'HSET')
    // const F = getValue('ENVSYSTEM', 'SETTING', 'F')
    return { TSET, HSET }
}

function avgAH() {
    return getAH(getAagT(), getAagH())
}

// console.log(avgAH())

function aimAH(TSET, HSET) {
    return getAH(TSET, HSET / 100)
}

// console.log(aimAH(30, 0.6))

function setDryWetOnOff(data) {
    const systemK = getValue('ENVSYSTEM', 'SETTING', 'KS')

    if (systemK === 0) {
        return
    }

    if (THVIEW(data) || ENVSETTH(data) || SYSSTART(data)) {

        const { TSET, HSET } = getSystemSetting()

        const aimah = aimAH(TSET, HSET)
        const avgah = avgAH()

        console.log("平均温度湿度:", getAagT(), getAagH())

        if (avgah < aimah * 0.90) {

            console.log("湿度过低", avgah, aimah)

            wetToggle("S1", 1)
            wetToggle("S2", 1)
            wetToggle("S3", 1)
            wetToggle("S4", 1)

            dryToggleSafe("S1", 0)
            dryToggleSafe("S2", 0)

        } else if (avgah < aimah * 1.05 && avgah > aimah * 0.95) {

            console.log("湿度正常", avgah, aimah)

            wetToggle("S1", 0)
            wetToggle("S2", 0)
            wetToggle("S3", 0)
            wetToggle("S4", 0)

            dryToggleSafe("S1", 0)
            dryToggleSafe("S2", 0)

        } else if (avgah > aimah * 1.05) {

            console.log("湿度过高", avgah, aimah)

            wetToggle("S1", 0)
            wetToggle("S2", 0)
            wetToggle("S3", 0)
            wetToggle("S4", 0)

            dryToggleSafe("S1", 1)
            dryToggleSafe("S2", 1)
        }
    }
}

export { setDryWetOnOff }