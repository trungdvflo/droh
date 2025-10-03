const moment = require('moment');
const UserModel = require('../../models/user').Model;
const { DoctorScheduleModel, BlockTimeModel, BookOnlineExamModel } = require('../models');
const { successHandler, exceptionHandler } = require('../../helper/helper');
const ErrUtil = require('../../error_code')
const {getBlockTimeInfo, isObjectId, cvtNumToDateStr} = require('../helpers')
const Helper = require('../../helper/helper');
const NUM_BLOCKS = 4;
const DURATION_OF_BLOCK = 15; // minute
const config = require('../../config/config.json');

const _checkRequireFields = (fields, clientData) => {
  const result = {
    status: false,
    error: null
  };
  // first check arguments is valid
  if (fields instanceof Array === false) {
    result['error'] = 'Required fields must is a array !';
    return result;
  } else if (!clientData || typeof clientData !== 'object' || Object.keys(clientData).length < 1) {
    result['error'] = 'clientData is invalid !';
    return result;
  }

  // next check clientData has all required fields
  const missField = Object.values(fields).find(
    cdKey => fields.includes(cdKey) === false || !clientData[cdKey] || clientData[cdKey] === ''
  );
  if (missField) {
    result['error'] = `${missField} is not found !`;
    return result;
  }
  result['status'] = true;
  return result;
};

const _checkDayOfWeekFields = (schedules) => {
  const result = {
    status: false,
    error: null
  };
  // first check arguments is valid
  if (schedules instanceof Array === false) {
    result['error'] = 'Required fields must is a array !';
    return result;
  }

  // next check clientData has all required fields
  for (let index = 0; index < schedules.length; index++) {
    let schedule = schedules[index];
    let blocks = schedule.blocks;
    for (let i = 0; i < blocks.length; i++) {
      let dayOfWeek1 = blocks[i];
      for (let j = 0; j < blocks.length; j++) {
        const dayOfWeek2 = blocks[j];
        if(dayOfWeek1.end_time > dayOfWeek2.start_time
          && dayOfWeek1.end_time < dayOfWeek2.end_time
        ){
          result['error'] = `day_of_weeks is not valid data !`;
          return result;
        }
        
      }
    }
  }
  result['status'] = true;
  return result;
};

const _isValidDate = rawDate => {
  const toDateFormat = new Date(rawDate);
  return !isNaN(toDateFormat.getTime());
};

const _isDoctor = async userId => {
  return await UserModel.findOne({
    _id: userId,
    type: 2
  }).lean();
};

const _getBlockTime = (hour, minute) => {
  let _hour, _minute;
  if (minute < 60) {
    _hour = hour;
    _minute = minute;
  } else if (minute === 60) {
    _hour = hour + 1;
    _minute = 0;
  } else {
    _hour = hour + 1;
    _minute = minute - 60;
  }
  return {
    hour: _hour,
    minute: _minute
  };
};

const _genBlocks = async (result, dayOfWeek, startTime, endTime) => {
  const blocksPromise = [];
  let startHour = startTime.hour;
  let startMinute = startTime.minute;
  let num_block = ((endTime.hour - startTime.hour) * 60 - startTime.minute + endTime.minute) / DURATION_OF_BLOCK;
  for (let i = 0; i < num_block; i++) {
    if (i > 0) {
      startMinute += DURATION_OF_BLOCK;
      const newStartBlockTime = _getBlockTime(startHour, startMinute);
      startHour = newStartBlockTime.hour;
      startMinute = newStartBlockTime.minute;
    }
    let endMinute = startMinute + DURATION_OF_BLOCK;
    const newEndBlockTime = _getBlockTime(startHour, endMinute);
    endMinute = newEndBlockTime.minute;
    endHour = newEndBlockTime.hour;
    const start_time = `${cvtNumToDateStr(startHour)}:${cvtNumToDateStr(startMinute)}`;
    const end_time = `${cvtNumToDateStr(endHour)}:${cvtNumToDateStr(endMinute)}`;
    const name = `${start_time} - ${end_time}`;
    const blockData = {
      day_of_week: dayOfWeek,
      name,
      start_time,
      end_time,
      cat: 'normal',
      schedule_id: result._id
    };
    const blockItem = BlockTimeModel.create(blockData);
    blocksPromise.push(blockItem);
  }
  const blocks = (await Promise.all(blocksPromise)).map(blockItem => blockItem._id);
  result['schedules'].push({
    day_of_week: dayOfWeek,
    from: startTime,
    to: endTime,
    blocks
  });
  return await result.save();
};

