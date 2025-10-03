const shell    = require("shelljs");
var cron       = require("node-cron");
var mysql      = require("mysql");
var moment     = require("moment");
var mongoose   = require('mongoose');
var path       = require("path");
global.appRoot = path.resolve(__dirname);

console.log("Sync original names running before sync drug 2 min!");
cron.schedule("1 * * * *", async function() {
  console.log(
    "Sync drug original name running at ",
    moment().format("MMMM Do YYYY, h:mm:ss a")
  );
  await SyncDrugOriginalName();
});

console.log("Sync service and drug running at 30 or 1  every minitues!");
cron.schedule("50 * * * *", async function() {
  console.log(
    "Sync drug,service running at ",
    moment().format("MMMM Do YYYY, h:mm:ss a")
  );
  await SyncServiceV2();
  await SyncDrug();
  await SyncExamService();
});

// Backup Mongo
console.log("Sync mongoDB running every 22 hours everyday!");
cron.schedule("* 22 * * *", async function() {
  console.log(
    "Sync mongoDB running at",
    moment().format("MMMM Do YYYY, h:mm:ss a")
  );
  BackupMongoDB();
});

//const config = require('./config');
// const config = {
//     HIS_HOSTDB : 'localhost',
//     HIS_USER : "sysadmin",
//     HIS_PASSWORD : "123456",
//     HIS_DB : "bvhd",
//     OH_HOSTDB : "localhost",
//     OH_USER : "sysadmin",
//     OH_PASSWORD : "123456",
//     OH_DB : "bvhd",
//     PHA_HOST: 'localhost',
//     PHA_DB: 'pharmacy',
//     PHA_USER : "sysadmin",
//     PHA_PASSWORD: '123456',
//     RATE_OH_SERVICE_PRICE : 0.2,
//     RATE_OH_DRUG_PRICE : 0.2
// }

const config = {
  HIS_HOSTDB: "192.168.1.234",
  HIS_USER: "mobile",
  HIS_PASSWORD: "0nehe@lth",
  HIS_DB: "bvhd",
  OH_HOSTDB: "192.168.1.190",
  OH_USER: "mobile",
  OH_PASSWORD: "12345678",
  OH_DB: "bvhd_sync",
  PHA_HOST: "192.168.1.231",
  PHA_USER: "droh",
  PHA_DB: "pharmacy",
  PHA_PASSWORD: "droh@onehealth",
  RATE_OH_SERVICE_PRICE: 0.2,
  RATE_OH_DRUG_PRICE: 0.2,
  MONGO_STR : "mongodb://mobile:123456@192.168.3.238/OneHealthDB"
};

// HIS Connect
var poolConnect1 = mysql.createPool({
  host: config.HIS_HOSTDB,
  user: config.HIS_USER,
  password: config.HIS_PASSWORD,
  database: config.HIS_DB
});
// Mobile SYNC
var poolConnect2 = mysql.createPool({
  host: config.OH_HOSTDB,
  user: config.OH_USER,
  password: config.OH_PASSWORD,
  database: config.OH_DB
});
// PHA Connect
var poolConnectPHA = mysql.createPool({
  host: config.PHA_HOST,
  user: config.PHA_USER,
  password: config.PHA_PASSWORD,
  database: config.PHA_DB
});
// Mobile Mongo
mongoose.connect(config.MONGO_STR);
var db = mongoose.connection;
db.on("error", console.error.bind(console, "connection error:"));
db.once("open", function() {
  console.log("connect to database mongo success!!!");
})
function BackupMongoDB() {
  try {
    var path = "/var/script/232.sh";
    shell.exec(path);
  } catch (ex) {
    console.log(ex);
  }
}

//================ HIS_API >> CRONJOB ==================
/**
  * Create User From His
  * Create Paraclinical
  **/
  console.log("==== HIS_API >> CRONJOB (STATUS: OFF - PLEASE UN COMMENT)====");
  require("./HIS_API/sync_his/sync_his.cron");
//======================================================

