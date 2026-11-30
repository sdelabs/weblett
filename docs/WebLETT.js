var debug = false
var testEndReason = 0
const testEndReasons = [
"Undefined", 
"Finished normally", 
"Aborted (GUI)", 
"Aborted (BUTTON)", 
"Maximum steps reached", 
"Timeout", 
"Specimen Fail", 
"Force Overload",
"Ruler Timeout at Start" ];

currentLocale = 'nl-NL'
var dataList = []
var dataPoint = []
var testData = []

// Give speedslider a non-linear behaviour. 
const speedList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 22, 25, 30, 35, 40, 45, 50, 60, 70, 75, 80, 90, 100, 110, 120, 125, 130, 140, 150, 160, 175, 180, 200, 220, 240, 250]
// console.log(speedList.length)

speedSlider.oninput = function() {
	testSpeedIndex = parseInt(this.value)
	// console.log(this.value, speedList[testSpeedIndex])
	speedText.innerText = speedList[testSpeedIndex]
	testSpeed  = speedList[testSpeedIndex]
}

targetSlider.addEventListener('input', (event) => {
	//console.log('target event', event.target.value)
	testTarget = parseInt(event.target.value)
	targetText.innerText = testTarget
});		

forceSlider.addEventListener('input', (event) => {
	//console.log('force event', event.target.value)
	testForce = Math.floor(10 ** (parseInt(event.target.value)/100))
	forceText.innerText = testForce
});		

// Toggle the locale for data saving
// nl-NL is for Dutch installs of Excel (not neccesaraly Dutch Language !)
// en-US is for non Dutch
// let isDutch = true;
const toggleLocale = document.getElementById('toggle-locale');
toggleLocale.addEventListener('click', () => {
    // 1. Draai de status om
    currentLocale = (currentLocale === 'nl-NL') ? 'en-US' : 'nl-NL';
    // 2. Pas de tekst in de cell aan
	toggleLocale.textContent = (currentLocale === 'nl-NL') ? 'data (NL)' : 'data (US)';
});

cyclesSlider.oninput = function() {
	testCycles = parseInt(this.value)
	// console.log(this.value, cyclesList[testCyclesIndex])
	// cyclesText.innerText = cyclesList[testCyclesIndex]
	// testCycles = cyclesList[testCyclesIndex]
}

// A cleaner solution for setting the sliders. 
const modes = {
    fail:  { speed: true, target: false, force: false,  cycles: false },
    creep:  { speed: true, target: false,  force: true, cycles: false },
    relax:  { speed: true, target: true,  force: false, cycles: false },
    cyclic:  { speed: true, target: true,  force: false, cycles: true }
};

function updateParams(modeName) {
    const p = modes[modeName];
    
    // De sliders en labels zitten in de 'param' groep
    speedSlider.disabled  = !p.speed;
    targetSlider.disabled = !p.target;
    forceSlider.disabled  = !p.force;
    cyclesSlider.disabled = !p.cycles;

    // visuele feedback (flets maken)
    speedText.style.opacity  = p.speed  ? "1" : "0.3";
    targetText.style.opacity = p.target ? "1" : "0.3";
    forceText.style.opacity  = p.force  ? "1" : "0.3";
    // cyclesText.style.opacity = p.cycles ? "1" : "0.3";
}

/*
function setControlState(speed, target, force, cycles) {
	console.log('setControlState', speed, target, force, cycles);
    speedSlider.disabled = !speed;
    speedText.style.opacity = speed ? 1 : 0.3;
    targetSlider.disabled = !target;
    targetText.style.opacity = target ? 1 : 0.3;
    forceSlider.disabled = !force;
    forceText.style.color = force ? "black" : "lightgrey";
    cyclesSlider.disabled = !cycles;
	cyclesText.style.color = cycles ? "black" : "lightgrey";    
}
// parameters: (enable the) speedSlider, targetSlider, forceSlider, cyclesSlider
function failClicked()  { setControlState(true, false, false, false); }
function creepClicked() { setControlState(true, false, true, false); }
function relaxClicked() { setControlState(true, true, false, false); }
function Clicked() { setControlState(true, true, false, true); }
*/

