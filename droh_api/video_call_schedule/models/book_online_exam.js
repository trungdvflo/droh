const mongoose = require('mongoose');
const moment = require('moment-timezone');
const { doRefund, sendNotiToUser, getDetailFromStr, addTodayJob } = require('../helpers');
const { queue, type, getJobDataWithTitle } = require('../tasks/job_queue');

const BookOnlineSchema = new mongoose.Schema(
  {
    doctor_schedule: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DoctorSchedule'
    },
    block: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BlockTime'
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user'
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user'
    },
    profile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'profile'
    },
    date: {
      type: Date,
      require: true
    },
    start_time: {
      type: Date,
      required: true
    },
    end_time: {
      type: Date,
      required: true
    },
    note: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['new', 'cancel', 'called', 'expired', 'wait_confirm'],
      default: 'new'
    },
    payment_status: {
      type: String,
      enum: ['new', 'paid'],
      default: 'new'
    },
    invoice: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'invoice',
      required: function() {
        return this.payment_status === 'paid';
      }
    },
    update: [
      {
        status_before: String,
        status_after: String,
        user: mongoose.Schema.Types.ObjectId,
        created_time: {
          type: Date,
          default: Date.now,
          required: true
        },
        data: {},
        updateByAdmin: Boolean
      }
    ],
    day_of_week: {
      type: Number
    },
    wait_confirm_data: {
      block: mongoose.Schema.Types.ObjectId,
      date: Date,
      doctor_schedule: mongoose.Schema.Types.ObjectId,
      start_time: Date,
      end_time: Date,
      day_of_week: Number
    },
    exchange:{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'exchangeVoucher'
    }
  },
  {
    timestamps: {
      createdAt: 'created_time',
      updatedAt: 'modified_time'
    },
    usePushEach: true
  }
);

BookOnlineSchema.post('save', async function(doc, next) {
  try {
    if (doc.doctor && doc.invoice) {
      try {
        await sendNotiToUser(doc._id, doc.doctor);
      } catch (sendNotiError) {
        console.error('[SendNotiToUserId] fail with error: ', sendNotiError);
      }
      if (doc.date) {
        addTodayJob(doc);
        // const timeNow = moment().tz('Asia/Ho_Chi_Minh');
        // const { date, month, year } = getDetailFromStr(doc.date);
        // const isToday = timeNow.date() === date && timeNow.month() + 1 === month && timeNow.year() === year;
        // if (isToday) {
        //   const jobData = {
        //     _id: doc._id,
        //     doctor: doc.doctor,
        //     start_time: doc.start_time,
        //     end_time: doc.end_time
        //   };
        //   const sendNotiJobData = getJobDataWithTitle(type.SEND_NOTI_TO_DOCTOR, { ...jobData });
        //   queue.create(type.SEND_NOTI_TO_DOCTOR, sendNotiJobData).save();
        //   const setExpireJobData = getJobDataWithTitle(type.SET_EXPIRE, { ...jobData });
        //   queue.create(type.SET_EXPIRE, setExpireJobData).save();
        // }
      }
    }
    if(doc.exchange){
      const ExchangeModel = require('../../promotion_module/exchange/exchangeVoucher').Model
      await ExchangeModel.findByIdAndUpdate(doc.exchange, {
        $set: {
          status: "used"
        }
      })
    }
  } catch (error) {
    return next(error);
  }
  next();
});

