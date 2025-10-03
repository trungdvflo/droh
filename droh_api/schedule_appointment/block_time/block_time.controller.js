var moment = require("moment");
var ScheduleConst = require("../schedule.const");
var Helper = require("../../helper/helper");
var ErrUtil = require("../../error_code");
var ExamModel = require("../exam_area/exam_area.model");
var TimeService = require("./block_time.service");
var AppConst = require("../../contants");
var SourceService = require("../source/source.service");
var HisExamModel = require("../his_exam/his_exam.model");
var MSSQLHelper = require("../../helper/mssql_connect");
var RoomModel = require("../room/room.model");
const ArrStart = ["7:00", "13:00"];
module.exports = {
  LIST_TIME: async (req, res, next) => {
    var query = req.query;
    var listTimes = ScheduleConst.time;
    var source = query.source;
    var timeCheckCurDate = false;

    var times = [];
    if (!source) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR("InvalidFormat"));

    for (var i = 0; i < listTimes.length; i++) {
      if (listTimes[i].source.indexOf(source) > -1) times.push(listTimes[i].key);
    }

    //console.log("times ",times);
    if (query.source && query.appoint_date) {
      var sources = await SourceService.List();
      var sourceObj = sources.filter(item => item.key == query.source);
      var apptDate = "";
      var curDate = moment().format("DD/MM/YYYY");
      if (query.appoint_date.length > 10) {
        apptDate = moment(query.appoint_date).format("DD/MM/YYYY");
      } else {
        apptDate = query.appoint_date;
      }

      console.log("apptDate ", apptDate);
      console.log("curDate ", curDate);
      if (curDate == apptDate) {
        const bookAfter = sourceObj && sourceObj[0] && sourceObj[0].current_after ? sourceObj[0].current_after : 60; // 60p
        timeCheckCurDate = moment()
          .add(bookAfter, "m")
          .format("HH:mm");
        var minCompare = ConvertStrTimeToInt(timeCheckCurDate);
        console.log("timeCheckCurDate ", timeCheckCurDate);
        for (var i = times.length - 1; i >= 0; i--) {
          var min = ConvertStrTimeToInt(times[i]);
          if (min && min < minCompare) times.splice(i, 1);
        }
      }
    }

    if (source == "ung_buou" && query.exam_area) {
      var resp = await GetTimeAvaiUB(query.exam_area, query.appoint_date);
      var listTimeAvai = resp.GioYeuCauConSo || [];
      for (var i = times.length - 1; i >= 0; i--) {
        if (listTimeAvai.indexOf(times[i]) == -1) {
          times.splice(i, 1);
        }
      }
    } else if (source == "hong_duc" && query.exam_area) {
      var resp = await GetTimeAvaiHD(query.exam_area, query.appoint_date, query.doctor);
      var listTimeAvai = (resp && resp.data) || [];
      for (var i = times.length - 1; i >= 0; i--) {
        if (times[i].length < 5) times[i] = "0" + times[i];
        if (listTimeAvai.indexOf(times[i]) == -1) {
          times.splice(i, 1);
        }
      }
    } else if (source == "nhi_dong" && query.exam_area) {
      var roomId = query.room || "5ce5012243edc296166c7061";
      var resp = await GetTimeAvaiND(query.exam_area, query.appoint_date, times, roomId);
      times = resp || [];
      // for (var i = times.length - 1; i >= 0; i--) {
      //     if (times[i].length < 5)
      //         times[i] = "0" + times[i];
      //     if (listTimeAvai.indexOf(times[i]) == -1) {
      //         times.splice(i, 1);
      //     }
      // }
    }

    return Helper.successHandler(res, true, 200, times);
  }
};

