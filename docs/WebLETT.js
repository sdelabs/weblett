// Toggle the locale for data saving
// nl-NL is for Dutch installs of Excel (not neccesaraly Dutch Language !)
// en-US is for non Dutch
/* 
const toggleLocale = document.getElementById('toggle-locale');
toggleLocale.addEventListener('click', () => {
    // 1. Draai de status om
    currentLocale = (currentLocale === 'nl-NL') ? 'en-US' : 'nl-NL';
    // 2. Pas de tekst in de cell aan
	toggleLocale.textContent = (currentLocale === 'nl-NL') ? 'data (NL)' : 'data (US)';
});
*/

speedInput.oninput = function() {
    testSpeed = parseInt(this.value)
}

targetInput.oninput = function() {
    testTarget = parseInt(this.value)
}

forceInput.oninput = function() {
    testForce = parseInt(this.value)
}

cyclesInput.oninput = function() {
	testCycles = parseInt(this.value)
}

holdInput.oninput = function() {
	testHoldtime = parseInt(this.value)
}

// A cleaner solution for setting the sliders. 
const modes = {
    fail:  { speed: true, target: false, force: false,  cycles: false, hold: false },
    creep:  { speed: true, target: false,  force: true, cycles: false, hold: false },
    relax:  { speed: true, target: true,  force: false, cycles: false, hold: true },
    cyclic:  { speed: true, target: true,  force: false, cycles: true, hold: true },
    collect:  { speed: false, target: false, force: false, cycles: false, hold: false }
};

function updateParams(modeName) {
    const p = modes[modeName];
    
    // De sliders en labels zitten in de 'param' groep
    speedInput.disabled  = !p.speed;
    targetInput.disabled = !p.target;
    forceInput.disabled  = !p.force;
    cyclesInput.disabled = !p.cycles;
    holdInput.disabled   = !p.hold;

    // visuele feedback (flets maken)
    speedText.style.opacity  = p.speed  ? "1" : "0.3";
    targetText.style.opacity = p.target ? "1" : "0.3";
    forceText.style.opacity  = p.force  ? "1" : "0.3";
    // cyclesText.style.opacity = p.cycles ? "1" : "0.3";
}

function testTypeChanged() {
    if (document.getElementById('collect').checked) {
        updateParams('collect')
    } else {
        // herstel de staat op basis van de huidige subtest
        const subtest = document.querySelector('input[name="test-sub"]:checked')
        if (subtest) updateParams(subtest.value)
    }
}

