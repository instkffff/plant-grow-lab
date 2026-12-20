import { msgMaker } from '../../../mqtt/msgMaker.js'
import { mqttPublish, reqWrite } from '../../../mqtt/mqtt.js'

const timers = {}

function midValve(group, state) {
    let tagName = ""
    let delay = 0
    if (state === 1) {
        tagName = "K3"
        delay = 2000
    } else if (state === 0) {
        tagName = "K4"
        delay = 3000
    } else {
        console.error(`Error: Invalid state (${state}) for midValve`)
        return
    }

    const timerKey = `${group}-${tagName}`

    console.log(timerKey)

    // 清除之前的定时器（同 key 重复调用时避免旧定时器残留）
    if (timers[timerKey]) {
        clearTimeout(timers[timerKey])
        delete timers[timerKey]
    }

    try {
        const msgobj = msgMaker({
            node: "HEATDEHUM",
            group: group,
            tag: tagName,
            value: 1
        })
        mqttPublish(reqWrite, JSON.stringify(msgobj))

        timers[timerKey] = setTimeout(() => {
            delete timers[timerKey]
            try {
                const closeMsgobj = msgMaker({
                    node: "HEATDEHUM",
                    group: group,
                    tag: tagName,
                    value: 0
                })
                mqttPublish(reqWrite, JSON.stringify(closeMsgobj))

                console.log(`MidValve ${timerKey} closed`)
            } catch (e) {
                console.error(`Error closing midValve ${timerKey}:`, e)
            }
        }, delay)
    } catch (error) {
        console.error(`Error publishing midValve:`, error)
    }
}

export { midValve }