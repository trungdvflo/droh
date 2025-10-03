const mongoose = require('mongoose');
const shortid = require('shortid');

const timeType = {
  type: String,
  required: true
};

const BlockTimeSchema = new mongoose.Schema(
  {
    name: {
      type: String
    },
    code: {
      type: String,
      default: shortid.generate
    },
    active: {
      type: Boolean,
      default: true
    },
    day_of_week: {
      type: Number,
      required: true
    },
    config_info: {},
    start_time: timeType,
    end_time: timeType,
    cat: {
      type: String,
      enum: ['custom', 'normal']
    },
    schedule_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DoctorSchedule'
    },
    custom_date: {
      type: Date
    },
    start_at_minute: {
      // convert start_time to number of minute in one day (24 * 60 = 1440 minute)
      type: Number
    }
  },
  {
    timestamps: {
      createdAt: 'created_time',
      updatedAt: 'modified_time'
    }
  }
);

const getStartAtMinute = startTimeStr => {
  const timeArr = startTimeStr
    .toString()
    .trim()
    .split(':');
  let result = 0;
  if (timeArr && timeArr.length === 2) {
    const hour = parseInt(timeArr[0]);
    const minute = parseInt(timeArr[1]);
    result += hour * 60 + minute;
  }
  return result;
};

BlockTimeSchema.pre('save', function(next, docs) {
  this.start_at_minute = getStartAtMinute(this.start_time);
  next();
});

module.exports = mongoose.model('BlockTime', BlockTimeSchema, 'blocks_time');
