import { THVIEW, ENVSETTH } from './trigger.js'
import { getValue, getRow } from '../sqlite/read.js'
import { heaterSetT, heaterToggle, heaterWind } from './tools/devices/heater.js'

function heaterOnOff(data) {
    if ( THVIEW(data) ){

        const T1 = getValue('ENVSYSTEM', 'ENV', 'T1')
        const T2 = getValue('ENVSYSTEM', 'ENV', 'T2')
        const T3 = getValue('ENVSYSTEM', 'ENV', 'T3')
        const T4 = getValue('ENVSYSTEM', 'ENV', 'T4')

        const Tavg = (T1 + T2 + T3 + T4) / 40

        console.log(Tavg)

        const Tset = getValue('ENVSYSTEM', 'SETTING', 'TSET')
        const systemK = getValue('ENVSYSTEM', 'SETTING', 'KS')

        if ( Tavg < Tset - 1 && systemK === 1 ){
            heaterToggle('S1', 10)
            heaterToggle('S2', 10)

            heaterWind('S2', 1)
            heaterWind('S3', 1)

            console.log('heater on')
        }
        else if( Tavg > Tset + 1 ){
            heaterToggle('S1', 20)
            heaterToggle('S2', 20)

            heaterWind('S2', 0)
            heaterWind('S3', 0)
            
            console.log('heater off')
        }
    }
}

export { heaterOnOff }
