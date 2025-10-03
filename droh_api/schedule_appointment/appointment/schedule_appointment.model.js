var mongoose = require("mongoose");
var Schema = mongoose.Schema;
var Helper = require("../../helper/helper");
var SchemaMiddleware = require("../../helper/schema_middleware");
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
    patient_code : { type : String, default : "" }, // Patient code book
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
    modified_time: { type: Date, default: Date.now },
    update: [
      {
        update_by: { type: Schema.Types.ObjectId, default: null },
        date: { type: Date },
        action : String
      }
    ],
    status: {
      type: String,
      enum: ["draft", "paid", "registed", "done", "fail",'refund','cancel','expire'],
      default: "draft"
    },
    source: {
      type: String,
      enum: ["hong_duc", "nhi_dong", "ung_buou","drkhoa"],
      required: true

    },
    seq: { type: Number },
    code: { type: String, unique: true },
    deleted: { type: Boolean, default: false },
    cancel_by : { type : Schema.Types.ObjectId }, // Log cancel by who 
    cancel_by_his : { type : Boolean , default : false },
    room : { type : Schema.Types.ObjectId },  // _id of appointment_room
    room_num : { type : String , default : "" },
    weight : { type : Number }, // unit : Kg Ext 0.5 > 0.5 kg
    height : { type : Number }, // unit : Cm Ext 165 cm
    shift : { type : Object }, // Ca kham
    ub_profile_code : { type : String } ,// Ma Hs Ung buou danh cho khoa noi 4,
    ung_buou_meta : { type : Object },
    drkhoa_meta : { type : Object},
    hong_duc_meta : { type : Object },
    his_service_code : { type : String },
    his_service_id : { type : String },
    error_msg: {type: String}
  },
  { collection: "schedule_appointments" }
);

//Middle ware
SchemaMiddleware.pre(scheduleAppointmentSchema);

scheduleAppointmentSchema.pre("save", async function(next) {
  let self = this;
  self.modified_time = new Date();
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
