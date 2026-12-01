/* state.js - contains state variables
 * refactoring: vars should go in state. , some should not be global
 */

// --- LETT connection state
let BLEconnected = false // not used at the moment, maybe in the future.
let USBconnected = false

// --- LETT info
// let LETTString moved to local variable
let LETTnumber
let LETTSoftwareVersion
let LETTtime = -1
let LETTmoving = false

// --- Testconfiguration
let testType = 0
let subtestType = 0
let testTypeText = ""
let testSpeed = -1, testForce = -1, testTarget = -1, testCycles = -1
let testSpeedIndex = -1 //, testCyclesIndex = -1
let sensorType

// --- State indicators
let testRunning = false
let testStarted = ""
let testEndReason = 0
let unsavedData = false
let debug = false

// --- Measurment (related) data
let samples = 0
let dataList = []
let dataPoint = []
// let testData = []
let tareForceValue = 0
let tareDisplacementValue = 0

// --- UI related
currentLocale = 'nl-NL'
let startEnabled = false;
let errorMessage = 'ERROR: Message undefined!';

console.info('state.js loaded')