function sensorClicked(s) {
	if (s == '100') {
		sensorType = 100
		LETTString = 'L100\n'
	}
	if (s == '500') {
		sensorType = 500
		LETTString = 'L500\n'
	}
	console.log('LETTString =' , LETTString)
	sendToLETT(LETTString)
}

function checkTestType() {
	testType = 0;
	if (document.getElementById('tensile').checked) {
		// console.log('tensile');
		testType = testTypeTensile;
		testTypeText = "Tensile"
	} 
	if (document.getElementById('compression').checked) {
		// console.log('compression');
		testType = testTypeCompression;
		testTypeText = "Compression"
	}
	if (document.getElementById('data').checked) {
		// console.log('data');
		testType = testTypeData;
		testTypeText = "Data"
	}
	if (testType == 0) startEnabled = false;

	// test sub-type
	subtestType = 0;
	if (document.getElementById('fail').checked) {
		// console.log('fail');
		subtestType = subtestTypeFail;
		testTypeText += " (Fail)"
	}
	if (document.getElementById('creep').checked) {
		// console.log('creep');
		subtestType = subtestTypeCreep;
		testTypeText += " (Creep)"
	}
	if (document.getElementById('relax').checked) {
		// console.log('relax');
		subtestType = subtestTypeRelax;
		testTypeText += " (Relax)"
	}
	if (document.getElementById('cyclic').checked) {
		// console.log('');
		subtestType = subtestTypeCyclic;
		testTypeText += " (Cyclic)"
	}
	if (subtestType == 0) startEnabled = false;
	if (!startEnabled) errorMessage = "ERROR: check (sub)test type!";
	return startEnabled;
}

function checkSensorType() {
	if (document.getElementById('sensor100').checked) sensorType = 100;
	if (document.getElementById('sensor500').checked) sensorType = 500;
	if ((sensorType != 100) && (sensorType != 500)) {
		startEnabled = false;
		errorMessage = 'ERROR: sensor not selected';
	}
}

function checkTestSpeed() {
	// console.log('speed', testSpeed);
	if (testSpeed<0 || testSpeed >256) {
		startEnabled = false;
		errorMessage = 'ERROR: speed not set';
	}
}

function checkTestForce() {
	// console.log('force', testForce);
	var maxForce = -1; 
	if (subtestType != subtestTypeCreep) return;
	if (sensorType == 100) maxForce = 1000;
	if (sensorType == 500) maxForce = 5000;
	if (sensorType == 500 && testType == testTypeCompression) maxForce  = 2000;

	if (testForce<1 || testForce > maxForce) {
		startEnabled = false;
		errorMessage = 'ERROR: force not set (correct)!';
	}
}

function checkTestTarget() {
	if (subtestType != subtestTypeRelax && subtestType != subtestTypeCyclic) return;
	// console.log('goto', testTarget);
	if (testTarget<0 || testTarget>100) {
		startEnabled = false; 
		errorMessage = 'ERROR: target position not in range!';
	}
}

function checkTestCycles() {
	if (subtestType != subtestTypeCyclic) return;
	if (testCycles<0 || testCycles>1000) {
		startEnabled = false;
		errorMessage = 'ERROR: # cycles out of range';
	}
}

function checkUnsavedData() {
	if (debug) console.log('unsavedData', unsavedData)
	if (unsavedData) {
		startEnabled = false;
		errorMessage = 'ERROR: there is unsaved data, save or clear first';
		clearButton.disabled = false
		return true
	} else {
		return false
	}
}

function makeStartString() {
	// speed, force, target position, cycles if applicable.
	LETTString = "";
	LETTString += "T" + (testType+subtestType).toString();
	LETTString += "S" + testSpeed.toString();
	LETTString += "F" + testForce.toString();
	LETTString += "G" + testTarget.toString();
	LETTString += "N" + testCycles.toString();
	LETTString += "I\n";
	// print this always - errorchecking
	console.log('LETTString:', LETTString);
}

