const cron          = require('node-cron');
const config        = require("../../../config/config.json");
const moment        = require("moment");
const path          = require("path");
const mongoose      = require('mongoose');
global.appRoot      = path.resolve(__dirname + "/../../../");
const BatchModel    = require("../batch/batch.model");
const PlanModel     = require("../plan/plan.model");
const HomebaseModel = require("../homebase/homebase.model");
const TeamModel     = require("../team/team.model");
const OrderModel    = require("../../../models/order");
const BatchService  = require("../batch/batch.service");

//Connect Mongoose
connectMongoose();

//Cronjob
// cron.schedule('2 11 * * *', () => {
// 	// if(!global.isMaster) return false;
// 	try {
// 		if(mongoose.connection.readyState != 1){
// 			connectMongoose();
// 		}
// 		setTimeout(() => {MainExcute()}, 10000);
// 	} catch (ex) {
// 		console.log(ex);
// 	}
	
// });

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
MainExcute()

async function MainExcute(){
	try{
		let today = moment(new Date()).format("YYYY-MM-DD");
		console.log(today);
		let batch = await BatchModel.Model.findOne({batch_date: today, status: "NEW"});
		if(!batch){
			console.log('Không tìm thấy batch');
			return false;
		}

		//----- Create Batch ---------//
		let ListOrderSql = await BatchService.ListOrderSqlByStatus(batch.tasks);
        let orders = await OrderModel.Model.aggregate(ListOrderSql);

        let plan_tasks = [];
        let homebase = batch.homebase ? batch.homebase : await HomebaseModel.GetCurrent();
        let team = batch.team ? batch.team : await TeamModel.GetCurrent();
        let data = {};
            data['homebaseId'] = homebase._id;
            data['teamId']     = team._id;
            data['tasksDate']  = batch.batch_date;
            data['inputTasks'] = [];


        for (let i = 0; i < orders.length; i++) {
            let order = orders[i];
                plan_tasks.push(order._id);
            let {time_appointment, date_appointment} = order.takeblood_info;
                time_appointment  = time_appointment ? time_appointment : "10:00";
                date_appointment  = moment(date_appointment).format("YYYY-MM-DD");
            let start_slot = moment(date_appointment + "T" + time_appointment + ":00.000+0700");
            let end_slot   = moment(start_slot).add("1", "hours");

            let task = {
                "taskId": order.code,
                "taskType": "PICKUP",
                "lineItems":[{
                    id: order.service._id,
                    name: order.service.title,
                    quantity:1
                }],
                "contactPoint": {
                    name: order.first_name + " " + order.last_name,
                    number: order.phone
                },
                "locationAddress":{
                    formattedAddress: order.takeblood_info.address,
                    pincode:700000,
                    city: "Hồ Chí Minh"
                },
                "latLng":{
                    lat: order.takeblood_info.lat,
                    lng: order.takeblood_info.lng
                },
                "slot": {
                    start: start_slot,
                    end: end_slot 

                },
                "transactionDuration": 1200,
                "volume": {
                    value:1,
                    unit: "ITEM_COUNT"
                },
                "amountTransaction": {
                    amount: {
                        amount: order.service.price
                    },
                    exchangeType: order.payment_type == 1 ? "COLLECT" : "NONE"
                }
            }

            data['inputTasks'].push(task);
        }

        console.log("sdgadg =====");
        console.log(JSON.stringify(data));
        
  //       let sent = await BatchService.Create(batch._id, data);
  //       if(!sent){
  //           throw new CustomError('ProblemData', 'vi', 'Quá trình đăng ký Batch với locus không thành công');
  //       }

  //       await BatchModel.Model.updateOne({_id: batch._id}, {status: 'SENT'});
		// //----------------------------//

		// //------ Create Plan ------
  //       let plan = await BatchService.CreatPlan(batch, plan_tasks, shipper_ids, vehicle);
  //       if(!plan){
  //           throw new CustomError('ProblemData', 'vi', 'Quá trình đăng ký Plan với locus không thành công');
  //       }
  //       //-------------------------
        
  //       await OrderModel.Model.updateMany(
  //           {_id: {$in: plan_tasks}, status: 2}, 
  //           {
  //               $set: {
  //                   'order_status': 'reg_locus', 
  //                   'status': 2,
  //                   'takeblood_info.plan': plan._id,
  //                   'takeblood_info.locus_status': "RECEIVED"
  //               }
  //           }
  //       );

  //       await OrderModel.Model.updateMany({_id: {$in: batch.tasks}, status: 1}, {$set: {'order_status': 'expired', 'status': 1}});
	}catch(ex){
		console.log(ex);
	}
}


