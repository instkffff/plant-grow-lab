import { ENVSETTH } from './trigger.js';
import { getValue, getRow } from '../sqlite/read.js'

import { newAirValve } from './tools/devices/airValve.js'
import { coolerOpen, coolerClose, coolerSetTemp } from './tools/devices/cooler.js'
import { heaterSetT, heaterToggle } from './tools/devices/heater.js'
import { dryToggle, drySetH, drySetT } from './tools/devices/dry.js'
import { wetToggle, wetSetH, wetAdd, wetDrain } from './tools/devices/wet.js'
import { midValve } from './tools/devices/midValve.js'

function getSystemSetting() {
    const TSET = getValue('ENVSYSTEM', 'SETTING', 'TSET')
    const HSET = getValue('ENVSYSTEM', 'SETTING', 'HSET')
    // const F = getValue('ENVSYSTEM', 'SETTING', 'F')
    return { TSET, HSET }
}

function setTH(data) {

    if (!ENVSETTH(data)) {
        return
    }

    const { TSET, HSET } = getSystemSetting()

    const aimAH = aimAH(TSET, HSET)
    const avgAH = avgAH()

    // 设温度
    heaterSetT('S1', TSET)
    heaterSetT('S2', TSET)

    drySetH('S1', HSET)
    drySetT('S1', TSET)

    drySetH('S2', HSET)
    drySetT('S2', TSET)

}

export { setTH }