async function GetTimeAvaiUB(examAreaId, appointDate) {
  try {
    var examArea = await ExamModel.findOne({ _id: examAreaId });

    var data = {
      DichVu: examArea.ung_buou,
      NgayYeuCau: moment(appointDate).format("DD/MM/YYYY hh:mm"),
      LoaiGia: "27"
    };

    var headers = {
      username: ScheduleConst.UB_USER,
      password: ScheduleConst.UB_PAS
    };

    var resp = await Helper.RequestPromise({
      url: ScheduleConst.CHeck_UB,
      method: "POST",
      headers: headers,
      body: data,
      json: true
    });

    console.log("resp ==", resp);
    return resp;
  } catch (ex) {
    console.error(ex);
    return false;
  }
}

async function GetTimeAvaiHD(examAreaId, appointDate, doctorId) {
  try {
    var sources = await SourceService.List();
    var source = sources.filter(item => item.key == "hong_duc");
    body = {
      doctor_name: "", // [option] full name
      doctor_id: "", // [option]
      service_code: "",
      date: "2019/01/30" // YYYY/MM/DD
    };

    var examArea = await ExamModel.findOne({ _id: examAreaId });

    if (doctorId) data.doctor_id = doctorId;

    var route = AppConst.HIS_CHECK_TIME_AVAI;
    var server = AppConst.HIS_DEV;
    if (AppConst.ENV != "dev") server = AppConst.HIS_LIVE;

    var headers = {
      Authorization: "Basic " + AppConst.HIS_AUTH,
      appKey: AppConst.HIS_TOKEN,
      "content-Type": "application/json"
    };

    var hisExam = null;

    if (examArea) {
      var hisExam = await HisExamModel.findOne({ code: examArea.hong_duc });
    }

    var data = {
      service_code: hisExam.code || "",
      date: moment(appointDate).format("YYYY/MM/DD")
    };

    console.log("call log here");

    var resp = await Helper.RequestPromise({
      url: server + route,
      headers: headers,
      method: "POST",
      body: data,
      json: true
    });

    if (source.length > 0 && !source[0].pay_hospital_fee) {
      // var resp = {
      //     success: true,
      //     data: [
      //         "08:00", "08:30", "09:00"
      //     ],
      //     error: {
      //         code: 200,
      //         message: "Success"
      //     }
      // }

      resp.data = TimeService.LIST_DEFAULT({ source: "hong_duc" });

      return resp;
    }

    // for test
    // var resp = {
    //   success: true,
    //   data: [
    //     "08:00", "08:30", "09:00"
    //   ],
    //   error: {
    //     code: 200,
    //     message: "Success"
    //   }
    // }

    return resp;
  } catch (ex) {
    console.error(ex);
    return false;
  }
}

async function GetTimeAvaiND(examAreaId, appointDate, listTime, roomID) {
  try {
    var room = await RoomModel.findOne({ _id: roomID });
    var data = {};
    data.Phong = room["nhi_dong"].num;
    var lisSTT = await MSSQLHelper.FindSTT(data.Phong, null, moment(appointDate).format("YYYY-MM-DD"), null);
    console.log("STT", lisSTT);
    let dsSTT = [];
    let bookedDsSTT = [];
    if (lisSTT && lisSTT.recordset && lisSTT.recordset.length > 0) {
      lisSTT.recordset.forEach(item => {
        dsSTT.push({
          STT: item.STT,
          Ca: item.Ca
        });
      });
    }

    var bookedSTT = await MSSQLHelper.FindSTT(data.Phong, null, moment(appointDate).format("YYYY-MM-DD"), "registed");
    if (bookedSTT && bookedSTT.recordset && bookedSTT.recordset.length > 0) {
      bookedSTT.recordset.forEach(item => {
        bookedDsSTT.push({
          STT: item.STT,
          Ca: item.Ca
        });
      });
    }

    var list = [];
    for (var i = 0; i < ArrStart.length; i++) {
      var timeInfo = GetBlockAndSeq(null, ArrStart[i]);
      var listByShift = [];
      var listBookedByShift = [];
      dsSTT.filter(item => {
        if (item.Ca.toString() == timeInfo.block.toString()) {
          listByShift.push(item.STT);
          return true;
        }
        return false;
      });

      bookedDsSTT.filter(item => {
        if (item.Ca.toString() == timeInfo.block.toString()) {
          listBookedByShift.push(item.STT);
          return true;
        }
        return false;
      });

      let result = CheckTime(ArrStart[i], listByShift, listBookedByShift);
      list = list.concat(result);
    }

    //console.log('list Alloow',list)
    // Check by shift
    listTime = listTime.filter(time => {
      let exist = list.filter(item => {
        var min = Helper.ConvertStrTimeToInt(time);
        var start = Helper.ConvertStrTimeToInt(item.start);
        var end = Helper.ConvertStrTimeToInt(item.end);
        if (min >= start && min <= end) return true;

        return false;
      });

      if (exist.length > 0) return true;
      return false;
    });

    return listTime;
  } catch (ex) {
    console.error(ex);
    return false;
  }
}