function sensorClicked(s) {
    if (s == 100) {
        sensorType = 100
        sendToLETT(CMD.SENSOR + '100\n')
    }
    if (s == 500) {
        sensorType = 500
        sendToLETT(CMD.SENSOR + '500\n')
    }
    console.log('sensor clicked:', sensorType)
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
	if (document.getElementById('collect').checked) {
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
	let maxForce = -1; 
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
    return  CMD.TEST_TYPE + (testType + subtestType) +
            CMD.SPEED     + testSpeed +
            CMD.FORCE     + testForce +
            CMD.TARGET    + testTarget +
            CMD.CYCLES    + testCycles +
            CMD.HOLDTIME  + testHoldtime +
            CMD.START     + '\n'
}

function showMessage(s, c) {
	// console.log(s, c);
	statusText.style.backgroundColor = c;
	statusText.innerText = s;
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

function stopTest() {
    sendToLETT('C\n')
    testRunning = false
    upButton.disabled = true
    downButton.disabled = true
    startButton.innerHTML = "START"
	// startButton.style.backgroundColor = 'LightRed'
}

function validateTestSettings() {
    startEnabled = true
    checkTestType()
    checkSensorType()
    if (testType != testTypeData) {
        checkTestSpeed()
        checkTestForce()
        checkTestTarget()
        checkTestCycles()
    }
    checkUnsavedData()
    if (!startEnabled) {
        showMessage(errorMessage, badWarning)
        return false
    }
    return true
}

function startTest() {
    const LETTString = makeStartString()
    clearData()
    tareForceValue = 0
    tareDisplacementValue = 0
    dataPoint = []
    testRunning = true
    testStarted = Date().toLocaleString()
    
    // UI updates
    showMessage('test running', goodWarning)
    startButton.innerHTML = "STOP"
    startButton.style.backgroundColor = 'Salmon'
    upButton.disabled = true
    downButton.disabled = true
    document.getElementById('smplLabel').style.visibility = 'visible'
    if (subtestType == subtestTypeCyclic) {
        document.getElementById('cycLabel').style.visibility = 'visible'
        document.getElementById('cycl').style.visibility = 'visible'
    }
    
    saveParameterCookies()
	console.info('LETTString: ', LETTString)
    sendToLETT(LETTString)
}

function startStop() {
	console.log("start/stop pressed");
	startButton.style.backgroundColor = 'LightSalmon'

	if (testRunning) {
		console.log('testRunning')
        stopTest()
        return
    }
	if (validateTestSettings()) startTest()	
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

function assembleMetaData() {
    // const sep = (currentLocale === 'nl-NL') ? ';' : ','
    // const cell = (text) => sep + sep + text  // helper: tekst in derde kolom
    const cell = (text) => [null, null, text]  // helper: tekst in derde kolom

    const meta = [
        [],
        cell("LETT number: "   + LETTnumber),
        cell("SW Version: "    + LETTSoftwareVersion),
        [],
        cell("Test parameters"),
        cell("Sensor: "        + sensorType + "kg"),
        cell("Test type: "     + testTypeText),
        cell("Speed: "         + testSpeed),
        cell("Force limit: "   + testForce),
        cell("Displacement: "  + testTarget),
        cell("Cycles: "        + testCycles),
        [],
        cell("Test started: "  + testStarted),
        cell("Final state: "   + TEST_END_REASONS[testEndReason]),
        cell("Comment: "       + freeText.value)
    ]

    console.debug('meta', meta, 'length', meta.length)
    return meta
}

function saveData() {
	const metaData = assembleMetaData()
    // 1. Vraag de bestandsnaam op (pas extensie standaard aan naar .xlsx)
	const filename = getFilename("LETTdata", ".xlsx")
	if (!filename) return

	// 2. Bouw de rijen op als een Array van Arrays (aoa)
    var rows = [];

	/* 
    // Headertext (OLD - replaced by conditional header)
    rows.push([
        "Time [ms]", 
        "Extension [mm]", 
        "Force [N]", 
        "Resistance [Ohm]", 
        "Temperature [°C]",
		"Cycles"
    ]);
	*/

	// NEW: Dynamische header op basis van beschikbare data
	const headers = ["Time [ms]", "Extension [mm]", "Force [N]"]
	if (LETTHWconfig & HW_BITS.FOUR_POINT) headers.push("Resistance [Ohm]")
	if (LETTHWconfig & HW_BITS.K_TYPE)     headers.push("Temperature [°C]")
	if (subtestType === subtestTypeCyclic) {
		headers.push("Cycles")
		headers.push("Direction")
	}
	rows.push(headers)
	
    // 3. Data 
    // var testDataLinecount = 0;

	dataList.forEach(function(data, index) {
	    var rowValues = Object.values(data)
	    if (index < metaData.length) { // if there is still metaData available
	        // const sep = (currentLocale === 'nl-NL') ? ';' : ','
	        // var metaCells = metaData[index].split(sep).map(cell => cell === "" ? null : cell)
	        // rowValues = rowValues.concat(metaCells)
			rowValues = rowValues.concat(metaData[index])
	    }
	    rows.push(rowValues)
	})
		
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
	// Also save XLSX data
	// saveDataCSV(filename.split(".")[0]+'.csv')
}

/* Obsolete (unless one doesn't want excel format)
function saveDataCSV(filename) {
  if (debug) console.info('SaveDataCVS ', filename)
  // Metadata bevat de meetparameters
  assembleMetaData()

  if (!filename) return // should never happen, filename is set in savedata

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
	  //unsavedData = false
  }
}
*/

function clearData(override = false) {
	if (debug) console.log('cleardata, override: ', override)
	if (checkUnsavedData() && !override) return
	myChart.config.data.datasets[0].data = [] // Force
	myChart.config.data.datasets[1].data = [] // Resistance
	myChart.config.data.datasets[2].data = [] // Temperature
	myChart.config.data.datasets[3].data = [] // Temperature
	myChart.update('none')
	dataList = []
	samples = 0
	document.getElementById('smpl').innerHTML = samples
	clearButton.disabled = true
	saveButton.disabled = true
	unsavedData = false
	showMessage('', neutral)
	// https://www.geeksforgeeks.org/how-to-change-text-label-orientation-on-x-axis-in-chart-js/
	// myChart.options.scales.y.title.text='New Label'
	// TODO: should be a named color.
	startButton.style.backgroundColor = '#667292'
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
