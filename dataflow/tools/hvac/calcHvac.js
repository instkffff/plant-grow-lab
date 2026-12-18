import psychrolib from './psychrolib.js';

/* 名词与 PsychroLib 原生 SI 单位对应关系 (English names & default SI units)
DB：干球温度 (℃) — Dry Bulb Temperature
RH：相对湿度 (0 ~ 1 之间，例如 0.5 代表 50%) — Relative Humidity
WB：湿球温度 (℃) — Wet Bulb Temperature
DP：露点温度 (℃) — Dew Point Temperature
SVP：饱和水蒸气压力 (Pa) — Saturated Vapor Pressure
AD：空气密度 (kg/m³) — Air Density
AP：绝对压 (Pa) — Absolute Pressure
VP：水蒸气分压力 (Pa) — Water Vapor Partial Pressure
H：焓 (J/kg 干空气) — Enthalpy (PsychroLib 默认单位为 J/kg)
C：比热 (J/(kg⋅K) 干空气) — Specific Heat (PsychroLib 默认单位为 J/(kg⋅K))
V：比容 (m³/kg 干空气) — Specific Volume
AH：绝对湿度 (kg/m³) — Absolute Humidity
GP：表压 (Pa) — Gauge Pressure
HR：含湿量 (kg/kg 干空气) — Humidity Ratio (PsychroLib 默认单位为 kg/kg)
P0：标准大气压 (Pa) — Standard Atmospheric Pressure
DS：饱和度 (0 ~ 1) — Degree of Saturation
*/

psychrolib.SetUnitSystem(psychrolib.SI);

/**
 * 计算空气状态参数（全量输出 PsychroLib 原生 SI 单位，不进行任何进制换算）
 * @param {number} DB  - 干球温度 (℃)
 * @param {number} RH  - 相对湿度 (0 ~ 1)
 * @param {number} GP  - 表压 (Pa)，标准大气压下为 0
 * @param {number} P0  - 标准大气压 (Pa)
 * @returns {Object} 包含所有空气状态参数的对象
 */
function calcHvac(DB, RH, GP = 0, P0 = 101325) {
    // ---------- 输入校验 ----------
    if (!Number.isFinite(DB) || !Number.isFinite(RH) || !Number.isFinite(GP) || !Number.isFinite(P0)) {
        throw new TypeError('calcHvac: 输入参数必须为有限数值');
    }
    if (RH < 0 || RH > 1) {
        throw new RangeError(`calcHvac: 相对湿度 RH 必须在 [0, 1] 内，当前为 ${RH}`);
    }

    const AP = P0 + GP;
    if (AP <= 0) {
        throw new RangeError(`calcHvac: 绝对压力 AP 必须为正，当前为 ${AP}`);
    }

    // ---------- 饱和 / 分压 ----------
    const SVP = psychrolib.GetSatVapPres(DB);
    let VP = psychrolib.GetVapPresFromRelHum(DB, RH);

    // 物理上限：水蒸气分压不得超过总压（过饱和保护）
    if (VP >= AP) {
        VP = AP * 0.999999; // 截断，避免除零
    }

    // ---------- 含湿量 HR (kg/kg 干空气) ----------
    // 直接保留 PsychroLib 原生返回单位 kg/kg
    const HR = psychrolib.GetHumRatioFromVapPres(VP, AP);

    // ---------- 饱和度 DS (0 ~ 1) ----------
    const DS = psychrolib.GetDegreeOfSaturation(DB, HR, AP);

    // ---------- 密度（湿空气） (kg/m³) ----------
    const AD = psychrolib.GetMoistAirDensity(DB, HR, AP);

    // ---------- 湿空气比容 V (m³/kg 干空气) ----------
    const V = psychrolib.GetMoistAirVolume(DB, HR, AP);

    // ---------- 绝对湿度 AH (kg/m³) ----------
    // 单位体积湿空气中的水蒸气质量 (AD * 水蒸气质量分率)
    const AH = AD * (HR / (1 + HR));

    // ---------- 露点 DP (℃) ----------
    const DP = psychrolib.GetTDewPointFromRelHum(DB, RH);

    // ---------- 焓 H (J/kg 干空气) ----------
    // 保留 PsychroLib 原生单位 J/kg，不转换为 kJ/kg
    const H = psychrolib.GetMoistAirEnthalpy(DB, HR);

    // ---------- 比热 C (J/(kg·K) 干空气) ----------
    // 适配原生 J/(kg·K) 单位计算：(1.006 + 1.84 * HR) * 1000
    const C = (1.006 + 1.84 * HR) * 1000;

    // ---------- 湿球温度 WB (℃) ----------
    const WB = psychrolib.GetTWetBulbFromHumRatio(DB, HR, AP);

    return {
        DB: { value: DB, note: 'Dry Bulb Temperature (°C)' },
        RH: { value: RH, note: 'Relative Humidity (0-1)' },
        GP: { value: GP, note: 'Gauge Pressure (Pa)' },
        AP: { value: AP, note: 'Absolute Pressure (Pa)' },
        SVP: { value: SVP, note: 'Saturated Vapor Pressure (Pa)' },
        VP: { value: VP, note: 'Water Vapor Partial Pressure (Pa)' },
        DS: { value: DS, note: 'Degree of Saturation (0-1)' },
        AD: { value: AD, note: 'Air Density (kg/m³)' },
        V: { value: V, note: 'Specific Volume (m³/kg dry air)' },
        AH: { value: AH, note: 'Absolute Humidity (kg/m³)' },
        HR: { value: HR, note: 'Humidity Ratio (kg/kg dry air)' },
        DP: { value: DP, note: 'Dew Point Temperature (°C)' },
        H: { value: H, note: 'Enthalpy (J/kg dry air)' },
        C: { value: C, note: 'Specific Heat (J/(kg·K) dry air)' },
        WB: { value: WB, note: 'Wet Bulb Temperature (°C)' },
    };
}

/* // 示例校验 (25 ℃, 60% RH, 标准大气压)
const result = calcHvac(25, 0.6, 0, 101325);
console.log(result); */

export { calcHvac };