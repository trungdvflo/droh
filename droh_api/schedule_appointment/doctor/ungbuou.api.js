const request = require('request');
const ScheduleConst = require('../schedule.const')
module.exports = {
	GetAllDoctor: async() => {
		try{
			let url = ScheduleConst.List_Doctor_Noi4;
			let data = {"MaBacSi":"", "NgayKham":"", "LoaiDichVu": "", "BuoiKham" : "" };
			let result = await requestPromise(url, data, "POST");
			return result.list;
		}catch(ex){
			console.log(ex);
			return [];
		}
	},
	GetDoctorsByFilter: async(MaBacSi, NgayKham, LoaiDichVu, BuoiKham) => {
		try{
			let url = ScheduleConst.List_Doctor_Noi4;
			let data = {
				"MaBacSi": MaBacSi ? MaBacSi : "", 
				"NgayKham": NgayKham ? NgayKham : "", 
				"LoaiDichVu": LoaiDichVu ? LoaiDichVu : "", 
				"BuoiKham" : BuoiKham ? BuoiKham : ""
			};
			let result = await requestPromise(url, data, "POST");
			return result.list;
		}catch(ex){
			console.log(ex);
			return [];
		}
	}
}

function requestPromise(url, data, method = 'GET'){
	// Set the headers
	let headers = {
	    'Content-Type':'application/json',
	}

	console.log(data);
	// Configure the request
	var options = {
	    url: url,
	    method: method,
	    headers: headers,
	    //form: data,
	    body: data,
	    json: true
	}
	console.log(options);
	
	// Start the request
	return new Promise(function(resolve, reject) {
		request(options, function (error, response, body) {
			if (error) {
	          return reject(error);
	        }
	        return resolve(body);
		});
	});
}