function showMessage(s, c) {
	// console.log(s, c);
	statusText.style.backgroundColor = c;
	statusText.innerText = s;
}

function gripperUp() {
	showMessage('Gripper Up', goodWarning);
	sendToLETT('A');
	LETTmoving = true;
}

function gripperDown() {
	showMessage('Gripper Down', goodWarning);
	sendToLETT('B');
	LETTmoving = true;
}

function gripperStop() {
	showMessage('', neutral);
	sendToLETT('C');
	LETTmoving = false;
}

function toggleDebug() {
	debug = !debug
	if (debug) {
		showMessage('debug on', badWarning); 
		testButton.disabled = false;
	} else {
		showMessage('debug off', goodWarning);
		testButton.disabled = true;
	}
}

function startStop() {
	console.log("start/stop pressed");
	startButton.style.backgroundColor = 'LightSalmon'
	if (!testRunning) {
		startEnabled = true; // the tests will disable if conditions are not met.
		checkTestType();
		checkSensorType();
		if (testType != testTypeData) {
			checkTestSpeed();
			checkTestForce();
			checkTestTarget();
			checkTestCycles();
		}
		makeStartString();
		checkUnsavedData();
		if (!startEnabled) {
			//console.log('no start');
			showMessage(errorMessage, badWarning);
			return;
		} else {
			showMessage('test running', goodWarning);
			testStarted = Date().toLocaleString()
			document.getElementById('smplLabel').style.visibility='visible'
			if (subtestType==subtestTypeCyclic) {
				console.log('**** visible')
				document.getElementById('cycLabel').style.visibility='visible'
				document.getElementById('cycl').style.visibility='visible'
			}
			clearData()
			tareForceValue = 0
			tareDisplacementValue = 0
			dataPoint = []
			testRunning = true;
			//startTime = LETTtime;
			startButton.innerHTML = "STOP";
			startButton.style.backgroundColor = 'LightRed'
			upButton.disabled = true;
			downButton.disabled = true;
			//console.log('save cookies')
			saveParameterCookies()
			//
			console.log('LETTString', LETTString);
			sendToLETT(LETTString);
		}
	} else { // test running: stop pressed
		sendToLETT('C\n');
		testRunning = false;
		upButton.disabled = true;
		downButton.disabled = true;
		startButton.innerHTML = "START";
		startButton.style.backgroundColor = 'LightRed'
	}
}

function sendToLETT(str) {
	if (BLEconnected) sendBLE(str)
	if (USBconnected) sendSerial(str)
}

function sendSerial(str) {
	enc = new TextEncoder();
	if (debug) console.log('sendSerial', str);
	var bytes = enc.encode(str);
	//console.log('bytes', bytes);
	const writer = port.writable.getWriter();
	writer.write(bytes);
	writer.releaseLock();
}

function addDataPoint(dp) {
	dataList.push([].concat(dp))
}

function getFilename(defaultName, extension) {
    let filename = prompt("Please enter a filename", defaultName)
    if (!filename) return null
    if (!filename.toLowerCase().endsWith(extension)) {
        filename += extension
    }
    return filename
}

function tareDisplacement() {
	if (tareDisplacementValue == 0) {
		tareDisplacementValue = dataPoint[posPos]
	} else {
		tareDisplacementValue = 0
	}
	if (debug) console.log('tare Displacement ', tareDisplacementValue)
}

function tareForce() {
	if (tareForceValue == 0) {
		tareForceValue = dataPoint[posFor]
	} else {
		tareForceValue = 0
	}
	if (debug) console.log('tare Force ', tareForceValue)
}