BookOnlineSchema.pre('findOneAndUpdate', async function(next, docs) {
  try {
    const conditions = { ...this._conditions };
    const setData = { ...this._update['$set'] };
    const recordInfo = await this.findOne(conditions).lean();
    if (!recordInfo) {
      return next(new Error('Không tìm thấy thông tin lịch khám trong hệ thống !'));
    }
    const updateStatus = setData.status && setData.status !== '' ? true : false;

    // if has update status
    // check update by admin or not
    const isUpdateByAdmin =
      setData.updateByAdmin === true || ['new', 'wait_confirm'].includes(recordInfo.status) === true;
    if (updateStatus && isUpdateByAdmin && setData.status !== recordInfo.status) {
      // =========== Set new update information item
      let updateBy = setData['updateBy']
        ? setData['updateBy']
        : setData['wait_confirm_data'] && setData['wait_confirm_data']['updateBy']
        ? setData['wait_confirm_data']['updateBy']
        : null;
      const newUpdateItem = {
        status_before: recordInfo.status,
        status_after: setData.status,
        user: updateBy,
        updateByAdmin: setData.updateByAdmin === true
      };

      // force cancel if is admin
      const forceCancel = setData.updateByAdmin === true && setData.status === 'cancel';
      if (forceCancel) {
        // update status => cancel
        setData['note'] = 'Cancel by admin !';
        const isRefund = recordInfo.payment_status && recordInfo.payment_status === 'paid';
        this.refundNote = 'Refund by admin !'
        this.isRefund = isRefund;
      } else {
        // ============ Check valid data
        // check update from "wait_confirm" status
        if (recordInfo.status === 'wait_confirm') {
          const isValidStatus = ['new', 'cancel'].includes(setData.status);
          if (isValidStatus === false) {
            return next(new Error('Trạng thái cập nhật không hợp lệ !'));
          }
        }

        // =========== Handle by new update status
        if (setData['status'] === 'new') {
          // update status => new
          const userConfirmed = recordInfo['status'] === 'wait_confirm';
          this.isConfirmed = userConfirmed;
          this.confirmId = recordInfo._id;
          if (userConfirmed) {
            newUpdateItem['data'] = {
              before: {
                block: recordInfo['block'],
                date: recordInfo['date'],
                doctor_schedule: recordInfo['doctor_schedule'],
                start_time: recordInfo['start_time'],
                end_time: recordInfo['end_time'],
                day_of_week: recordInfo['day_of_week']
              }
            };
          }
        } else if (setData.status === 'cancel') {
          // update status => cancel
          const isRefund = recordInfo.payment_status && recordInfo.payment_status === 'paid';
          if (isRefund) {
            const updateTime = Date.now();
            const startTime = new Date(recordInfo.start_time).getTime();
            if (startTime - updateTime < 0) {
              return next(new Error('Không thể huỷ trong khung giờ khám !'));
            }
            if (setData['note'] && setData['note'] !== '') {
              this.refundNote = setData['note'];
            }
          }
          this.isRefund = isRefund;
        } else if (setData.status === 'wait_confirm') {
          // update status => wait_confirm
          const doctorUpdateCallTime =
            setData['wait_confirm_data'] && Object.keys(setData['wait_confirm_data']).length > 0;
          if (doctorUpdateCallTime) {
            this.sendNotiConfirm = true;
            this.wait_confirm_data = { ...setData['wait_confirm_data'] };
          }
        }
      }
      this._update['$push'] = {
        update: newUpdateItem
      };
    } else {
      return next(new Error('Trạng thái lịch khám không phù hợp để cập nhật !'));
    }
    next();
  } catch (error) {
    return next(error);
  }
});

BookOnlineSchema.post('findOneAndUpdate', async function(doc, next) {
  if (doc.invoice && this.isRefund && this.isRefund === true) {
    try {
      await doRefund(doc.invoice, this.refundNote);
      try {
        await sendNotiToUser(doc._id, doc.doctor, 'doctor', 'in');
      } catch (sendNotiError) {
        console.error('[SendNotiToUserId] fail with error: ', sendNotiError);
      }
    } catch (error) {
      console.error(error);
      return next(new Error('Lỗi hoàn tiền !'));
    }
  }
  if (this.sendNotiConfirm) {
    // send confirm noti to user
    const toDate = this.wait_confirm_data.date;
    const toStartDate = this.wait_confirm_data.start_time;
    const toEndDate = this.wait_confirm_data.end_time;
    const toDayOfWeek = this.wait_confirm_data.day_of_week;
    const confirmData = {
      _id: doc._id,
      doctor: doc.doctor,
      user: doc.user,
      before: {
        date: doc.date,
        start_time: doc.start_time,
        end_time: doc.end_time,
        day_of_week: doc.day_of_week
      },
      after: {
        date: toDate,
        start_time: toStartDate,
        end_time: toEndDate,
        day_of_week: toDayOfWeek
      }
    };
    const jobDataWithTitle = getJobDataWithTitle(type.CONFIRM_CHANGE_CALL_TIME, { ...confirmData });
    queue
      .create(type.CONFIRM_CHANGE_CALL_TIME, jobDataWithTitle)
      .attempts(3)
      .backoff({
        delay: 1000 * 60,
        type: 'fixed'
      })
      .save();
  }
  if (this.isConfirmed === true) {
    const cfmUserNoti = sendNotiToUser(doc._id, doc.user, 'user', 'user_confirmed');
    const cfmDoctorNoti = sendNotiToUser(doc._id, doc.docotr, 'doctor', 'user_confirmed');
    try {
      await Promise.all([cfmUserNoti, cfmDoctorNoti]);
    } catch (error) {
      console.error('[isConfirmed] send noti error: ', error.message);
    }
  }
  next();
});

module.exports = mongoose.model('BookOnline', BookOnlineSchema, 'book_online_exam');
