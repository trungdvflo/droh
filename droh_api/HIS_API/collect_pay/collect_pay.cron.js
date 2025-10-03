const cron = require('node-cron');
const config = require('../../config/config.json');
const moment = require('moment');
const path = require('path');
global.appRoot = path.resolve(__dirname + '/../../');
const mongoose = require('mongoose');
const InvoiceModel = require('../../schema')['invoice'];
const CollectPayService = require('./collect_pay.service');
//Connect Mongoose
connectMongoose();
cron.schedule('5 * * * *', () => {
  updateSeqNo().then(suc => {});
});
try {
  if (mongoose.connection.readyState != 1) {
    connectMongoose();
  }
  setTimeout(() => {
    MainExcute();
  }, 2000);
} catch (ex) {
  console.log(ex);
}

function connectMongoose() {
  try {
    /// Connect to mongoDB
    var database = config.database;
    if (!database) {
      console.log("Can't load config database");
      return false;
    }

    let dbString = 'mongodb://' + database.host + ':' + database.port + '/' + database.database_name;
    if (database.user && database.password) {
      dbString =
        'mongodb://' +
        database.user +
        ':' +
        database.password +
        '@' +
        database.host +
        ':' +
        database.port +
        '/' +
        database.database_name;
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
    console.log('error: ' + err);
    console.log(`Connect DB is failed !`, err);
  }
}

async function MainExcute() {
  try {
    let list = await listTicketByDate('2019-08-20');
    console.log('List ============');
    console.log(list);
    if (list.length == 0) return;

    for (var i = 0; i < list.length; i++) {
      let item = list[i];
      let req = {
        patient_code: item.patient_code,
        doctor_id: item.doctor_id,
        register_date: item.register_date
      };
      //Call His
      let result = await CollectPayService.API_LAY_STT(req);
      if (!result || result.success == 'false' || !result.success) continue;
      let list_ticket = result.data;

      updateOrderNum(item, list_ticket);
    }
  } catch (ex) {
    console.log(ex);
  }
}

async function listTicketByDate(date) {
  let today = moment(date).format('YYYY-MM-DD');
  let preday = moment(date)
    .subtract(1, 'd')
    .format('YYYY-MM-DD');
  console.log('preday =============', preday);
  return await InvoiceModel.aggregate([
    {
      $match: {
        invoiceType: 'his_thuho_ngoaitru'
      }
    },
    {
      $unwind: { path: '$his_meta.ticket.ticket_items' }
    },

    {
      $project: {
        code: 1,
        patient_code: '$his_meta.patient_info.patient_code',
        doctor_id: '$his_meta.ticket.ticket_items.doctor_id',
        ticket_id: '$his_meta.ticket.ticket_id',
        ticket_item_id: '$his_meta.ticket.ticket_items.ticket_item_id',
        register_date: '$his_meta.ticket.ticket_items.create_date',
        order_num: '$his_meta.ticket.ticket_items.order_num'
      }
    },
    {
      $match: {
        $and: [
          { register_date: { $gte: preday + 'T17:00:00.000Z' } },
          { register_date: { $lt: today + 'T17:00:00.000Z' } }
        ],
        order_num: { $exists: false },
        doctor_id: { $ne: 0 }
      }
    }
    // {
    //     $group : {
    //         _id:{patient_code:"$patient_code", doctor_id: "$doctor_id"},
    //         count: { $sum: 1 },
    //         patient_code:{$last: "$patient_code"},
    //         doctor_id: {$last: "$doctor_id"},
    //         register_date:{$last: "$register_date"}
    //     }
    // },
  ]);
}
async function updateOrderNum(inv, tickets) {
  // tickets  =
  // [
  // 	{
  // 		"service_id": 10124,
  // 		"s_name": "Khám Nha",
  // 		"out_patient_list_id": 43899194,
  // 		"patient_id": 123456,
  // 		"room_id": 0,
  // 		"doctor_id": 1113763,
  // 		"register_date": "2019-06-13",
  // 		"ticket_id": 43899323,
  // 		"ticket_item_id": 43913255,
  // 		"order_num": 1,
  // 		"status": 0,
  // 		"paid": 1,
  // 		"patient_code": "123456",
  // 		"enum_exam_priority": 5,
  // 		"enum_examination_type": 1,
  // 		"tk_name": "PDV 2019-06-13",
  // 		"t_audi_last_modified_time": "2019-06-13T07:54:53.000Z"
  // 	}
  // ];

  // inv = {
  // 		code: 'INV44025118',
  // 		patient_code: '379660',
  // 		doctor_id: 10510585,
  // 		ticket_id: 43913234,
  // 		ticket_item_id: 43913255,
  // 		register_date: '2019-08-20T06:34:09.000Z'
  // 	}

  // update his_meta trả về
  for (var i = 0; i < tickets.length; i++) {
    let ticket = tickets[i];
    if (ticket.ticket_item_id != inv.ticket_item_id) continue;

    console.log('======= EEEE Update =====');
    console.log(inv);
    console.log('======= END EEEE =====');

    InvoiceModel.update(
      { code: inv.code, 'his_meta.ticket.ticket_id.ticket_item_id': inv.ticket_item_id },
      { $set: { 'his_meta.ticket.ticket_items.$.order_num': ticket.order_num } },
      function(err, result) {}
    );
  }
}

async function updateSeqNo() {
  try {
    var invs = await InvoiceModel.Model.find({
      status: 'paid',
      created_time: {
        $gte: new Date(moment().format('MM/DD/YYYY'))
      },
      invoiceType: 'his_thuho_ngoaitru',
      'his_meta.ticket.ticket_items.seq_no': null
    });

    invs.forEach(item => {
      CollectPayService.GetSTT(item._id);
    });
  } catch (ex) {
    console.error(ex);
  }
}