function assembleMetaData() {
    // const sep = ","
	const sep = (currentLocale === 'nl-NL') ? ';' : ','
    let i = 0
    testData = []
    testData[i++] = ""
    testData[i++] = sep + sep + "LETT number:" + LETTnumber
    testData[i++] = sep + sep + "SW Version " + LETTSoftwareVersion
    testData[i++] = ""
    testData[i++] = sep + sep + "Test parameters"
    testData[i++] = sep + sep + "Sensor: " + sensorType + "kg"
    testData[i++] = sep + sep + "Test type: " + testTypeText
    testData[i++] = sep + sep + "Speed: " + testSpeed
    testData[i++] = sep + sep + "Force limit: " + testForce
    testData[i++] = sep + sep + "Displacement: " + testTarget
    testData[i++] = sep + sep + "Cycles: " + testCycles
    testData[i++] = ""
    testData[i++] = sep + sep + "Test started: " + testStarted
    testData[i++] = sep + sep + "Final state: " + testEndReasons[testEndReason]
    testData[i++] = sep + sep + "Comment: " + freeText.value
    console.debug('testData', testData, 'length', testData.length)
}

// <script src="https://cdn.sheetjs.com/xlsx-latest/package/dist/xlsx.full.min.js"></script>
function saveData() {
	assembleMetaData()
	const filename = getFilename("LETTdata", ".xlsx")
	if (!filename) return
    // 1. Vraag de bestandsnaam op (pas extensie standaard aan naar .xlsx)
    //var filename = prompt("Please enter a filename", "LETTdata.xlsx");
    //if (!filename) return; // Geannuleerd door gebruiker

    // Zorg ervoor dat het bestand eindigt op .xlsx
    //if (!filename.toLowerCase().endsWith('.xlsx')) {
    //    filename += '.xlsx';
    //}

    // 2. Bouw de rijen op als een Array van Arrays (aoa)
    var rows = [];

    // Kolomkopteksten toevoegen
    rows.push([
        "Time [ms]", 
        "Extension [mm]", 
        "Force [N]", 
        "Resistance [Ohm]", 
        "Temperature [°C]",
		"Cycles"
    ]);

    // 3. Data toevoegen
    var testDataLinecount = 0;
    
    dataList.forEach(function(data) {
        // Haal de numerieke/ruwe waarden uit het data object
        var rowValues = Object.values(data);

        // Als er nog metadata-regels zijn uit testData, voeg deze toe in de kolommen erachter
        if (testDataLinecount < testData.length) {
            var metaText = testData[testDataLinecount] || "";
            
            // testData bevat oorspronkelijk puntkomma's als pseudo-kolommen (;;),
            // dus die splitsen we netjes over losse Excel-cellen:
            // var metaCells = metaText.split(";"); 
			// Be sure empty cells are empty and don't contain an empty string
			// Longer text will be cut of otherwise.
			const sep = (currentLocale === 'nl-NL') ? ';' : ','
			var metaCells = metaText.split(sep).map(cell => cell === "" ? null : cell);
            
            // Combineer de datakolommen met de metadata-kolommen
            rowValues = rowValues.concat(metaCells);
            testDataLinecount++;
        }

        rows.push(rowValues);
    });

    // 4. Maak het Excel werkblad en werkmap aan via SheetJS
    var worksheet = XLSX.utils.aoa_to_sheet(rows);
    var workbook = XLSX.utils.book_new();
    
    // Voeg het tabblad toe aan de werkmap (naam: "TestData")
    XLSX.utils.book_append_sheet(workbook, worksheet, "TestData");

    // 5. Exporteer en start de download automatisch
    XLSX.writeFile(workbook, filename);

    // Update de UI status
    if (typeof startButton !== 'undefined' && startButton) {
        startButton.style.backgroundColor = '#667292';
    }
    unsavedData = false;
	// Testing purpose, also save XLSX data
	saveDataCSV(filename.split(".")[0]+'.csv')
}

