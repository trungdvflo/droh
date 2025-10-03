const { BookOnlineExamModel, BlockTimeModel, DoctorScheduleModel } = require('../models');
const { successHandler, exceptionHandler } = require('../../helper/helper');
const { getBlockTimeInfo, isObjectId, crBookInvData, checkAccountAndCreateInvoice } = require('../helpers');
const ExchangeModel = require('./../../promotion_module/exchange/exchangeVoucher');
const UserModel = require('../../models/user');
const Helper = require('../../helper/helper');
const CustomError = require('../../helper/error');
const ErrUtil = require('../../error_code');
const mongoose = require('mongoose');
const Config = require('../../config/config.json');
const ImageModel = require('../../models/image').Model;
const moment = require('moment');

const __getStartAndEndTimeFromBlock = (bookingDate, blockInfo) => {
  const startTimeObj = getBlockTimeInfo(blockInfo.start_time);
  const endTimeObj = getBlockTimeInfo(blockInfo.end_time);
  const start_time = new Date(bookingDate).setHours(startTimeObj.hour, startTimeObj.minute);
  const end_time = new Date(bookingDate).setHours(endTimeObj.hour, endTimeObj.minute);
  const startDayTime = Date.now();
  if (startDayTime >= start_time) {
    throw new Error('Thời gian không hợp lệ !');
  }
  return {
    start_time,
    end_time
  };
};

const _dateCvt = rawDate => {
  const dateReg = new RegExp(/\d{1,2}\/\d{1,2}\/\d{4}/gim);
  const dateMatch = rawDate
    .toString()
    .trim()
    .match(dateReg);
  if (!dateMatch) {
    throw new Error('Ngày không hợp lệ !');
  }
  const dateArr = dateMatch[0].split('/');
  const day = parseInt(dateArr[0]);
  const month = parseInt(dateArr[1]);
  const year = parseInt(dateArr[2]);
  const result = new Date(year, month - 1, day, 0, 0, 0, 1);
  const startDay = new Date().setHours(0, 0, 0, 1);
  if (startDay > result.getTime()) {
    throw new Error('Ngày không hợp lệ !');
  }
  return result;
};

const _checkDuplicateBooking = async (doctor, block, bookingDate) => {
  const tempStartDay = new Date(bookingDate).setHours(0, 0, 0, 1);
  const tempEndDay = new Date(bookingDate).setHours(23, 59, 59, 59);
  const bookingInfo = await BookOnlineExamModel.count({
    doctor,
    block,
    status: 'new',
    date: {
      $gte: new Date(tempStartDay),
      $lte: new Date(tempEndDay)
    }
  });
  if (bookingInfo) {
    throw new Error('Lịch này đã có người đặt trước đó !');
  }
  return;
};

const _updateCallTime = async (bookId, clientData, updateBy) => {
  const { block, date, clear_date } = clientData;
  // check book exam exist
  const bookExamCond = {
    _id: bookId,
    doctor: updateBy
  };
  const bookExamInfo = await BookOnlineExamModel.findOne(bookExamCond)
    .select({ _id: 1 })
    .lean();
  if (!bookExamInfo) {
    throw new Error('Chức năng chỉ giành cho bác sĩ !');
  }
  // check block exist
  const blockCond = {
    _id: block,
    active: true
  };
  const blockInfo = await BlockTimeModel.findOne(blockCond).lean();
  if (!blockInfo) {
    throw new Error('Không tìm thấy thông tin block cần đặt !');
  }
  // check book before
  await _checkDuplicateBooking(updateBy, block, clear_date);
  const { start_time, end_time } = __getStartAndEndTimeFromBlock(clear_date, blockInfo);
  const waitConfirmData = {
    ...clientData,
    doctor_schedule: blockInfo.schedule_id,
    block,
    date: clear_date,
    start_time,
    end_time,
    day_of_week: blockInfo.day_of_week
  };
  const updateData = {
    status: 'wait_confirm',
    wait_confirm_data: waitConfirmData
  };
  const result = await BookOnlineExamModel.findByIdAndUpdate(bookExamInfo._id, {
    $set: updateData
  });
  return result;
};

