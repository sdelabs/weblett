// Gebruik const voor variabelen die niet veranderen
const ctx = document.getElementById("myChartCanvas");

const myChart = new Chart(ctx, {	
	type: 'scatter',
	data: {
		datasets: [{
			label: "Force vs Displacement",
			showLine: true,
			borderColor: '#003f5c', //'lightBlue',
			fill: false,
			data: [] //{x:7, y:6}, {x:15, y:16}] // just for testing
		}, {
			label: "Force vs Time",
			showLine: true,
			hidden: true,
			borderColor: '#d45087', // #FF6384',
			fill: false,
			data: [] //{x:17, y:56}, {x:25, y:66}]
		}, {
			label: ["Resistance vs Displacement", "(only on some LETTs)"],
			//label: "Temperature",
			showLine: true,
			hidden: true,
			borderColor: '#665191', //'#36A2EB',
			fill: false,
			data: [] //{x:1, y:2}, {x:3, y:4}]
		}, {
			label: ["Resistance vs Time", "(only on some LETTs)"],
			//label: "Temperature",
			showLine: true,
			hidden: true,
			borderColor: '#665191', //'#36A2EB',
			fill: false,
			data: [] //{x:1, y:20}, {x:5, y:10}]
		} ]
	},
	options: {
		responsive: true,
		maintainAspectRatio: false, 
		resizeDelay: 10,
		plugins: {
			legend: {
				display: false
			},
		},

		elements: {
			point:{
				radius: 5
			}
		},
		pointStyle: false,
		
		scales: {
    		x: {
      			//type: 'time',
      			type: 'linear',
      			display: true,
      			title: {
        			display: true,
        			text: 'displacement [mm]'
      			},
	      		ticks: {
	        		major: {
	          			enabled: true
	        		},
		        	color: (context) => context.tick && context.tick.major && '#FF0000',
		        	font: function(context) {
			          	if (context.tick && context.tick.major) {
			            		return {
			              			weight: 'bold'
			            		};
			          	}
			        }
	      		}
    		},
    		y: {
      			display: true,
      			title: {
        		display: true,
        			text: 'force [N]'
      			}
    		}
		} // scales
	}
});

function rbAxisClicked() {
	if (debug) console.log("rBaxis Clicked")
	if (frcRadio.checked) {	myChart.options.scales.y.title.text=frcRadio.value }
	if (resRadio.checked) {	myChart.options.scales.y.title.text=resRadio.value }
	// if (tempRadio.checked) {myChart.options.scales.y.title.text=tempRadio.value}

	if (timeRadio.checked) { myChart.options.scales.x.title.text=timeRadio.value }
	if (displaceRadio.checked) { myChart.options.scales.x.title.text=displaceRadio.value }

	// 1. Update de as-titels - compacte versie, maar geen derde optie
    //const yTitle = frcRadio.checked ? frcRadio.value : resRadio.value;
    //const xTitle = timeRadio.checked ? timeRadio.value : displaceRadio.value;

	// 2. Reset alle datasets naar verborgen
    myChart.data.datasets.forEach(dataset => {
        dataset.hidden = true;
    });
	
	// show the selected
	if (frcRadio.checked && displaceRadio.checked)	myChart.data.datasets[0].hidden = false
	if (frcRadio.checked && timeRadio.checked)	myChart.data.datasets[1].hidden = false
	if (resRadio.checked && displaceRadio.checked)	myChart.data.datasets[2].hidden = false
	if (resRadio.checked && timeRadio.checked)	myChart.data.datasets[3].hidden = false

	// and showtime
	myChart.update()
}

function plotData(p) {
	if (debug) console.log('plotData', p);
	myChart.config.data.datasets[0].data.push({x: p[idxPosition], y:p[idxForce]}) // Displacement vs Force
	myChart.config.data.datasets[1].data.push({x: p[idxTime], y:p[idxForce]}) // Time vs Force
	myChart.config.data.datasets[2].data.push({x: p[idxPosition], y:p[idxResistance]}) // Displacement vs Resistance
	myChart.config.data.datasets[3].data.push({x: p[idxTime], y:p[idxResistance]}) // Time vs Resistance
	myChart.update()	
}

console.log('WebLETTCharts.js loaded')