/*
### Belangrijkste veranderingen & voordelen:

1. **Geen `toLocaleString` meer:** Laat de nummers in `dataList` gewoon `numbers` blijven (`12.34`). SheetJS slaat ze op als echte getallen in het `.xlsx`-formaat. Excel toont ze bij de gebruiker automatisch met het juiste scheidingsteken (komma in NL, punt in US).
2. **Geen handmatige links/Blobs meer:** `XLSX.writeFile(workbook, filename)` vervangt al je code rondom `new Blob()`, `URL.createObjectURL` en `navigator.msSaveOrOpenBlob`. SheetJS regelt het opslaan voor alle browsers (ook IE/Edge).
3. **Metadata netjes in kolommen:** `testData` bevatte string-constructies met `;`. Door `.split(";")` toe te passen, worden deze eigenschappen in losse kolommen (naast je metingen) geplaatst in plaats van dat ze als één lange tekststring op elkaar geplakt worden.
*/

function saveDataCSV(filename) {
if (debug) console.info('SaveDataCVS ', filename)
  // Metadata bevat de meetparameters
  assembleMetaData()
  // const filename = getFilename("LETTdata", ".csv")
  
  if (!filename) return

  // Prompt the user for a filename
  //var filename = prompt("Please enter a filename", "dataset.csv");

  // Prepare the CSV content
  var csvContent = "Time [ms];Extension [mm];Force [N];Resistance [Ohm];Temperature [°C]\n";

  // Iterate over the dataset and append each row to the CSV content
  testDataLinecount = 0
  if (debug) console.log('current locale', currentLocale)
  dataList.forEach(function(data) {
	if (debug) console.log('data', data)
	// US - International
	// var row = Object.values(data).join(";") // Join the values with semicolons
	// NL-nl - met komma in plaats van decimale punt
	var row = Object.values(data)
  		.map(value => typeof value === 'number' ? value.toLocaleString(currentLocale, { useGrouping: false }) : value)
  		.join(";");
	if (testDataLinecount < testData.length) {
		csvContent += row + testData[testDataLinecount] + "\n"
		testDataLinecount += 1
	} else {
		csvContent += row + "\n"
	}
  })

  // Create a blob with the CSV content
  var blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });

  // Check if the browser supports the 'msSaveOrOpenBlob' method (for IE)
  // if (navigator.msSaveOrOpenBlob) {
  //	navigator.msSaveOrOpenBlob(blob, filename);
  // } else {
	// Create a temporary link element
	var link = document.createElement("a");
	if (link.download !== undefined) {
	  // Set the download attribute and the object URL to the link
	  link.setAttribute("href", URL.createObjectURL(blob));
	  link.setAttribute("download", filename);

	  // Simulate a click on the link to trigger the download
	  link.style.visibility = "hidden";
	  document.body.appendChild(link);
	  link.click();
	  document.body.removeChild(link);

	  startButton.style.backgroundColor = '#667292'
	  unsavedData = false

	}
  // }
}

function clearData(override = false) {
	if (override) {
		if (confirm("delete unsaved data?")) {
			console.log('delete')
		} else {
			console.log('return')
			return
		}			
	}

	if (checkUnsavedData() && !override) return
	myChart.config.data.datasets[0].data = [] // Force
	myChart.config.data.datasets[1].data = [] // Resistance
	myChart.config.data.datasets[2].data = [] // Temperature
	myChart.config.data.datasets[3].data = [] // Temperature
	myChart.update('none')
	dataList = []
	clearButton.disabled = true
	saveButton.disabled = true
	unsavedData = false
	// https://www.geeksforgeeks.org/how-to-change-text-label-orientation-on-x-axis-in-chart-js/
	// myChart.options.scales.y.title.text='New Label'
	startButton.style.backgroundColor = '#667292'
}

