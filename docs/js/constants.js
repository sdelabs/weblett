/* constants.js - contains all (most of) the constants used */

// Keep track of the version
const WebLETTversion = 261130

// Test Type contains two bits: test and subtest, assembled in a single 16bit value.
const testTypeTensile = 1; // bit 0
const testTypeCompression = 2; // bit 1
const testTypeData = 8; // bit 3
const subtestTypeFail = 16; // bit 4
const subtestTypeCreep = 32; // bit 5
const subtestTypeRelax = 64; // bit 6
const subtestTypeCyclic = 128; // bit 7
//
// indexes of datamembers in results array
const idxTime        = 0
const idxPosition    = 1
const idxForce       = 2
const idxResistance  = 3
const idxTemperature = 4
const idxCycle       = 5
const idxDirection   = 6

// background colors
const good = 'limeGreen'
const goodWarning = 'lightGreen'
const neutral = 'LightGray'
const badWarning = 'lightSalmon'
const bad = 'red'

// --- Speed lookup (non-linear slider) ---
const SPEED_LIST = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 22, 25, 30, 35, 40, 45, 50, 60, 70, 75, 80, 90, 100, 110, 120, 125, 130, 140, 150, 160, 175, 180, 200, 220, 240, 250]

// --- LETT Serial Protocol - Incoming (all tokens start with a single letter) ---
const MSG = {
    POSITION:    'p',
    FORCE:       'f',
    TIME:        't',
    RESISTANCE:  'r',
    TEMPERATURE: 'k',
    CYCLE_NUM:   'n',
    DIRECTION:   'd', // wich direction we move in the cycle
    SW_VERSION:  'W',
    LETT_NUM:    'X',
    HW_CONFIG:   'Y',
    TEST_END:    'C',
}

// Waarden voor direction (in cyclic)
const DIR = {
    UP:   1,
    DOWN: -1,
    STOP: 0
}

const HW_BITS = {
    SENSOR_100:  1,    // de bitwaarden
    SENSOR_500:  2,
    FOUR_POINT:  4,
    // bit 3 (8) reserved for future use
    K_TYPE:     16,
}
const MEASUREMENT_PREFIXES = new Set([MSG.POSITION, MSG.FORCE, MSG.TIME, MSG.RESISTANCE, MSG.TEMPERATURE, MSG.CYCLE_NUM, MSG.DIRECTION])
const DEVICE_INFO_PREFIXES  = new Set([MSG.SW_VERSION, MSG.LETT_NUM, MSG.HW_CONFIG])

// --- LETT Serial Protocol - Outgoing (all tokens start with a single letter) ------
const CMD = {
    TEST_TYPE:  'T',
    SPEED:      'S',
    FORCE:      'F',
    TARGET:     'G',
    CYCLES:     'N',
    HOLD:       'H',
    START:      'I',
    SENSOR:     'L',
    PRINT:      'P',
    VERSION:    'V',
    UP:         'A',
    DOWN:       'B',
    STOP:       'C',
}

// --- Test End Reasons --- (LETT reports a reason number, we translate it to human readable text)
const TEST_END_REASONS = [
    "Undefined", 
    "Finished normally", 
    "Aborted (GUI)", 
    "Aborted (BUTTON)", 
    "Maximum steps reached", 
    "Timeout", 
    "Specimen Fail", 
    "Force Overload",
    "Ruler Timeout at Start"
]

const COOKIE_NAMES = [
    'LETTtest',
    'LETTsubtest',
    'LETTspeed',
    'LETTforce',
    'LETTtarget',
    'LETTcycles',
    'LETTholdtime'
]
console.info('constants.js loaded')
