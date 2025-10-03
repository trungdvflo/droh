/**
 * Created by Admin on 3/20/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
var Helper = require("../helper/helper");
var logger = require("../helper/logger");
var logModel = {
  funcName: "",
  fileName: "speciality",
  type: "model"
};
var logObj = "";
var mongoose = require("mongoose");
var Schema = mongoose.Schema;
var specialitySchema = new Schema(
  {
    name: {
      type: String,
      // required: true
    },
    description: {
      type: String
    },
    seq: Number,
    code: {
      type: String,
      //required : true,
      uppercase: true,
      trim: true
      //unique: true
    },
    status: Number,
    created_time: {
      type: Date,
      default: Helper.GetCurrentDate()
    },
    modified_time: {
      type: Date,
      default: Helper.GetCurrentDate()
    },
    deleted: Number,
    route_img : {
      type : String,

    }
  },
  { collection: "specialities" }
);

module.exports = specialitySchema;