// If the received data is a (measurement) sample we extract, show and store the data
function processMeasurementData(token) {
	console.info('process Measurement Data:', token)
    const prefix = token[0]
    
    if (prefix === MSG.POSITION) {
        const position = parseFloat(token.slice(1))
        dataPoint[posPos] = position
        document.getElementById("pos").innerHTML = (position - tareDisplacementValue).toFixed(2)
    }
    if (prefix === MSG.FORCE) {
        const force = parseFloat(token.slice(1))
        dataPoint[posFor] = force
        document.getElementById("frc").innerHTML = (force - tareForceValue).toFixed(2)
    }
    if (prefix === MSG.TIME) {
        const time = parseInt(token.slice(1))
        dataPoint[posTim] = time
        if (testRunning) document.getElementById("tim").innerHTML = time
    }
    if (prefix === MSG.CYCLE_NUM) {
        const cycle = parseInt(token.slice(1))
        dataPoint[posNum] = cycle
        document.getElementById("cycl").innerHTML = cycle
    }
	if (prefix === MSG.RESISTANCE) { // resistance
		const value = parseFloat(token.slice(1))
		if (value < 1000) {
			resistance = value.toFixed(2)
		} else if (value > 1250000) { // consider this as overflow value
			resistance = -1
		} else {
			resistance = value.toFixed(0)
		}
			
		dataPoint[posRes] = resistance
		document.getElementById("res").innerHTML=resistance;
	}

	if (prefix === MSG.TEMPERATURE) { // k-type temperature
		const temperature = parseFloat(token.slice(1));
		dataPoint[posTem] = temperature
		document.getElementById("tmp").innerHTML=temperature;
	}
}

// Received token is LETT device (configuration) information
function processDeviceInfo(token) {
	console.info('process Device Info:', token)
	const prefix = token[0]

    if (prefix === MSG.SW_VERSION) {
        const version = token.slice(1)
        document.getElementById('swver').innerText = '&nbsp;V' + version
        LETTSoftwareVersion = version
    }

    if (prefix === MSG.LETT_NUM) {
        const lettNumber = parseInt(token.slice(1))
        document.getElementById("num").innerHTML = "LETT " + lettNumber
        LETTnumber = lettNumber
    }

    if (prefix === MSG.HW_CONFIG) {
        const config = parseInt(token.slice(1))
        if (config & HW_BITS.SENSOR_100)  { sensorType = 100; document.getElementById("sensor100").checked = true }
        if (config & HW_BITS.SENSOR_500)  { sensorType = 500; document.getElementById("sensor500").checked = true }
		if (config & HW_BITS.FOUR_POINT) { 
	        document.getElementById("4pts").innerHTML = "4Point"
	        document.getElementById("resLabel").style.visibility = 'visible'
	        resRadio.disabled = false
	    }
	    if (config & MSG.HW_BTS.K_TYPE) { 
	        document.getElementById("ktype").innerHTML = "K-Type"
	        document.getElementById("tmpLabel").style.visibility = 'visible'
	    } 
	}
}


