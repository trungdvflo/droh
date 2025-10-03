const mongoose = require('mongoose');

const timeType = {
  hour: Number,
  minute: Number
}

const DoctorScheduleSchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user',
      required: true,
      index: true
    },
    schedules: [
      {
        day_of_week: {
          type: Number,
          enum: [0, 1, 2, 3, 4, 5, 6] // sunday = 0
        },
        from: timeType,
        to: timeType,
        blocks: [
          {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'BlockTime'
          }
        ]
      }
    ],
    active: {
      type: Boolean,
      default: true
    },
    price: {
      type: Number,
      default: 0
    },
    custom_date: {
      type: [Date],
      default: []
    }
  },
  {
    timestamps: {
      createdAt: 'created_time',
      updatedAt: 'modified_time'
    },
    usePushEach: true,
    versionKey: false
  }
);

module.exports = mongoose.model('DoctorSchedule', DoctorScheduleSchema, 'doctor_schedule');
