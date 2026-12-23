// UI-Handlers (User interaction)

// Tare functions: set current value as zero reference point, click again to remove the offset
// Used in manual operation (automatic tests will tare the values automatically
function tareDisplacement() {
	if (tareDisplacementValue == 0) {
		tareDisplacementValue = dataPoint[idxPosition]
	} else {
		tareDisplacementValue = 0
	}
	if (debug) console.log('tare Displacement ', tareDisplacementValue)
}

function tareForce() {
	if (tareForceValue == 0) {
		tareForceValue = dataPoint[idxForce]
	} else {
		tareForceValue = 0
	}
	if (debug) console.log('tare Force ', tareForceValue)
}

function gripperUp() {
	showMessage('Gripper Up', goodWarning);
	sendToLETT(CMD.UP);
	LETTmoving = true;
}

function gripperDown() {
	showMessage('Gripper Down', goodWarning);
	sendToLETT(CMD.DOWN);
	LETTmoving = true;
}

function gripperStop() {
	showMessage('', neutral);
	sendToLETT(CMD.STOP);
	LETTmoving = false;
}

clearButton.addEventListener('click', function() {
    if (!clearConfirmPending) {
        clearConfirmPending = true
        clearButton.innerHTML = "SURE?"
        clearButton.style.backgroundColor = badWarning
        showMessage('Click CLEAR again to confirm, or wait', badWarning)
        setTimeout(() => {
            clearConfirmPending = false
            clearButton.innerHTML = "CLEAR"
            clearButton.style.backgroundColor = ''
            showMessage('', neutral)
        }, 3000)
    } else {
        clearConfirmPending = false
        clearButton.innerHTML = "CLEAR"
        clearButton.style.backgroundColor = ''
        showMessage('', neutral)
        clearData(true)
    }
})

console.info('UI-Handlers loaded')