function processIncoming(line) {
	if (debug) console.log('line:', line)
	// incoming is mostly confusing users. it's gone from the gui.
	// document.getElementById("info").style.color = 'darkGrey'
	// document.getElementById("info").innerHTML=line

	// the new, cleaner processIncoming...
	var tokens = line.split(';')
	tokens.forEach(token => {
        if (MEASUREMENT_PREFIXES.has(token[0])) processMeasurementData(token)
        if (DEVICE_INFO_PREFIXES.has(token[0])) processDeviceInfo(token)
        // if (token[0] === MSG.TEST_END)            processTestEnd(token)
    })
   
	
	var data = tokens; // data is 'old' and will be replaced by tokens
	for (i = 0; i<data.length; i++) {
		//console.log(data[i]);
		/////////////////////////////////////////////////////////////////////////////////
		// Here's the 'normal data' as sent during measurements or when the LETT is idle.
		// standard data package (force, position, time, resistance, temperature
	   /* measurement data handled in the new processMeasurementData
		if (data[i].startsWith('p')) { // position
			//console.log('p', data[i].split('p'))
			pos = parseFloat(data[i].split('p')[1])
			dataPoint[posPos] = pos
			document.getElementById("pos").innerHTML=(pos - tareDisplacementValue).toFixed(2)
			//myChart.config.data.datasets[0].data[samples%100].x=pos
		}

		if (data[i].startsWith('f')) { // force
			if (debug) console.log('f', data[i].split('f'))
			force = parseFloat(data[i].split('f')[1])
			dataPoint[posFor] = force
			document.getElementById("frc").innerHTML=(force - tareForceValue).toFixed(2)
			//myChart.config.data.datasets[0].data[samples%100].y=force
		}

		if (data[i].startsWith('t')) { // timestamp
			//console.log('t', data[i].split('t'))
			LETTtime = parseFloat(data[i].split('t')[1])
			dataPoint[posTim] = LETTtime
			if (testRunning) {
				document.getElementById("tim").innerHTML=LETTtime
			}
		}

		if (data[i].startsWith('r')) { // resistance
			//console.log('f', data[i].split('f'));
			res = parseFloat(data[i].split('r')[1]);
			if (res < 1000) {
				res = res.toFixed(2)
			} else if (res > 1250000) {
				res = -1
			} else {
				res = res.toFixed(0)
			}
			
			dataPoint[posRes] = res
			document.getElementById('resLabel').style.visibility='visible'
			document.getElementById("res").innerHTML=res;
			resRadio.disabled = false
		}

		if (data[i].startsWith('k')) { // k-type temperature
			//console.log('f', data[i].split('f'));
			temp = parseFloat(data[i].split('k')[1]);
			dataPoint[posTem] = temp
			document.getElementById("tmp").innerHTML=temp;
		}
		
		if (data[i].startsWith('n')) { // cycle number
			// console.log('n', data[i], data[i].split('n'));
			num = parseFloat(data[i].split('n')[1]);
			dataPoint[posNum] = num
			document.getElementById("cycl").innerHTML=num;
		}
	   */
		
		/////////////////////////////////////////////////////////////////////////////////		
		// Here's the 'administrative data' as sent during initialisation.
		// standard data package (LETT number, software version, installed loadcell,
		// presence of ADC and/or K-Type temperature sensor
		//if (data[i].startsWith('V')) { // LETT number
		if (data[i].indexOf('V') != -1) { // LETT number (OBSOLETE - OLD PROTOCOL VERSION)
			console.warn('*** old protocol data: ', data[i]);
			if(debug) console.log('V', data[i].split('V')[1]);
			n = parseInt(data[i].split('V')[1]);
			document.getElementById("num").innerHTML="LETT " + n;
		}				

		// configuration info (
		if (data[i].startsWith('L')) { // Loadcell / Sensor installed (OBSOLETE - OLD PROTOCOL VERSION)
			console.warn('*** old protocol data: ', data[i]);
			s = parseInt(data[i].split('L')[1]);
			if (s==1) {
				sensorType = 100;
				document.getElementById("sensor100").checked=true;
			}
			if (s==5) {
				sensorType = 500;
				document.getElementById("sensor500").checked=true;
			}
		}

	   /*
		if (data[i].startsWith('W')) { // Versionstring new style
			v = data[i].split('W')[1].substr(0);
			document.getElementById('swver').innerText = ' V' + v
			LETTSoftwareVersion = v
			if (debug) console.log('LETT Software V', LETTSoftwareVersion)
		}

		if (data[i].startsWith('X')) { // LETT number (new style)
			n = parseInt(data[i].split('X')[1]);
			document.getElementById("num").innerHTML="LETT " + n;
			LETTnumber = n;
			if (debug) console.log('LETTnumber', LETTnumber)
		}
	
		//////////////////////////////////////////////////////////////////////
		// Hardware config (bitwise)
		// 0001 - 100 kg installed, 0010 - 500 kg installed
		// 0100 - ADS1115 installed, 1000 - MPC (K-type) installed.		
		if (data[i].startsWith('Y')) { // Hardware config (fourpoint / K-Type)
			h = parseInt(data[i].split('Y')[1]);
			if (h &  1) {
				sensorType = 100;
				document.getElementById("sensor100").checked=true;
			}
			if (h &  2) {
				sensorType = 500;
				document.getElementById("sensor500").checked=true;
			}
			if (h &  4) {
				document.getElementById("4pts").innerHTML="4Point";
				document.getElementById("resLabel").style.visibility='visible'
				resRadio.disabled = false // implicit reference to html, 
			}
			if (h & 16) {
				document.getElementById("ktype").innerHTML="K-Type";
				document.getElementById("tmpLabel").style.visibility='visible'
			}
		}
	   */
		
		if (data[i].startsWith('C')) { // End of test
			console.log(data[i])
			testRunning = false;
			testEndReason = parseInt(data[i].split('C')[1]);
			showMessage('test finished:' + testEndReasons[testEndReason], goodWarning);
			upButton.disabled = false;
			downButton.disabled = false;
			startButton.innerHTML = "START";
			saveButton.disabled = false
			clearButton.disabled = false
			//saveButton.style.backgroundColor = good
		}

	}		
	if (testRunning) {
		// showData()
		unsavedData = true
		addDataPoint(dataPoint) // add record to testData
		plotData(dataPoint)	// update plot.
		// myChart.update() // now in plotData
	}
}


