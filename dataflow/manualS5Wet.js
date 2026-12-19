import { wetToggle, wetSetH, wetAdd, wetDrain } from './tools/devices/wet.js'

import { M5WET } from './trigger.js'

function setManualS5Wet(data) {
    if (M5WET(data)){
        
        if (data.values['WETS5K'] === 1){
            wetAdd('S5', 1)
            wetToggle('S5', 1)
        } else {
            wetAdd('S5', 0)
            wetToggle('S5', 0)
        }
    }
}

export { setManualS5Wet }
