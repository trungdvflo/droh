const MSSQL = require('../../helper/mssql_connect');
const cron = require('node-cron');
const config = require("../../config/config.json");
const moment = require("moment");
const path = require("path");
global.appRoot = path.resolve(__dirname + "/../../");
const ApptRoomModel = require("../room/room.model");
const ErrUtil = require('../../error_code');
const Helper = require('../../helper/helper');
const mongoose = require('mongoose');
const ShiftService = require('./shift.service')

module.exports = {
	List : async function(req,res,next){
		try{
			var query = req.query || {};
			var result = {
				list : [],
				count : 0
			}
			if (query.source){
				var exist = ShiftService.ConstShiftTest.filter(item=>{
					return item.view_for.indexOf(query.source) > -1 ? true : false;
				})

				result = {
					list : exist,
					count : exist.length
				}
			}
			
			Helper.successHandler(res,true,200,result);
		}catch(ex){
			console.error(ex);
			Helper.successHandler(res,false,500,{},ErrUtil.GetERR('ProblemData','vi'));
		}
	}
}