async function SyncServiceV2() {
  var newestRecord = await QueryPromise(
    poolConnect2,
    "select  MAX(update_at) as 'last_update' from service;"
  );
  var lastUpdate = moment(newestRecord[0].last_update).format(
    "YYYY-MM-DD HH:mm:ss"
  );
  console.log(lastUpdate);
  var sqlHis = `SELECT service_id, code, en_name , vi_name , normal_price, insurance_price , update_at FROM service WHERE update_at > '${lastUpdate}'`;
  console.log("sqlHis ", sqlHis);
  var sqlOH = "SELECT service_id FROM service";
  var ohServices = await QueryPromise(poolConnect2, sqlOH);
  var records = await QueryPromise(poolConnect1, sqlHis);
  console.log(records.length);
  if (records.length > 0) {
    records.forEach(async item => {
      if (item.bhyt_cong_bo == "0000-00-00") item.bhyt_cong_bo = "1900-01-01";
      var hisCost = item.normal_price || 0;
      var oh_price =
        hisCost + Math.round(hisCost * config.RATE_OH_SERVICE_PRICE);
      var service_id = item.service_id;
      if (
        ohServices.findIndex(ele => {
          return ele.service_id == item.service_id;
        }) > -1
      ) {
        // Update
        var updateSQL =
          "UPDATE service SET " +
          FormatKeySet(item) +
          ",oh_price=" +
          oh_price +
          " WHERE service_id = " +
          service_id +
          ";";
        console.log(updateSQL);
        var result = await QueryPromise(poolConnect2, updateSQL);
        //console.log(result ? 'update ok': 'update fail');
        if (!result) console.log(updateSQL);
        console.log(result ? "service update ok" : "service update fail");
      } else {
        // Insert
        var insertSQL =
          "INSERT INTO `service` SET " +
          FormatKeySet(item) +
          ",oh_price=" +
          oh_price;
        insertSQL += ",service_id=" + service_id;
        var result = await QueryPromise(poolConnect2, insertSQL);
        console.log(result ? "service inser ok" : "service insert fail");
      }
    });
  } else {
    console.log("No data service update");
  }
}

async function SyncDrug() {
  var phaTB = "drug_materials";
  var OHdrugTB = "oh_drug_materials";
  var newestRecord = await QueryPromise(
    poolConnect2,
    `select  MAX(modified_time) as 'last_update' from ${OHdrugTB};`
  );
  var lastUpdate = moment(newestRecord[0].last_update).format(
    "YYYY-MM-DD HH:mm:ss"
  );
  console.log(lastUpdate);
  var sqlPHA = `SELECT * FROM ${phaTB} WHERE modified_time > '${lastUpdate}'`;
  console.log("sqlHis ", sqlPHA);
  var sqlOH = `SELECT id FROM ${OHdrugTB}`;
  var ohIds = await QueryPromise(poolConnect2, sqlOH);
  var records = await QueryPromise(poolConnectPHA, sqlPHA);
  console.log(records.length);
  if (records.length > 0) {
    records.forEach(async item => {
      var hisCost = item.dst_price || 0;
      var oh_price = hisCost + Math.round(hisCost * config.RATE_OH_DRUG_PRICE);
      var id = item.id;
      if (
        ohIds.findIndex(ele => {
          return ele.id == item.id;
        }) > -1
      ) {
        // Update
        var updateSQL =
          "UPDATE " +
          OHdrugTB +
          " SET " +
          FormatKeySet(item) +
          ",oh_price=" +
          oh_price +
          " WHERE id = " +
          id +
          ";";
        console.log(updateSQL);
        var result = await QueryPromise(poolConnect2, updateSQL);
        //console.log(result ? 'update ok': 'update fail');
        if (!result) console.log(updateSQL);
        console.log(result ? "drug update ok" : "drug update fail");
        if (result) {
          var resultMaping = await SyncDrugDrugMapping(id);
        }
      } else {
        // Insert
        var insertSQL =
          "INSERT INTO " +
          OHdrugTB +
          " SET " +
          FormatKeySet(item) +
          ",oh_price=" +
          oh_price;
        insertSQL += ",id=" + id;
        var result = await QueryPromise(poolConnect2, insertSQL);
        console.log(result ? "drug inser ok" : "drug insert fail");
        if (result) {
          var resultMaping = await SyncDrugDrugMapping(id);
        }
      }
    });
  } else {
    console.log("No data drug update");
  }
}

async function SyncDrugOriginalName() {
  var phaTB = "original_names";
  var ohTB = "oh_original_names";
  var ohSql = `select id from ${ohTB}`;
  var ohIds = await QueryPromise(poolConnect2, ohSql);
  var phaSQL = `select * from ${phaTB} `;
  var records = await QueryPromise(poolConnectPHA, phaSQL);
  if (records.length > 0) {
    records.forEach(async item => {
      if (
        ohIds.findIndex(ele => {
          return ele.id == item.id;
        }) > -1
      ) {
        // Update
        var id = item.id;
        var updateSQL =
          "UPDATE " +
          ohTB +
          " SET " +
          FormatKeySet(item) +
          " WHERE id = " +
          id +
          ";";
        //console.log(updateSQL);
        var result = await QueryPromise(poolConnect2, updateSQL);
        console.log(result ? "update ok" : "update fail");
        if (!result) console.log(updateSQL);
        console.log(
          result ? "original name  update ok" : "original name update fail"
        );
      } else {
        var id = item.id;
        // Insert
        var insertSQL = "INSERT INTO " + ohTB + " SET " + FormatKeySet(item);
        insertSQL += ",id=" + id;
        //console.log(insertSQL);
        var result = await QueryPromise(poolConnect2, insertSQL);
        console.log(
          result ? "original name inser ok" : "original name insert fail"
        );
      }
    });
  }
}