async function _genBlocksBySchedule(result, dayOfWeek, startTime, endTime) {
  try {
    const blocksPromise = [];
    let startHour = startTime.hour;
    let startMinute = startTime.minute;
    let num_block = ((endTime.hour - startTime.hour) * 60 - startTime.minute + endTime.minute) / DURATION_OF_BLOCK;
    for (let i = 0; i < num_block; i++) {
      if (i > 0) {
        startMinute += DURATION_OF_BLOCK;
        const newStartBlockTime = _getBlockTime(startHour, startMinute);
        startHour = newStartBlockTime.hour;
        startMinute = newStartBlockTime.minute;
      }
      let endMinute = startMinute + DURATION_OF_BLOCK;
      const newEndBlockTime = _getBlockTime(startHour, endMinute);
      endMinute = newEndBlockTime.minute;
      endHour = newEndBlockTime.hour;
      const start_time = `${cvtNumToDateStr(startHour)}:${cvtNumToDateStr(startMinute)}`;
      const end_time = `${cvtNumToDateStr(endHour)}:${cvtNumToDateStr(endMinute)}`;
      const name = `${start_time} - ${end_time}`;
      const blockData = {
        day_of_week: dayOfWeek,
        name,
        start_time,
        end_time,
        cat: 'normal',
        schedule_id: result._id
      };
      const blockItem = BlockTimeModel.create(blockData);
      blocksPromise.push(blockItem);
    }
    const blocks = (await Promise.all(blocksPromise)).map(blockItem => blockItem._id);
    result['schedules'].push({
      day_of_week: dayOfWeek,
      from: startTime,
      to: endTime,
      blocks
    });
    await result.save();
    return result;
  } catch (ex) {
    console.log(ex);
    return result;
  }
};

async function _genBlocksByCustom(result, itemDay, startTime, endTime) {
  try {
    //Waiting for next time
    return result;
  } catch (ex) {
    console.log(ex);
    return result;
  }
};

const _checkTimeDuration = (start, end) => {
  const startDate = new Date();
  const endDate = new Date();
  startDate.setHours(start.hour, start.minute, 0, 0);
  endDate.setHours(end.hour, end.minute, 0, 0);
  return (endDate.getTime() - startDate.getTime()) / (1000 * NUM_BLOCKS * DURATION_OF_BLOCK) === 60;
};

const _updateDoctorScheduleStatus = async (clientData) => {
  try{
    let {doctor, day_of_weeks, custom_dates, price, active} = clientData;
    if(!doctor) return false;
    if(active && day_of_weeks) return false;

    let scheduleInfo = await DoctorScheduleModel.findOne({doctor});
    if(!scheduleInfo){ 
      throw new Error("Không tồn tại lịch của bác sĩ này");
    }

    scheduleInfo.active = active;
    scheduleInfo.save();
    return {
      "_id": scheduleInfo._id,
      "modified_time": scheduleInfo.modified_time,
      "created_time": scheduleInfo.created_time,
      "doctor": scheduleInfo.doctor,
      "custom_date": [],
      "price": scheduleInfo.price,
      "active": scheduleInfo.active
    };
  }catch(ex){
    throw new Error(ex);
  }
}

