// dataparser - parses all received data from LETT

// If the received data is a (measurement) sample we extract, show and store the data
function processMeasurementData(token) {
	if (debug) console.info('process Measurement Data:', token)
    const prefix = token[0]
    
    if (prefix === MSG.POSITION) {
        const position = parseFloat(token.slice(1))
        dataPoint[idxPosition] = position
        document.getElementById("pos").innerHTML = (position - tareDisplacementValue).toFixed(2)
    }
    if (prefix === MSG.FORCE) {
        const force = parseFloat(token.slice(1))
        dataPoint[idxForce] = force
        document.getElementById("frc").innerHTML = (force - tareForceValue).toFixed(2)
    }
    if (prefix === MSG.TIME) {
        const time = parseInt(token.slice(1))
        dataPoint[idxTime] = time
        // if (testRunning) document.getElementById("tim").innerHTML = time
		if (testRunning) document.getElementById("tim").innerHTML = (time / 1000).toFixed(1)
    }
    if (prefix === MSG.CYCLE_NUM) {
        const cycle = parseInt(token.slice(1))
        dataPoint[idxCycle] = cycle
        document.getElementById("cycl").innerHTML = cycle
    }
	if (prefix === MSG.DIRECTION) {
    	const direction = parseInt(token.slice(1))
    	dataPoint[idxDirection] = direction
	}
	if (prefix === MSG.RESISTANCE) { // resistance
		const value = parseFloat(token.slice(1))
		const resistance = value > 1250000 ? -1 : value
		dataPoint[idxResistance] = resistance

		// format display value to prevent many decimals
    	const displayValue = resistance === -1 ? '-1' 
        	: value < 1000 ? resistance.toFixed(2) 
        	: resistance.toFixed(0)
    	document.getElementById("res").innerHTML = displayValue

		/* inconsistent behaviour in excel / csv output (-1 is interpreted as String) 
		if (value < 1000) {
			resistance = value.toFixed(2)
		} else if (value > 1250000) { // consider this as overflow value
			resistance = -1
		} else {
			resistance = value.toFixed(0)
		}
		*/
		
		document.getElementById("res").innerHTML=resistance;
	}

	if (prefix === MSG.TEMPERATURE) { // k-type temperature
		const temperature = parseFloat(token.slice(1));
		dataPoint[idxTemperature] = temperature
		document.getElementById("tmp").innerHTML=temperature;
	}
}

// Received token is LETT device (configuration) information
function processDeviceInfo(token) {
	if (debug) console.info('process Device Info:', token)
	const prefix = token[0]

    if (prefix === MSG.SW_VERSION) {
        const version = token.slice(1)
        document.getElementById('swver').innerText = ' V' + version
        LETTSoftwareVersion = version
    }

    if (prefix === MSG.LETT_NUM) {
        const lettNumber = parseInt(token.slice(1))
        document.getElementById("num").innerHTML = "LETT " + lettNumber
        LETTnumber = lettNumber
    }

    if (prefix === MSG.HW_CONFIG) {
        LETTHWconfig = parseInt(token.slice(1))
        if (LETTHWconfig & HW_BITS.SENSOR_100)  { sensorType = 100; document.getElementById("sensor100").checked = true }
        if (LETTHWconfig & HW_BITS.SENSOR_500)  { sensorType = 500; document.getElementById("sensor500").checked = true }
		if (LETTHWconfig & HW_BITS.FOUR_POINT) { 
	        document.getElementById("4pts").innerHTML = "4Point"
	        document.getElementById("resLabel").style.visibility = 'visible'
	        resRadio.disabled = false
	    }
	    if (LETTHWconfig & HW_BITS.K_TYPE) { 
	        document.getElementById("ktype").innerHTML = "K-Type"
	        document.getElementById("tmpLabel").style.visibility = 'visible'
	    } 
	}
}

// LETT send process ended ('C'), adapt the gui to save data and restart.
function processTestEnd(token) {
    testRunning = false
    testEndReason = parseInt(token.slice(1))
    showMessage('test finished: ' + TEST_END_REASONS[testEndReason], goodWarning)
    upButton.disabled = false
    downButton.disabled = false
    startButton.innerHTML = "START"
    startButton.style.backgroundColor = '#667292'
    saveButton.disabled = false
    clearButton.disabled = false
}

// A line of data has been received, containing tokens in the form of
// <LETTER><value>; 
// Determine the type of packet, process as appropriate.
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
        if (token[0] === MSG.TEST_END)          processTestEnd(token)
    })
   
	
	// TODO: remove this after all LETTs have been verified having new firmware
    tokens.forEach(token => {
        if (token.indexOf('V') != -1) {
            console.warn('*** old protocol data: ', token)
            document.getElementById("num").innerHTML = "LETT " + parseInt(token.split('V')[1])
        }
        if (token.startsWith('L')) {
            console.warn('*** old protocol data: ', token)
            const s = parseInt(token.split('L')[1])
            if (s == 1) { sensorType = 100; document.getElementById("sensor100").checked = true }
            if (s == 5) { sensorType = 500; document.getElementById("sensor500").checked = true }
        }
    })
		
	   /* 
		if (data[i].startsWith('C')) { // End of test
			console.log(data[i])
			testRunning = false;
			testEndReason = parseInt(data[i].split('C')[1]);
			showMessage('test finished:' + TEST_END_REASONS[testEndReason], goodWarning);
			upButton.disabled = false;
			downButton.disabled = false;
			startButton.innerHTML = "START";
			saveButton.disabled = false
			clearButton.disabled = false
			//saveButton.style.backgroundColor = good
		}
	   */
	
	if (testRunning) {
		// showData()
		unsavedData = true
		addDataPoint(dataPoint) // add record to testData
		plotData(dataPoint)	// update plot.
		// myChart.update() // now in plotData
	}
}

console.info('dataparser.js loaded')
