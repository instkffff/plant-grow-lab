import { SENSORPLANT, ENVSETTH } from './trigger.js'
import { getValue, getRow } from '../sqlite/read.js'

import { wind } from '../config.js'

import { heaterSetP } from './tools/devices/heater.js'


// 加热器总功率
const heatWatt = 4500

function wattPercent(heatWatt, wind, tempAim, tempCur) {
    const tempDiff = tempAim - tempCur

    // 不需要加热，按业务下限 3% 输出
    if (tempDiff <= 0) {
        return 3
    }

    const outputWatt = wind * tempDiff * 0.335
    const percent = outputWatt / heatWatt * 1000

    // 限制在 3% ~ 100%，取整
    return Math.round(Math.min(Math.max(percent, 3), 100))
}

function setHeatWatt(data) {
    if (SENSORPLANT(data) || ENVSETTH(data)) {
        const temps = [
            getValue('ENVSYSTEM', 'ENV', 'T1'),
            getValue('ENVSYSTEM', 'ENV', 'T2'),
            getValue('ENVSYSTEM', 'ENV', 'T3'),
            getValue('ENVSYSTEM', 'ENV', 'T4')
        ]

        // 任一温度读取失败则不执行
        if (temps.some(t => t === null)) return

        const Taim = getValue('ENVSYSTEM', 'SETTING', 'TSET')
        if (Taim === null) return

        const Tavg = temps.reduce((a, b) => a + b, 0) / 40

        console.log(Tavg)

        const percent = wattPercent(heatWatt, wind, Taim, Tavg)

        console.log(percent)

        heaterSetP("S1", percent)
        heaterSetP("S2", percent)
    }
}

export { setHeatWatt }