/**
 * Created by Admin on 5/29/2017.
 */
var Helper = require("../helper/helper");
var mongoose = require("mongoose");
var Schema = mongoose.Schema;
var scheduleSchema = new Schema({
  day_of_week: {
    type: Number,
    required: true
  },
  time_set: [
    {
      from: Number,
      to: Number
    }
  ],
  appointment_schedules: [
    {
      appointment: {
        type: Schema.Types.ObjectId,
        ref: "appointment"
      },
      from: Date,
      to: Date
    }
  ]
});
var scheduleColSchema = new Schema(
  {
    description: String,
    doctor: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "user"
    },
    areas: [
      new Schema({
        province: {
          province_id: Number,
          code: {
            type: String
          },
          vi_name: String,
          en_name: String
        },
        district: {
          district_id: Number,
          vi_name: String,
          en_name: String
        }
      })
    ],
    province: new Schema(
      {
        province_id: Number,
        code: {
          type: String
        },
        vi_name: String,
        en_name: String
      },
      { _id: false }
    ),
    district: new Schema(
      {
        district_id: Number,
        vi_name: String,
        en_name: String
      },
      { _id: false }
    ),
    ward: new Schema(
      {
        ward_id: Number,
        auto_suggest_code: String,
        vi_name: String,
        en_name: String
      },
      { _id: false }
    ),
    address: String,
    amount: Number,
    lat: Number,
    lng: Number,
    schedule: [scheduleSchema],
    status: {
      type: Number,
      default: 1
    },
    repeat_week: Number,
    active_time: Date,
    plan_time: {
      type: Number,
      default: 60
    },
    expire_time: {
      type: Date
    },
    created_time: {
      type: Date,
      default: Helper.GetCurrentDate()
    },
    modified_time: {
      type: Date,
      default: Helper.GetCurrentDate()
    },
    disabled: Number,
    deleted: Number,
    seq: Number,
    code: {
      type: String,
      //required : true,
      uppercase: true,
      trim: true
      //unique: true
    }
  },
  { collection: "schedule" }
);

scheduleColSchema.index({ doctor: 1 });

scheduleColSchema.pre("save", function(next) {
  var self = this;
  if (self.isNew) {
    self.constructor.findOne({ doctor: self.doctor }).then(function(schedule) {
      if (!schedule) {
        return next();
      }

      return next(new Error("doctor is existed"));
    });
  } else {
    next();
  }
});

module.exports = scheduleColSchema;
