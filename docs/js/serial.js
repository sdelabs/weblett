// Serial stuff
async function getReader() {
	var lineBuffer = '';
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
		// sendToLETT('P\n')
		sendToLETT(CMD.PRINT + '\n')
		console.log('request version info')
		// sendToLETT('V\n')
		sendToLETT(CMD.VERSION + '\n')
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


console.info("serial.js loaded")
