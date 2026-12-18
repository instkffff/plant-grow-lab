import { getAH, getAagT, getAagH } from './tools/env/env.js'
import { getValue, getRow } from '../sqlite/read.js'

import { dryToggle, drySetH, drySetT } from './tools/devices/dry.js'
import { wetToggle, wetSetH, wetAdd, wetDrain } from './tools/devices/wet.js'

import { SENSORPLANT, ENVSETTH, SYSSTART } from './trigger.js'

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

    if (SENSORPLANT(data) || ENVSETTH(data) || SYSSTART(data)) {

        const { TSET, HSET } = getSystemSetting()

        const aimah = aimAH(TSET, HSET/100)
        const avgah = avgAH()

        console.log("平均温度湿度:", getAagT(), getAagH())

        if (avgah < aimah * 0.94) {

            console.log("湿度过低", avgah, aimah)

            wetToggle("S1", 1)
            wetToggle("S2", 1)
            wetToggle("S3", 1)
            wetToggle("S4", 1)

            dryToggle("S1", 0)
            dryToggle("S2", 0)

        } else if (avgah < aimah * 1.03 && avgah > aimah * 0.97) {

            console.log("湿度正常", avgah, aimah)

            wetToggle("S1", 0)
            wetToggle("S2", 0)
            wetToggle("S3", 0)
            wetToggle("S4", 0)

            dryToggle("S1", 0)
            dryToggle("S2", 0)

        } else {

            console.log("湿度过高", avgah, aimah)

            wetToggle("S1", 0)
            wetToggle("S2", 0)
            wetToggle("S3", 0)
            wetToggle("S4", 0)

            dryToggle("S1", 1)
            dryToggle("S2", 1)
        }
    }
}

export { setDryWetOnOff }