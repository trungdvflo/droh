const mysql = require("mysql");
const configData = require("./config.json");
const moment = require("moment");
const ExchangeModel = require("../exchange/exchangeVoucher");
const mongoose = require("mongoose");
const Helper = require("../../helper/helper");

//data voucher apply
const voucherId = mongoose.Types.ObjectId("5b9f5a3a8689ba13de2674f2");
const expire = "2019-03-18 17:00:00.000Z";

// host: 192.168.1.228
// user: droh
// pass: droh2020   production
// database: drfitness

const connectData = mysql.createPool({
  host: configData.ip,
  port: configData.port,
  user: configData.user,
  password: configData.password,
  database: configData.database
});

async function applyVoucherFitness(phone, userId, res, result) {
  Helper.ResponseFormat(res, true, result);
  try {
    var startDay = moment(new Date("2018-10-05"))
      .hour(0)
      .minute(0)
      .second(0)
      .format("YYYY-MM-DD HH:mm:ss");
    var query = `SELECT telephone,created_date FROM df_user WHERE telephone=${phone} AND created_date > '${startDay}';`;
    const data = await QueryPromise(connectData, query);

    // Apply after return result 
    console.log("data fitnesst", data.length, data);
    if (data && data[0] && data[0].telephone) {
      var newEVoucher = {
        voucher: voucherId,
        status: "new",
        expire: expire,
        buyer: userId
      };
      ExchangeModel.Exchange(newEVoucher, function (error, eVoucher) {
        console.log("=>>>> apply voucher success", error, eVoucher);
        //return Helper.ResponseFormat(res, true, result);
      });
    } else {
      // return Helper.ResponseFormat(res, true, result);
    }
  } catch (ex) {
    console.error(ex);
  }

}

// SELECT `df_contract`.`contract_code` as ma_hop_dong, `df_user`.`fullname` as ho_ten, `df_user`.`telephone` as so_dien_thoai,
// `df_membership`.membership_name as loai_the, `df_contract`.`contract_date` as ngay_hop_dong,
// `df_contract_mbs`.`mbs_start_date` as ngay_bat_dau, `df_contract_mbs`.`mbs_end_date` as ngay_ket_thuc, `df_contract_mbs`.mbs_total_money as tong_tien, TIMESTAMPDIFF(MONTH, `df_contract_mbs`.`mbs_start_date`, `df_contract_mbs`.`mbs_end_date`) as monthdiff
// FROM `df_contract_mbs`
// INNER JOIN `df_contract` ON `df_contract_mbs`.`contract_id` = `df_contract`.`id`
// INNER JOIN `df_membership` ON `df_contract`.`mbs_id` = `df_membership`.`id`
// INNER JOIN `df_user` ON `df_contract`.`uid` = `df_user`.`id`
// INNER JOIN `df_member` ON `df_member`.`uid` = `df_user`.`id`
// WHERE `df_contract_mbs`.`deleted` =0
// 	AND df_contract.type = 1
// 	AND df_contract.contract_status!=3
// 	AND `df_contract_mbs`.`mbs_start_date` >= "2017-01-01"
// 	ORDER BY `df_contract_mbs`.`mbs_start_date` ASC

module.exports = applyVoucherFitness;

//private func

function QueryPromise(pool, sql) {
  return new Promise((resolve, reject) => {
    try {
      pool.query(sql, function (err, result) {
        if (err) {
          return reject(err);
        }
        resolve(result);
      });
    } catch (ex) {
      reject(ex);
    }
  });
}