function plotData(p) {
	if (debug) console.log('plotData', p);
	myChart.config.data.datasets[0].data.push({x: p[posPos], y:p[posFor]}) // Displacement vs Force
	myChart.config.data.datasets[1].data.push({x: p[posTim], y:p[posFor]}) // Time vs Force
	myChart.config.data.datasets[2].data.push({x: p[posPos], y:p[posRes]}) // Displacement vs Resistance
	myChart.config.data.datasets[3].data.push({x: p[posTim], y:p[posRes]}) // Time vs Resistance
	myChart.update()	
}

// Serial stuff
var lineBuffer = '';
async function getReader() {
	//console.log('getReader');
	port = await navigator.serial.requestPort({});
	await port.open({ baudRate: 38400 });
	//console.log('port is open');
	const appendStream = new WritableStream({
		write(chunk) {
		if (debug) console.log('chunk:', chunk);
		lineBuffer += chunk;
		var lines = lineBuffer.split('\n');				
		while (lines.length > 1) {
			if (testRunning) {
				samples +=1;
				document.getElementById("smpl").innerHTML=samples;
			}
			var line = lines.shift();
			processIncoming(line);
		}
		lineBuffer = lines.pop();
		}
	});
		
	// console.log('port.readable');
	port.readable
	  .pipeThrough(new TextDecoderStream())
	  .pipeTo(appendStream);	
		
	//console.log('document.querySelector');
        document.querySelector('input').disabled = false;

	port.addEventListener('disconnect', (event) => {
		console.log('port: lost connection');
		showMessage('port disconnected!', bad)
	});

	// opening the port causes a reset of Arduino. 
	// Wait for it to initialize and turn on printing.
	setTimeout(function () {
		if (debug) console.log('Timer expired')
		USBconnected = true;
		sendToLETT('P\n')
		console.log('request version info')
		sendToLETT('V\n')
	        //connectButton.innerText = '🔌 Disconnect';
        	connectButton.disabled = true;
        	startButton.disabled = false;
        	upButton.disabled = false;
        	downButton.disabled = false;
		showMessage('LETT connected, have fun!', good)
	}, 3500)


	navigator.serial.addEventListener('connect', (e) => {
		console.log('(re)connected')
		showMessage('port (re)connected, you must start over!', badWarning)
		setTimeout(function () {
			location.reload()
		}, 5000)
	});


	navigator.serial.addEventListener('disconnect', (e) => {
		console.log('navigator: disconnected')
		showMessage('port disconnected!', bad)
	});			
		
}

if (debug) console.log('eventlistener beforeunload')
window.addEventListener("beforeunload", function (e) {
	console.log('unloadevent')
	if (unsavedData) {
		var confirmationMessage = 'It looks like you have been editing something. '
			    + 'If you leave before saving, your changes will be lost.';

		(e || window.event).returnValue = confirmationMessage; //Gecko + IE
		return confirmationMessage; //Gecko + Webkit, Safari, Chrome etc.
	} else {
		return
	}
});

if (navigator.userAgent.includes("Firefox")) {
	console.log("Firefox detected")
	firefoxWarning.style.display = "initial";
}

console.log('WebLETT.js loaded');
