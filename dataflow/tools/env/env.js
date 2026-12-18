import { calcHvac } from '../hvac/calcHvac.js'

import { getValue, getRow } from '../../../sqlite/read.js'

function getAH (T, H) {

    if ( T<=0 || H<=0 ) {
        console.log('T and H must be positive')
        return 0
    }

    const AH = calcHvac(T, H, 0, 101325).AH.value
    return Math.round(AH*10000000)
}

function getAagT () {
    const T1 = getValue('ENVSYSTEM', 'ENV', 'T1')
    const T2 = getValue('ENVSYSTEM', 'ENV', 'T2')
    const T3 = getValue('ENVSYSTEM', 'ENV', 'T3')
    const T4 = getValue('ENVSYSTEM', 'ENV', 'T4')
    return ((T1 + T2 + T3 + T4) / 4)/1000
}

function getAagH () {
    const H1 = getValue('ENVSYSTEM', 'ENV', 'H1')
    const H2 = getValue('ENVSYSTEM', 'ENV', 'H2')
    const H3 = getValue('ENVSYSTEM', 'ENV', 'H3')
    const H4 = getValue('ENVSYSTEM', 'ENV', 'H4')
    return ((H1 + H2 + H3 + H4) / 4)/1000
}

export { getAH, getAagT, getAagH }