function ConvertStrTimeToInt(time) {
  try {
    // Format HH:mm
    // Default return min
    var time = time || "";
    var min = 0;
    if (time != "") {
      let arrTime = time.split(":");
      if (arrTime.length > 1) min = parseInt(arrTime[0]) * 60 + parseInt(arrTime[1]);
    }

    return min;
  } catch (ex) {
    console.error(ex);
    return false;
  }
}

function CheckTime(startTimeShift, dsSTT, bookedSTT) {
  var timeInfo = GetBlockAndSeq(null, startTimeShift);
  var blocks = ScheduleConst.blocks;
  var block = null;
  for (var i = 0; i < blocks.length; i++) {
    if (timeInfo.block == blocks[i].id) {
      block = blocks[i];
    }
  }

  if (!block) return false;
  var maxSTT = 50;
  var maxHours = 4; // hours
  var minPerSTT = (4 * 60) / maxSTT;
  var offset = block.offset;
  var arrTime = offset.split("-");
  var startTime = Helper.ConvertStrTimeToInt(arrTime[0]); // min
  console.log(" dsSTT", dsSTT);
  var arrAllowTime = [];
  for (var i = 0; i < dsSTT.length; i++) {
    // parse to Houres
    var strTime = ParseMinToHours(startTime + dsSTT[i] * minPerSTT);
    var start = ParseMinToHours(startTime);
    if (i > 0) start = ParseMinToHours(startTime + dsSTT[i - 1] * minPerSTT);
    arrAllowTime.push({
      start: start,
      STT: dsSTT[i],
      end: strTime
    });
  }

  arrAllowTime = arrAllowTime.filter(item => {
    //console.log(bookedSTT.indexOf(item.STT))
    if (bookedSTT.indexOf(item.STT) == -1) {
      return true;
    }

    return false;
  });

  console.log(" arrAllowTime", arrAllowTime);
  return arrAllowTime;
}

// Get block and STT
function GetBlockAndSeq(time, strTime) {
  try {
    var blocks = ScheduleConst.blocks;
    var time = strTime || moment(time).format("HH:mm");
    var minTime = Helper.ConvertStrTimeToInt(time);
    var result = {
      block: 1,
      STT: 0
    };

    for (var i = 0; i < blocks.length; i++) {
      var block = blocks[i];
      var arrTime = block.offset.split("-");
      var minBegin = Helper.ConvertStrTimeToInt(arrTime[0].trim());
      var minTo = Helper.ConvertStrTimeToInt(arrTime[arrTime.length - 1].trim());
      console.log("minBegin,minTo,minTime", minBegin, minTo, minTime);
      if (minBegin <= minTime && minTime <= minTo) {
        result.block = block.id;
        result.STT = block.times.indexOf(time) + 1;
        console.log(result);
        return result;
      }
    }

    return false;
  } catch (ex) {
    console.error(ex);
  }
}

function ParseMinToHours(time) {
  var hour = Math.floor(time / 60);
  var min = Math.floor(time % 60);
  console.log("min", min);
  return (hour < 10 ? "0" + hour : hour) + ":" + (min < 10 ? "0" + min : min);
}
