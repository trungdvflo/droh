var mongoose = require("mongoose");
var Schema = mongoose.Schema;
var Helper = require("../../helper/helper");
var scheduleAppointmentSchema = new Schema(
  {
    // Profile info last update
    user: { type: Schema.Types.ObjectId },
    profile: {
      type: Schema.Types.ObjectId
    },
    name: { type: String, default: "" },
    phone: { type: String, default: "" },
    birhday: { type: Date },
    sex: { type: String, enum: ["male", "female"] },
    location: {
      province: { type: Object },
      district: { type: Object },
      ward: { type: Object },
      address: { type: String }
    },
    num_insurance: { type: String, default: "" },
    num_expire : { type: String, default : "" }, // Ngày hết hạn  bhyt
    num_code_sign_up : { type : String, default : ""  }, // Mã Đk ban đầu 
    // Detail info appointment
    reason: { type: String, default: "" },
    exam_area: { type: Schema.Types.ObjectId },
    exam_type: { type: String , default : "" },
    use_insurance: { type: Boolean, default: false },
    speciality: new Schema({
      id: { type: String },
      name: { type: String }
    }),// ID and Nane Other system 
    clinic: { type: String },
    num_order: { type: Number },
    doctor: new Schema({
      id: { type: String },
      name: { type: String }
    }), // ID and Nane Other system 
    appoint_date: { type: Date },
    use_block_time: { type: Boolean, default: false },
    block: Schema.Types.ObjectId,
    time : { type : String , default : "" }, // input Time
    suggest_time : { type : Date }, // 
    created_time: { type: Date, default: Date.now },
    update: [
      {
        update_by: { type: Schema.Types.ObjectId, default: null },
        date: { type: Date },
        action : String
      }
    ],
    status: {
      type: String,
      enum: ["draft", "paid", "registed", "done", "fail",'refund'],
      default: "draft"
    },
    source: {
      type: String,
      enum: ["hong_duc", "nhi_dong", "ung_buou"],
      required: true
    },
    seq: { type: Number },
    code: { type: String, unique: true },
    deleted: { type: Boolean, default: false },
    error_msg: {type: String}
  },
  { collection: "schedule_appointments" }
);

scheduleAppointmentSchema.pre("save", async function(next) {
  let self = this;
  if (self.isNew) {
    let lastDoc = await self.constructor
      .find({}, { seq: -1 })
      .sort({ seq: -1 })
      .limit(1);
    let seq = 1;
    if (lastDoc && lastDoc.length > 0) seq = lastDoc[0].seq + 1;
    self.seq = seq;
    self.code = Helper.FormatCodeSeq("schedule_appointments", self.seq);
  }

  next();
});

module.exports = mongoose.model(
  "ScheduleAppointment",
  scheduleAppointmentSchema
);