async function SyncDrugDrugMapping(drugId) {
  var ohTB = "oh_drug_materials_original_names";
  var phaTB = "drug_materials_original_names";
  var ohSQL = `select id from ${ohTB} where drug_material_id = ` + drugId;
  var ohIds = await QueryPromise(poolConnect2, ohSQL);
  var phaSQL = `select * from ${phaTB} where drug_material_id = ` + drugId;
  var records = await QueryPromise(poolConnectPHA, phaSQL);
  if (records.length > 0) {
    records.forEach(async item => {
      var id = item.id;
      if (
        ohIds.findIndex(ele => {
          return ele.id == item.id;
        }) > -1
      ) {
        // Update
        var updateSQL =
          "UPDATE " +
          ohTB +
          " SET " +
          FormatKeySet(item) +
          " WHERE id = " +
          id +
          ";";
        console.log(updateSQL);
        var result = await QueryPromise(poolConnect2, updateSQL);
        //console.log(result ? 'update ok': 'update fail');
        if (!result) console.log(updateSQL);
        console.log(
          result ? "drug mapping update ok" : "drug mapping update fail"
        );
      } else {
        //console.log(item)
        // Insert
        var insertSQL = "INSERT INTO " + ohTB + " SET " + FormatKeySet(item);
        insertSQL += ",id=" + id;
        console.log("code ", item.code);
        if (item.code === "") {
          console.log("helo");
          insertSQL += ",code =''";
        }
        if (item.name === "") {
          insertSQL += ",name =''";
        }
        console.log(insertSQL);
        var result = await QueryPromise(poolConnect2, insertSQL);
        console.log(
          result ? "drug mapping inser ok" : "drug mapping insert fail"
        );
      }
    });
  }
}

function QueryPromise(pool, sql) {
  return new Promise((resolve, reject) => {
    try {
      pool.query(sql, function(err, result) {
        if (err) {
          //console.log(err);
          return reject(err);
        }

        resolve(result);
      });
    } catch (ex) {
      reject(ex);
    }
  });
}

function NonQueryWithParam(pool, sql, obj) {
  return new Promise(function(resolve, reject) {
    try {
      pool.query(sql, obj, function(err, result) {
        if (err) {
          //console.log(err);
          return reject(err);
        }

        resolve(err);
      });
    } catch (ex) {
      reject(ex);
    }
  });
}

function FormatKeySet(item) {
  var sqlItem = Object.assign(item);
  if (item.service_id) delete sqlItem.service_id;
  if (item.id) delete sqlItem.id;
  var sql = "";
  var symbol = "";
  for (var key in sqlItem) {
    if (sqlItem[key] === 0) console.log("sqlItem[key] ", sqlItem[key]);
    if (sqlItem[key] || sqlItem[key] === 0) {
      if (
        sqlItem[key].toString() == "0000-00-00" ||
        sqlItem[key].toString() == "0000-00-00 00:00:00"
      ) {
        sqlItem[key] = "1901-01-01 00:00:0000";
        console.log("item[key] ", item[key]);
      }

      if (sqlItem[key] === 0) console.log("typeof ", typeof sqlItem[key]);
      if (typeof item[key] == "string") {
        var regex = new RegExp("[/]", "g");
        sqlItem[key] = sqlItem[key].replace(regex, "\\/");
        regex = new RegExp("[']", "g");
        sqlItem[key] = sqlItem[key].replace(regex, "\\'");
        sql += symbol + key + "='" + sqlItem[key] + "'";
      } else if (typeof item[key] == "object")
        sql +=
          symbol +
          key +
          "='" +
          moment(new Date(sqlItem[key])).format("YYYY-MM-DD HH-mm-ss") +
          "'";
      else sql += symbol + key + "=" + sqlItem[key];
      symbol = ",";
    }
  }

  return sql;
}

async function SyncExamService(){
  var listFieldSelect = [
    'code',
    'vi_name',
    'normal_price', 
    'insurance_price',
    'update_at'
  ]
  var hisExamModel = require('./schedule_appointment/his_exam/his_exam.model');

  var lastUpdate = hisExamModel.find({}).sort({ modified_time : -1 }).limit(1);
  if(lastUpdate){
    var lastTime = lastUpdate[0].modified_time;
    var formatTimeSQL = moment(lastTime).format('YYYY-MM-DD HH:mm:ss');
    if (formatTimeSQL){
      var strQuery = "select ";
      var symbol = "";
      for (var i=0;i < listFieldSelect.length;i++){
        strQuery += symbol+ listFieldSelect[i];
        symbol = ","
      }
  
      strQuery += ` from service where update_at > '${formatTimeSQ}'`
      var records = await QueryPromise(poolConnect1,strQuery);
  
      records.forEach(item =>{
        hisExamModel.update({ code : item.code },{
          $set : {
            service_price : item.normal_price,
            insurance_price : item.insurance_price,
            modified_time : new Date
          }
        }).then(suc => { console.log(suc) })
      })
    }
 
  }
}
//SyncService();