async function getBlockTimePriceDiscount(price, userId, promotionId) {
  try {
    //----- check Promotion ----
    var exchangeFilter = {
      buyer: userId,
      status: 'new',
      expire: { $gte: new Date() }
    };

    if (promotionId) exchangeFilter.promotion = promotionId;
    console.log('exchangeFilter ****', exchangeFilter);
    //--------------------------

    // Check promotion
    var exchanges = await ExchangeModel.Model.aggregate([
      {
        $match: exchangeFilter
      },
      {
        $lookup: {
          from: 'promotion_new',
          localField: 'promotion',
          foreignField: '_id',
          as: 'promotion'
        }
      },
      {
        $unwind: { path: '$promotion', preserveNullAndEmptyArrays: true }
      },
      {
        $match: {
          'promotion.serviceType': 'video_call_schedule'
        }
      },
      {
        $sort: { created_time: -1 }
      }
    ]);
    let exchange;
    let payment;

    if (!exchanges || exchanges.length == 0) {
      payment = price;
    } else {
      exchange = exchanges[0];
      let promotion = exchanges[0].promotion;
      let discount = promotion.discount;

      if (promotion.discountType == 'percent') {
        discount = Math.floor((price * promotion.discount) / 100);
      }
      payment = price - discount;
    }
    return {
      exchange,
      payment
    };
  } catch (ex) {
    console.log(ex);
    return price;
  }
}

function getDataByVirtualStatus(data, status) {
  //status = "comming"; status ="showing";
  if (status != 'comming' && status != 'showing') return data;
  let { list, count } = data;
  let current_hour = moment(new Date()).format('HH:mm');
  let current_day = moment(new Date()).format('DD/MM/YYYY');

  if (status == 'showing') {
    let result = {
      list: [],
      count: 0
    };

    for (var i = 0; i < list.length; i++) {
      let book = list[i];
      if (
        book.block.start_time <= current_hour &&
        book.block.end_time >= current_hour &&
        current_day == moment(new Date(book.start_time)).format('DD/MM/YYYY')
      ) {
        result.list.push(book);
        result.count++;
      }
    }
    return result;
  }

  for (var i = 0; i < list.length; i++) {
    let book = list[i];
    if (
      (((book.block.start_time <= current_hour && book.block.end_time >= current_hour) ||
        current_hour > book.block.end_time) &&
        current_day == moment(new Date(book.start_time)).format('DD/MM/YYYY')) ||
      current_day > moment(new Date(book.start_time)).format('DD/MM/YYYY')
    ) {
      delete data.list[i];
      data.count--;
    }
  }
  data.list = data.list.filter(item => item);

  return data;
}

