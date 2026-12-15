// https://www.w3schools.com/js/js_cookies.asp

function saveParameterCookies() {
	if (debug) console.log('save cookies')
	setCookie("LETTtest", testType)
	setCookie("LETTsubtest", subtestType)
	setCookie("LETTspeed", testSpeed)
	setCookie("LETTforce", testForce)
	setCookie("LETTtarget", testTarget)
	setCookie("LETTcycles", testCycles)	
	setCookie("LETTholdtime", testHoldtime)	
}

function getParameterCookies() {
	if (debug) console.log('get cookies')
	testType  = getCookie("LETTtest")
	if (testType == "") testType = testTypeTensile 
	if (debug) console.log('LETTtest', testType)
	if (testType==testTypeTensile) document.getElementById('tensile').checked = true
	if (testType==testTypeCompression) document.getElementById('compression').checked = true
	if (testType==testTypeTensile) document.getElementById('tensile').checked = true
	if (testType==testTypeData) document.getElementById('collect').checked = true

	subtestType  = getCookie("LETTsubtest")
	if (subtestType == "") subtestType = subtestTypeFail 
	if (debug) console.log('LETTsubtest', subtestType)
	if (subtestType == subtestTypeFail) { document.getElementById('fail').checked = true; updateParams('fail') } 
	if (subtestType == subtestTypeRelax) { document.getElementById('relax').checked = true; updateParams('relax') } 
	if (subtestType == subtestTypeCreep) { document.getElementById('creep').checked = true; updateParams('creep') }
	if (subtestType == subtestTypeCyclic) { document.getElementById('cyclic').checked = true; updateParams('cyclic') }

	testSpeed  = getCookie("LETTspeed")
	if (testSpeed == "") testSpeed = 15
	speedInput.value = testSpeed
	// speedText.innerText = testSpeed

	testForce  = getCookie("LETTforce")
	if (testForce == "") testForce = 10
	forceInput.value = testForce
	// forceText.innerText = testForce
	
	testTarget = getCookie("LETTtarget")
	if (testTarget == "") testTarget = 10
	targetInput.value = testTarget
	// targetText.innerText = testTarget
	
	testCycles = getCookie("LETTcycles")
	if (testCycles == "") testCycles = 8
	if (debug) console.log('cycles', testCycles)
	cyclesInput.value = testCycles
	// cyclesText.innerText = testCycles

	testHoldtime = getCookie("LETTholdtime")
	if (testHoldtime == "") testHoldtime = 0
	if (debug) console.log('holdtime', testHoldtime)
	holdInput.value = testHoldtime
}

function setCookie(cname, cvalue, exdays = 90) {
	if (debug) console.log('setCookie', cname, cvalue)
	const d = new Date()
	d.setTime(d.getTime() + (exdays*24*60*60*1000))
	let expires = "expires="+ d.toUTCString()
	document.cookie = cname + "=" + cvalue + ";" + expires + ";path=/; SameSite=Strict"
}

function getCookie(cname) {
	if (debug) console.log('getCookie:', cname)
	let name = cname + "="
	let decodedCookie = decodeURIComponent(document.cookie)
	let ca = decodedCookie.split(';')
	for(let i = 0; i <ca.length; i++) {
		let c = ca[i];
		while (c.charAt(0) == ' ') {
			c = c.substring(1)
		}
		if (c.indexOf(name) == 0) {
			// console.log(name)
			return c.substring(name.length, c.length)
		}
	}
	return ""
}

// for testing purposes it's convenient to clear all cookies
function clearAllCookies() {
    const expires = 'Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;'
    COOKIE_NAMES.forEach(name => document.cookie = name + '=; ' + expires)
    console.log('cookies cleared')
}

/*
function clearAllCookies() {
	console.log('cleared cookies');
	document.cookie = name +'=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
	document.cookie = 'LETTspeed=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
	document.cookie = 'LETTforce=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
	document.cookie = 'LETTtarget=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
	document.cookie = 'LETTcycles=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
}
*/

// and read existing cookies
document.cookie = 'a; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
getParameterCookies()

console.info('cookies.js loaded')
