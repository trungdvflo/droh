const MSSQL = require('../../helper/mssql_connect');
const cron = require('node-cron');
const config = require("../../config/config.json");
const moment = require("moment");
const path = require("path");
global.appRoot = path.resolve(__dirname + "/../../");
const ApptRoomModel = require("../room/room.model");
const mongoose = require('mongoose');
module.exports = {

}
//Connect Mongoose
connectMongoose();

//Cronjob
cron.schedule('2 11 * * *', () => {
	// if(!global.isMaster) return false;
	try {
		if(mongoose.connection.readyState != 1){
			connectMongoose();
		}
		setTimeout(() => {MainExcute()}, 10000);
	} catch (ex) {
		console.log(ex);
	}
	
});

cron.schedule('0 1 * * *', () => {
	// if(!global.isMaster) return false;
	try {
		setTimeout(() => {ClearOldSTT()}, 10000);
	} catch (ex) {
		console.log(ex);
	}
	
});

function connectMongoose(){
  try {
  	/// Connect to mongoDB
	var database = config.database;
	if (!database) {
		console.log("Can't load config database");
		return false;
	}

	let dbString = "mongodb://" + database.host + ":" + database.port + "/" + database.database_name +"sas";
	if (database.user && database.password) {
		dbString = "mongodb://" + database.user + ":" + database.password + "@" + database.host + ":" + database.port + "/" + database.database_name;
	}
	console.log(dbString);

    mongoose.connect(dbString, { useNewUrlParser: true, useCreateIndex: true }, err => {
		if (err) {
			console.log(`Connect DB is failed !`, err);
			return false;
		}
		console.log(`Connect DB is success !`);
    });

  } catch (err) {
    console.log('error: ' + err)
    console.log(`Connect DB is failed !`, err);
  }
}

async function InsetSTT(rooms, dsKhoa, day) {
	try{
		for (let i = 0; i < rooms.length; i++) {
			let room = rooms[i];
			for (let j = 0; j < dsKhoa.length; j++) {
				let khoa = dsKhoa[j];
				if (khoa.MALOAI == 'KN')
					for (let k = 0; k < room.shift.length; k++) {
						let shift = room.shift[k];
						let item = {
							ngay: day,
							ca: shift,
							phong: room.nhi_dong.num,
							khoa: khoa.MALOAI
						}
						console.log(item);
						await MSSQL.InsertSTT(item.ngay, item.ca, item.phong, item.khoa);
					}
			}

		}
	}catch(ex){
		console.log(ex);
	}
}

async function ClearOldSTT(){
	try{
		let three_month_ago = moment().subtract(3, 'months').format("YYYY-MM-DD");
		console.log("three_month_ago", three_month_ago);
		if(!three_month_ago) return;
		
		let sql = "WITH MyCTE AS ("
				    +" SELECT TOP (300) * "
				    +" FROM tabSTT"
				    +" WHERE NgaySuDung < '" + three_month_ago + "'"
				    +" ORDER BY NgaySuDung ASC)"
				+" DELETE FROM MyCTE;";
		console.log("Cronjob SQLClearOldSTT ====", sql);

  		let result = await MSSQL.Query(sql);
  		console.log("Cronjob SQLClearOldSTT Result ===", result);
	}catch(ex){
		console.log(ex);
	}
}

async function MainExcute(){
	try{
		let rooms = await ApptRoomModel.find({ nhi_dong: { $exists: true }, view_for: 'nhi_dong', active: true });
		let dsKhoa = await MSSQL.FindKhoa();
		if (!dsKhoa || rooms.length == 0) {
			console.log("Can't find dsKhoa or rooms");
		}
		dsKhoa = dsKhoa.recordset;

		//Last day of STT 
		let lastDay = await MSSQL.Query(`SELECT TOP 1 * FROM tabSTT ORDER BY NgaySuDung DESC`);
		lastDay = moment(lastDay.recordset[0].NgaySuDung).format("YYYY-MM-DD");
		console.log("lastDay", lastDay);
		//lastDay = '2019-08-10'
		for (let i = 0; i < 7; i++) {
			// 0 : today 
			let next = moment().add(i, 'd');
			if (next.format("YYYY-MM-DD") < lastDay) continue;
			//sunday & sartuday
			if (next.weekday() == 0 && next.weekday() == 7) continue;
			await InsetSTT(rooms, dsKhoa, next.format("YYYY-MM-DD"));
		}
	}catch(ex){
		console.log(ex);
	}
}