const getTimeByDoctor = (req, res, next) => {
  const doctorId = req.params.doctorId;
  const mockupData = [
    {
      day_of_week: 1,
      date: '01/04',
      block: [
        {
          _id: '1',
          time: '7:00'
        },
        {
          id: '2',
          time: '8:00'
        }
      ]
    },
    {
      day_of_week: 2,
      date: '02/04',
      block: [
        {
          _id: '4',
          time: '7:00'
        },
        {
          _id: '5',
          time: '8:00'
        }
      ]
    }
  ];
  return successHandler(res, true, 200, mockupData);
};

const setScheForDoctor = async (req, res, next) => {
  try {
    const clientData = req.body.one_health_msg;
    const checkFields = _checkRequireFields(['doctor', 'day_of_week', 'start_time', 'end_time'], clientData);
    if (checkFields['status'] === false) {
      throw new Error(checkFields['error']);
    }
    if (!clientData['doctor'] || isObjectId(clientData['doctor']) === false) {
      throw new Error('Doctor Id is invalid !');
    }
    if (
      !clientData['day_of_week'] ||
      isNaN(parseInt(clientData['day_of_week'])) ||
      0 > parseInt(clientData['day_of_week']) > 6
    ) {
      throw new Error('Day of week must is a number !');
    }
    const startTime = getBlockTimeInfo(clientData['start_time']);
    const endTime = getBlockTimeInfo(clientData['end_time']);
    const isNormalDate = startTime && endTime ? true : false;
    let result;
    if (clientData['custom_date'] && _isValidDate(clientData['custom_date'])) {
      // handle for custom date
    } else if (isNormalDate) {
      const doctor = clientData['doctor'];
      if ((await _isDoctor(doctor)) === false) {
        throw new Error('Doctor is not found !');
      }
      if (_checkTimeDuration(startTime, endTime) === false) {
        throw new Error('Total minutes must equal 60 !');
      }
      const dayOfWeek = clientData['day_of_week'];
      const scheduleInfo = await DoctorScheduleModel.findOne({
        doctor
      });
      if (scheduleInfo) {
        const isBookedBefore = scheduleInfo._doc.schedules.some(scheItem => {
          const fromDate = scheItem.from.hour * 60 + scheItem.from.minute;
          const toDate = scheItem.to.hour * 60 + scheItem.to.minute;
          const startTimeToMinute = startTime.hour * 60 + startTime.minute;
          const endTimeToMinute = endTime.hour * 60 + endTime.minute;
          const validTime = startTimeToMinute > toDate || endTimeToMinute < fromDate;
          return scheItem.day_of_week === dayOfWeek && validTime === false;
        });
        if (isBookedBefore) {
          throw new Error("Schedule's time is booked before !");
        }
        await _genBlocks(scheduleInfo, dayOfWeek, startTime, endTime);
        result = scheduleInfo;
      } else {
        result = await DoctorScheduleModel.create({
          doctor
        });
        await _genBlocks(result, dayOfWeek, startTime, endTime);
      }
    }
    return successHandler(res, true, 200, result);
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

const getScheByDoctor = async (req, res, next) => {
  try {
    const doctorId = req.params.doctorId;
    let schedules = await DoctorScheduleModel.findOne({
      doctor: doctorId
    })
    if(!schedules){
      schedules = {
        schedules: [],
        custom_date: [],
        doctor: doctorId
      }
    }
    schedules = JSON.parse(JSON.stringify(schedules)) 
    let resp = { ...schedules }
    delete resp.schedules;
    if (schedules.schedules) {
      resp.day_of_weeks = [];
      let sche = schedules.schedules
      for (let i = 0; i < 7; i++) {
        let blocks = sche.filter(j => j.day_of_week === i)
        let dayOfWeek = {
          day_of_week : i,
          blocks : []  
        }
        if (blocks.length > 0)
          blocks.forEach(e => {
            dayOfWeek.blocks.push({
              start_time: `${e.from.hour < 10 ? '0' + e.from.hour : e.from.hour }:${e.from.minute < 10 ? '0' + e.from.minute : e.from.minute}`,
              end_time: `${e.to.hour < 10 ? '0' + e.to.hour : e.to.hour }:${e.to.minute < 10 ? '0' + e.to.minute : e.to.minute}`
            })
          })

          resp.day_of_weeks.push(dayOfWeek)
      }


    }
    // .populate({
    //   path: 'schedules.blocks',
    //   select: 'name start_time end_time cat active code custom_date'
    // })
    // .lean();
    return successHandler(res, true, 200, resp);
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

const getScheList = async (req, res, next) => {
  try {
    const queryCond = {
      active: true
    }
    const list = await DoctorScheduleModel.find(queryCond).populate({
      path: 'doctor',
      select: 'username sex last_name first_name'
    }).lean();
    return successHandler(res, true, 200, list);
  } catch (error) {
    return exceptionHandler(res, error);
  }
}

const getScheFreeByDoctor = async (req, res, next) => {
  try {
    const query = req.query || {}
    const doctorId = req.params.doctorId;
    // query.date format 'DD/MM/YYYY'
    if (!query.date) return successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', 'Phải truyền ngày bắt đầu!'));
    const now = moment(query.date, 'DD/MM/YYYY')
    let listDateReturn = [];
    const listDateUTC = [];
    listDateReturn.push({ day_of_week: now.weekday(), date_formated: now.format('DD/MM/YYYY'), date: new Date(now) });
    listDateUTC.push(new Date(now))
    // Get next 7 day.
    for (let i = 1; i < 28; i++) {
      let day = now.add(1, 'd');
      listDateReturn.push({ day_of_week: day.weekday(), date_formated: day.format('DD/MM/YYYY'), date: new Date(day) })
      listDateUTC.push(new Date(day))
    }

    const schedule = await DoctorScheduleModel.findOne({
      doctor: doctorId
    })

    let blocks = await BlockTimeModel.find({ schedule_id: schedule._id, active: true })
    blocks = JSON.parse(JSON.stringify(blocks))
    let dataReturn = [...blocks]
    // Map date
    // dataReturn = dataReturn.map(i => {
    //   let date = listDateReturn.find(j => j.day_of_week == i.day_of_week)
    //   if (date) {
    //     i.date_formated = date.date_formated;
    //     i.date =date.date
    //   }

    //   delete i.modified_time
    //   delete i.created_time
    //   delete i.__v

    //   return i
    // })

    // listDateReturn =  listDateReturn.map(i => {
    //   let date = dataReturn.find(j => j.day_of_week == i.day_of_week)
    //   if (date) {
    //     i._id = date._id;
    //     i.start_time = date.start_time;
    //     i.end_time = date.end_time;
    //     i.date_formated = i.date_formated;
    //     i.date =i.date
    //   }

    //   delete i.modified_time
    //   delete i.created_time
    //   delete i.__v

    //   return i
    // })
    listDateReturnTmp = [];
    for (let i = 0; i < listDateReturn.length; i++) {
      let itemDate = listDateReturn[i];
      for (let j = 0; j < dataReturn.length; j++) {
        let itemData = dataReturn[j];
        if (itemData.day_of_week && itemDate.day_of_week == itemData.day_of_week) {
          listDateReturnTmp.push({
            day_of_week: itemDate.day_of_week,
            date_formated: itemDate.date_formated,
            date: itemDate.date,
            _id: itemData._id,
            start_time: itemData.start_time,
            end_time: itemData.end_time,

          });
        }
      }
    };
    listDateReturn = listDateReturnTmp;

    // listDateReturn = listDateReturn.filter(i => i._id)
    // Check book online exam to return 
    const bookedExams = await BookOnlineExamModel.find({ status: 'new', doctor_schedule: schedule._id, date: { $gte: listDateUTC[0], $lte: listDateUTC[27] } });
    dataReturn = listDateReturn;
    dataReturn = dataReturn.map(i => {
      let exsit = bookedExams.find(j => {
        return moment(j.start_time).format('HH:mm') == i.start_time
          && j.day_of_week == i.day_of_week
          && moment(j.date).format('DD/MM/YYYY') == i.date_formated
      })

      if (!exsit) return i;
    })

    dataReturn = dataReturn.filter(i => i);
    let resp = [];
    function groupBy(xs, f) {
      return xs.reduce((r, v, i, a, k = f(v)) => ((r[k] || (r[k] = [])).push(v), r), {});
    }
    const grouped = groupBy(dataReturn, (c) => c.date_formated);

    for (const [key, value] of Object.entries(grouped)) {
      if (value.length == 0) continue;
      let data = {
        day_of_week: value[0].day_of_week,
        date_formated: value[0].date_formated,
        date: value[0].date,
        start_time: value[0].start_time,
        end_time: value[0].end_time,
        blocks: []
      };
      for (var i = 0; i < value.length; i++) {
        let item = value[i];
        data.start_time = value[i].start_time < data.start_time ? value[i].start_time : data.start_time;
        data.end_time = value[i].end_time > data.end_time ? value[i].end_time : data.end_time;
        data.blocks.push({
          _id: value[i]._id,
          day_of_week: value[i].day_of_week,
          time: value[i].start_time,
          date_formated: value[i].date_formated,
        });
      }
      resp.push(data);
    }

    // Fillter block.length > 0
    resp = resp.filter(i => i.blocks.length > 0);

    return successHandler(res, true, 200, { list: resp, doctor_schedule_id: schedule._id });
  } catch (error) {
    return exceptionHandler(res, error);
  }
};
const setListScheForDoctor = async (req, res, next) => {
  try {
      const clientData = req.body.one_health_msg;
      // clientData = {
      //   doctor: "5dccd1db5dee276aac884e50",
      //   price: 1200,
      //   day_of_weeks: [
      //     {
      //       day_of_week: 1,
      //       blocks: [
      //         { start_time: "09:00",end_time: "15:00" },
      //         { start_time: "16:00",end_time: "20:00" }
      //       ],
            
      //     },
      //     {
      //       day_of_week: 2,
      //       blocks: [
      //         { start_time: "09:00",end_time: "15:00" },
      //         { start_time: "16:00",end_time: "20:00" }
      //       ],
            
      //     },
      //     {
      //       day_of_week: 3,
      //       blocks: [
      //         { start_time: "09:00",end_time: "15:00" },
      //         { start_time: "16:00",end_time: "20:00" }
      //       ],
      //     }
      //   ],
      //   custom_dates: [
      //     {
      //       custom_date: "2020-05-05",
      //       blocks: [
      //         {start_time: "07:00",end_time: "08:00"},
      //         {start_time: "08:00",end_time: "09:00"},
      //         {start_time: "09:00",end_time: "10:00"},
      //         {start_time: "10:00",end_time: "11:00"},
      //         {start_time: "11:00",end_time: "12:00"},
      //       ]
      //     }
      //   ]
      // }

      let {doctor, day_of_weeks, custom_dates, price, active} = clientData;
      //Disable schedule
      if(typeof active !== 'undefined'){
        let updateResult = await _updateDoctorScheduleStatus(clientData);
        if(updateResult) return successHandler(res, true, 200, updateResult);
      }
      //require doctor, day_of_weeks, custom_dates
      if(!doctor 
        || !day_of_weeks 
        || !custom_dates 
        || day_of_weeks instanceof Array === false
        || custom_dates instanceof Array === false
      ){
        throw new Error("Invalid Format");
      }
      //Check Valid list day_of_week
      const checkFields = _checkDayOfWeekFields(day_of_weeks);
      if (checkFields['status'] === false) {
        throw new Error(checkFields['error']);
      }

      let scheduleInfo = await DoctorScheduleModel.findOne({doctor});
      if(!scheduleInfo){ 
        scheduleInfo = await DoctorScheduleModel.create({doctor: doctor});
      }
      //Reset 
      await BlockTimeModel.updateMany({schedule_id: scheduleInfo._id}, { $set: {active: false}});
      scheduleInfo.schedules = [];
      scheduleInfo.custom_date = [];
      scheduleInfo.price = price;
      scheduleInfo.active = true;

      //Gen day of week
      for (var i = 0; i < day_of_weeks.length; i++) {
        let blocks = day_of_weeks[i].blocks;
        for (let j = 0; j < blocks.length; j++) {
          let startTime = getBlockTimeInfo(blocks[j]['start_time']);
          let endTime = getBlockTimeInfo(blocks[j]['end_time']);
          let dayOfWeek = day_of_weeks[i].day_of_week;
          scheduleInfo = await _genBlocksBySchedule(scheduleInfo, dayOfWeek, startTime, endTime);
        }
      }

      //Gen custom date 
      //Waiting for code next time
      for (var i = 0; i < custom_dates.length; i++) {
        let dayItem = custom_dates[i].custom_date;
        let listTime = custom_dates[i].blocks;
        scheduleInfo = await _genBlocksByCustom(scheduleInfo, dayItem, listTime);
      }
      scheduleInfo.save();
      return successHandler(res, true, 200, {
        "_id": scheduleInfo._id,
        "modified_time": scheduleInfo.modified_time,
        "created_time": scheduleInfo.created_time,
        "doctor": scheduleInfo.doctor,
        "custom_date": [],
        "price": scheduleInfo.price,
        "active": scheduleInfo.active
      });
  } catch (error) {
    return exceptionHandler(res, error);
  }
}

const getListDoctor = async (req, res, next) => {
  try {
     //status: 'new', 'called', 'expried', 'cancel'
      let { username, status } = req.query;
      if(!req.user){
        throw new Error('Invalid Request');
      }
      let condition = {type: 2};
      let options = Helper.DefaultListOption(req.query);
      if(username) condition.username = username;
      if(status) condition.status = parseFloat(status);
      console.log("conditions *****", condition);
      let list = await UserModel.aggregate([
        { $match: condition },
        {
          $sort: options.sort
        },
        { $lookup: { from: 'doctor_schedule', localField: '_id', foreignField: 'doctor', as: 'doctor_schedule' } },
        { $unwind: { path: '$doctor_schedule', preserveNullAndEmptyArrays: true } },
        { $lookup: { from: 'specialities', localField: 'doctor_profile.specialities', foreignField: '_id', as: 'doctor_profile.specialities' } },
        { $lookup: { from: "group_users", localField: "group", foreignField: "_id", as: "group" } },
        { $unwind: { path: "$group", preserveNullAndEmptyArrays: true } },
        { $lookup: { from: "images", localField: "avatar", foreignField: "_id", as: "avatar" } },
        { $unwind: { path: "$avatar", preserveNullAndEmptyArrays: true } },
        { $project: {
            _id:1, 
            code: 1, 
            status: 1, 
            type: 1, 
            email: 1,
            username: 1, 
            "avatar._id": 1, 
            "avatar.url": { $concat: [config.image.url, "", "$avatar.url" ] },
            doctor_profile: 1, 
            sex: 1, 
            birthday: 1, 
            address: 1, 
            doctor_schedule: 1
          }
        },
        {
          $skip: options.offset
        },
        {
          $limit: options.limit
        }
      ]);
      let count = await UserModel.count(condition);
      return successHandler(res, true, 200, {list, report:{total: count}})
  } catch (error) {
    return exceptionHandler(res, error);
  }
}

module.exports = {
  getTimeByDoctor,
  setScheForDoctor,
  getScheByDoctor,
  getScheList,
  getScheFreeByDoctor,
  setListScheForDoctor,
  getListDoctor
};