module.exports = {
  List: async (req, res, next) => {
    try {
      //status: 'new', 'called', 'expried', 'cancel'
      let {
        user,
        doctor,
        status,
        date,
        from_start_time,
        to_start_time,
        from_created_time,
        to_created_time
      } = req.query;
      if (!req.user) {
        throw new Error('Invalid Request');
      }
      let options = Helper.DefaultListOption(req.query);
      let vitual_status = false;
      let condition = {};
      if (!user && !doctor) {
        doctor = req.user.type == 2 ? req.user._id : doctor;
        user = req.user.type != 2 ? req.user._id : user;
      }

      if (user) condition.user = mongoose.Types.ObjectId(user);
      if (doctor) condition.doctor = mongoose.Types.ObjectId(doctor);
      if (status) {
        if (status == 'comming') {
          vitual_status = status;
          status = 'new';
          condition.status = status;
        } else if (status == 'showing') {
          vitual_status = status;
          condition['$or'] = [{ status: 'new' }, { status: 'called' }];
        } else {
          condition.status = status;
        }
      }
      if (date) {
        let next_date = moment(new Date(date)).add(1, 'd');
        condition.start_time = { $gte: new Date(date) };
        condition.end_time = { $lt: new Date(next_date) };
      }
      let and_query = [];
      if (from_start_time) {
        and_query.push({ start_time: { $gte: new Date(from_start_time) } });
      }

      if (to_start_time) {
        and_query.push({ start_time: { $lte: new Date(to_start_time) } });
      }

      if (from_created_time) {
        and_query.push({ created_time: { $gte: new Date(from_created_time) } });
      }

      if (to_created_time) {
        and_query.push({ created_time: { $lte: new Date(to_created_time) } });
      }

      if (and_query && and_query.length !== 0) {
        condition['$and'] = and_query;
      }

      console.log('conditions ******', condition);
      let list_exam = await BookOnlineExamModel.aggregate([
        { $match: condition },
        {
          $sort: options.sort
        },
        { $lookup: { from: 'users', localField: 'doctor', foreignField: '_id', as: 'doctor' } },
        { $unwind: { path: '$doctor', preserveNullAndEmptyArrays: true } },
        { $lookup: { from: 'users', localField: 'user', foreignField: '_id', as: 'user' } },
        { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: 'images',
            localField: 'user.avatar',
            foreignField: '_id',
            as: 'user.avatar'
          }
        },
        { $unwind: { path: '$user.avatar', preserveNullAndEmptyArrays: true } },
        { $lookup: { from: 'profiles', localField: 'profile', foreignField: '_id', as: 'profile' } },
        { $unwind: { path: '$profile', preserveNullAndEmptyArrays: true } },
        { $lookup: { from: 'blocks_time', localField: 'block', foreignField: '_id', as: 'block' } },
        { $unwind: { path: '$block', preserveNullAndEmptyArrays: true } },
        { $lookup: { from: 'invoices', localField: 'invoice', foreignField: '_id', as: 'invoice' } },
        { $unwind: { path: '$invoice', preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: 'doctor_schedule',
            localField: 'doctor_schedule',
            foreignField: '_id',
            as: 'doctor_schedule'
          }
        },
        { $unwind: { path: '$doctor_schedule', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 1,
            start_time: 1,
            end_time: 1,
            payment_status: 1,
            status: 1,
            note: 1,
            created_time: 1,
            'user._id': 1,
            'user.code': 1,
            'user.username': 1,
            'user.sex': 1,
            'user.status': 1,
            'user.address': 1,
            'user.last_name  ': 1,
            'user.first_name': 1,
            'doctor._id': 1,
            'doctor.code': 1,
            'doctor.username': 1,
            'doctor.sex': 1,
            'doctor.status': 1,
            'doctor.address': 1,
            'doctor.last_name': 1,
            'doctor.first_name': 1,
            'block._id': 1,
            'block.name': 1,
            'block.day_of_week  ': 1,
            'block.active': 1,
            'block.cat': 1,
            'block.start_time': 1,
            'block.end_time': 1,
            'doctor_schedule._id': 1,
            'doctor_schedule.price': 1,
            'profile.first_name': 1,
            'profile.last_name': 1,
            'profile.location': 1,
            'user.avatar': { $concat: [Config.image.url, '', '$user.avatar.url'] },
            'invoice.code': 1,
            'invoice.status': 1,
            'invoice._id': 1
          }
        },
        {
          $skip: options.offset
        },
        {
          $limit: options.limit
        }
      ]);
      let count = await BookOnlineExamModel.count(condition);
      let result = { list: list_exam, count: count };
      if (vitual_status) result = getDataByVirtualStatus(result, vitual_status);

      return Helper.successHandler(res, true, 200, result);
    } catch (error) {
      console.error(error);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', error.message));
    }
  },
  ListAdmin: async (req, res, next) => {
    try {
      //status: 'new', 'called', 'expried', 'cancel'
      let {
        date,
        from_start_time,
        to_start_time,
        from_created_time,
        to_created_time,
        status,
        doctor,
        patient
      } = req.query;
      // if(!req.user){
      //   throw new Error('Invalid Request');
      // }
      let options = Helper.DefaultListOption(req.query);
      let vitual_status = false;
      let condition = {};
      // if (!user && !doctor){
      //   doctor = req.user.type == 2 ? req.user._id: doctor;
      //   user = req.user.type != 2 ? req.user._id: user;
      // }

      // if (user) condition.user = mongoose.Types.ObjectId(user);
      // if (doctor) condition.doctor = mongoose.Types.ObjectId(doctor);
      // if (status){
      //   if(status == 'comming'){
      //     vitual_status = status;
      //     status = 'new';
      //     condition.status = status;
      //   }else if(status == 'showing'){
      //     vitual_status = status;
      //     condition['$or'] = [{status: 'new'}, {status: 'called'}];
      //   }else{
      //     condition.status = status;
      //   }
      // }
      if (date) {
        let next_date = moment(new Date(date)).add(1, 'd');
        condition.start_time = { $gte: new Date(date) };
        condition.end_time = { $lt: new Date(next_date) };
      }
      let and_query = [];
      if (from_start_time) {
        and_query.push({ start_time: { $gte: new Date(from_start_time) } });
      }

      if (to_start_time) {
        and_query.push({ start_time: { $lte: new Date(to_start_time) } });
      }

      if (from_created_time) {
        and_query.push({ created_time: { $gte: new Date(from_created_time) } });
      }

      if (to_created_time) {
        and_query.push({ created_time: { $lte: new Date(to_created_time) } });
      }

      if (and_query && and_query.length !== 0) {
        condition['$and'] = and_query;
      }

      if (status) {
        condition['status'] = status;
      }

      if (doctor) {
        let result = await UserModel.Model.findOne({ username: doctor, type: 2 });

        if (!result) {
          throw new Error('Doctor not found');
        }

        condition['doctor'] = mongoose.Types.ObjectId(result._id);
      }

      if (patient) {
        let result = await UserModel.Model.findOne({ username: patient, type: 3 });

        if (!result) {
          throw new Error('Patient not found');
        }

        condition['user'] = mongoose.Types.ObjectId(result._id);
      }

      console.log('conditions ******', condition);
      let list_exam = await BookOnlineExamModel.aggregate([
        { $match: condition },
        {
          $sort: options.sort
        },
        { $lookup: { from: 'users', localField: 'doctor', foreignField: '_id', as: 'doctor' } },
        { $unwind: { path: '$doctor', preserveNullAndEmptyArrays: true } },
        { $lookup: { from: 'users', localField: 'user', foreignField: '_id', as: 'user' } },
        { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: 'images',
            localField: 'user.avatar',
            foreignField: '_id',
            as: 'user.avatar'
          }
        },
        { $unwind: { path: '$user.avatar', preserveNullAndEmptyArrays: true } },
        { $lookup: { from: 'profiles', localField: 'profile', foreignField: '_id', as: 'profile' } },
        { $unwind: { path: '$profile', preserveNullAndEmptyArrays: true } },
        { $lookup: { from: 'blocks_time', localField: 'block', foreignField: '_id', as: 'block' } },
        { $unwind: { path: '$block', preserveNullAndEmptyArrays: true } },
        { $lookup: { from: 'invoices', localField: 'invoice', foreignField: '_id', as: 'invoice' } },
        { $unwind: { path: '$invoice', preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: 'doctor_schedule',
            localField: 'doctor_schedule',
            foreignField: '_id',
            as: 'doctor_schedule'
          }
        },
        { $unwind: { path: '$doctor_schedule', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 1,
            start_time: 1,
            end_time: 1,
            payment_status: 1,
            status: 1,
            note: 1,
            created_time: 1,
            'user._id': 1,
            'user.code': 1,
            'user.username': 1,
            'user.sex': 1,
            'user.status': 1,
            'user.address': 1,
            'user.last_name  ': 1,
            'user.first_name': 1,
            'doctor._id': 1,
            'doctor.code': 1,
            'doctor.username': 1,
            'doctor.sex': 1,
            'doctor.status': 1,
            'doctor.address': 1,
            'doctor.last_name': 1,
            'doctor.first_name': 1,
            'block._id': 1,
            'block.name': 1,
            'block.day_of_week  ': 1,
            'block.active': 1,
            'block.cat': 1,
            'block.start_time': 1,
            'block.end_time': 1,
            'doctor_schedule._id': 1,
            'doctor_schedule.price': 1,
            'profile.first_name': 1,
            'profile.last_name': 1,
            'profile.location': 1,
            'user.avatar': { $concat: [Config.image.url, '', '$user.avatar.url'] },
            'invoice.code': 1,
            'invoice.status': 1,
            'invoice._id': 1
          }
        },
        {
          $skip: options.offset
        },
        {
          $limit: options.limit
        }
      ]);
      let count = await BookOnlineExamModel.count(condition);
      let result = { list: list_exam, count: count };
      if (vitual_status) result = getDataByVirtualStatus(result, vitual_status);

      return Helper.successHandler(res, true, 200, result);
    } catch (error) {
      console.error(error);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', error.message));
    }
  },
  Detail: async (req, res, next) => {
    try {
      let { id } = req.params;
      if (!id) throw new Error('Invalid Format');
      let book_exam = await BookOnlineExamModel.findById(id)
        .populate({
          path: 'doctor',
          select: 'first_name last_name username username2'
        })
        .populate('doctor_schedule')
        .populate({
          path: 'profile',
          select: 'first_name last_name sex relationship location birthday'
        })
        .populate('block')
        .populate({
          path: 'user',
          select: 'username username2 avatar'
        })
        .populate({
          path: 'invoice',
          select: 'originMoney discountMoney totalMoney'
        })
        .lean();
      if (book_exam.user && book_exam.user.avatar) {
        const avatarInfo = await ImageModel.findById(book_exam.user.avatar).lean();
        book_exam['user']['avatar'] = avatarInfo && avatarInfo.url !== '' ? Config.image.url + avatarInfo.url : null;
      }
      if (!book_exam) throw new Error('Không tồn tại đặt lịch này');
      book_exam = JSON.parse(JSON.stringify(book_exam));

      // ---- Check vitual status ---
      let start_time = new Date(book_exam.start_time);
      let end_time = new Date(book_exam.end_time);
      let current_time = new Date();
      if (current_time > end_time) {
        book_exam.virtual_status = 'expired';
      } else if (current_time >= start_time && current_time <= end_time) {
        book_exam.virtual_status = 'showing';
      } else {
        book_exam.virtual_status = 'comming';
      }
      //--- /End check ----

      return Helper.successHandler(res, true, 200, book_exam);
    } catch (error) {
      console.error(error);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', error.message));
    }
  },
  UpdateByID: async (req, res, next) => {
    try {
      const excludeUpdateFields = [
        'doctor',
        'user',
        'profile',
        'invoice',
        'doctor_schedule',
        'start_time',
        'end_time',
        'day_of_week'
      ];
      const bookId = req.params.id;
      const clientData = req.body.one_health_msg;
      const user = req.user;
      if (!clientData || Object.keys(clientData).length < 1) {
        throw new Error('Không tìm thấy dữ liệu !');
      }
      clientData['updateBy'] = user._id;
      excludeUpdateFields.forEach(exKey => {
        delete clientData[exKey];
      });
      if (clientData['block'] && isObjectId(clientData['block']) === false) {
        throw new Error('ID giờ khám không đúng định dạng !');
      }
      if (clientData['date']) {
        let clearDate = _dateCvt(clientData['date']);
        clientData['clear_date'] = clearDate;
      }
      const isUpdateTime = clientData['block'] && clientData['date'];
      if (isUpdateTime) {
        const updatedResult = await _updateCallTime(bookId, clientData, user._id);
        return successHandler(res, true, 200, updatedResult);
      } else {
        delete clientData['block'];
        delete clientData['date'];
      }
      const resData = await BookOnlineExamModel.findByIdAndUpdate(
        bookId,
        {
          $set: clientData
        },
        { new: true }
      ).lean();
      return successHandler(res, true, 200, resData);
    } catch (error) {
      return exceptionHandler(res, error);
    }
  },
  Create: async (req, res, next) => {
    let bookRecord;
    try {
      let dataReq = {
        block: '<block_id>',
        doctor: '<doctor_id>',
        date: '14/04/2020',
        exchange: 'exchange_id' // if use promo
      };
      const user = req.user;
      const clientData = req.body.one_health_msg;
      if (!clientData || Object.keys(clientData).length < 1) {
        throw new Error('Không tìm thấy dữ liệu !');
      }
      let { block, doctor, date, exchange } = clientData;
      if (!block || isObjectId(block) === false || !doctor || isObjectId(doctor) === false || !date) {
        throw new Error('Thiếu trường dữ liệu !');
      }
      date = _dateCvt(date);
      await _checkDuplicateBooking(doctor, block, date);
      const blockInfoPromise = BlockTimeModel.findById(block)
        .select({ start_time: 1, end_time: 1, day_of_week: 1 })
        .lean();
      const doctorScheInfoPromise = DoctorScheduleModel.findOne({
        doctor,
        schedules: { $elemMatch: { blocks: block, day_of_week: date.getDay() } }
      })
        .select({ _id: 1, price: 1 })
        .lean();
      const [blockInfo, doctorScheInfo] = await Promise.all([blockInfoPromise, doctorScheInfoPromise]);
      if (!blockInfo) {
        throw new Error('Không tìm thấy khung giờ khám !');
      }
      if (!doctorScheInfo) {
        throw new Error('Không tìm thấy lịch khám trên hệ thống !');
      }
      const { start_time, end_time } = __getStartAndEndTimeFromBlock(date, blockInfo);
      const createData = {
        ...clientData,
        doctor_schedule: doctorScheInfo._id,
        block,
        doctor,
        user: user._id,
        date,
        start_time,
        end_time,
        day_of_week: blockInfo.day_of_week,
        exchange: isObjectId(exchange) ? exchange : null
      };
      bookRecord = await BookOnlineExamModel.create(createData);
      const createInvData = await crBookInvData(bookRecord._id, user._id, doctorScheInfo.price, exchange);
      const invData = await checkAccountAndCreateInvoice(createInvData);
      bookRecord['invoice'] = invData._id;
      bookRecord['payment_status'] = 'paid';
      await bookRecord.save();
      return successHandler(res, true, 200, bookRecord['_doc']);
    } catch (error) {
      if (bookRecord) {
        await bookRecord.remove();
      }
      if (error && error.message && error.message.indexOf('balanceIsNotEnough') >= 0) {
        return Helper.exceptionHandler(res, new Error('Tài khoản không đủ tiền để thanh toán !'))
        // return Helper.ResponseFormat(
        //   res,
        //   false,
        //   {},
        //   CustomError.GetError('A005', 'Account balance not enought to pay for service please cash in credit')
        // );
      }
      return exceptionHandler(res, error);
    }
  },
  CheckPrice: async (req, res, next) => {
    try {
      // dataReq is req.params
      // let dataReq = {
      //     block : "<block_id>",
      //     doctor :  "<doctor_id>",
      //     date : "13/04/2020",
      //     promotion : "<promotion_id>" // if use promo
      // }

      let { block, doctor, date, promotion } = req.query;
      let user = req.user;
      if (!block || !doctor || !date || !user) {
        throw new Error('Invalid Format');
      }

      let block_time = await BlockTimeModel.findById(block);
      if (!block_time || !block_time.active) throw new Error('Block này không hợp lệ');
      let doctor_schedule = await DoctorScheduleModel.findOne({ _id: block_time.schedule_id, doctor: doctor });
      if (!doctor_schedule) throw new Error('Không tồn tại lịch bác sĩ');

      let price = doctor_schedule.price;
      let { exchange, payment } = await getBlockTimePriceDiscount(price, user._id, promotion);

      return Helper.successHandler(res, true, 200, {
        price,
        discount: price - payment,
        payment,
        exchange
      });
    } catch (error) {
      console.error(error);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', error.message));
    }
  },
  UserConfirmUpdateTime: async (req, res, next) => {
    try {
      const confirmedId = req.params.confirmedId;
      const user = req.user;
      const queryCond = {
        user: user._id,
        _id: confirmedId
      };
      const waitConfirmRecord = await BookOnlineExamModel.findOne(queryCond).lean();
      if (
        !waitConfirmRecord ||
        !waitConfirmRecord['wait_confirm_data'] ||
        Object.keys(waitConfirmRecord['wait_confirm_data']).length === 0
      ) {
        throw new Error('Không tìm thấy thông tin đặt lịch !');
      }
      const updateData = {
        $set: {
          ...waitConfirmRecord['wait_confirm_data'],
          status: 'new',
          wait_confirm_data: {}
        }
      };
      const resData = await BookOnlineExamModel.findByIdAndUpdate(confirmedId, updateData).lean();
      return successHandler(res, true, 200, resData);
    } catch (error) {
      return exceptionHandler(res, error);
    }
  }
};
