/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require("../helper/helper");
var mongoose = require("mongoose");
var Schema = mongoose.Schema;
var healthServiceUserSchema = new Schema(
  {
    title: String,
    content: String,
    description: String,
    html: String,
    status: Number,
    limit: Number,
    price: Number,
    type: Number,
    provider: {
      name: String,
      address: String
    },
    service_img: {
      type: Schema.Types.ObjectId,
      ref: "image"
    },
    seq: Number,
    code: {
      type: String,
      //required : true,
      uppercase: true,
      trim: true
      //unique: true
    },
    banner: {
      type: Schema.Types.ObjectId,
      ref: "image"
    },
    group: {
      type: Schema.Types.ObjectId,
      ref: "group_health_service"
    },
    area: String,
    active_time: Date,
    expire_time: Date,
    created_time: Date,
    modified_time: Date,
    deleted: Number,
    categoryType: {
      type: String,
      enum: ["normal", "examination", "take_blood", "out_hospital"],
      default: "normal"
    },
    services: [
      new Schema(
        {
          type: {
            type: String,
            enum: ["primary", "option"],
            default: "option"
          },
          service_id: Number,
          code: String,
          code_insurance: String,
          payment_type: String,
          item_type: String,
          vi_name: String,
          en_name: String,
          origin_price: Number,
          normal_price: Number,
          insurance_price: Number,
          insurance_name: String,
          service_group_id: Number,
          vi_group_name: String,
          en_group_name: String
        },
        { _id: false }
      )
    ],
    originPrice: {
      type: Number,
      default: function() {
        return this.price;
      }
    },
    payment_only: {
      type: String,
      enum: ["all", "prepay", "postpaid"],
      default: "all"
    },
    show_type: {
      type: String,
      enum: ["all", "phone_list"]
    },
    phones: [{ type: String }],
    diagnose: {
      type: String,
      default: ""
    },
    action_req: {
      type: String,
      enum: ["none", "select_all"],
      default: "none"
    },
    only : {
        type : String,
        enum : ['male','female','child','all'],
        default : 'all'
    }
  },
  { collection: "health_service" }
);

healthServiceUserSchema.index({
  deleted: 1,
  status: 1,
  created_time: 1,
  group: 1,
  show_type: 1,
  phones: 1
});

module.exports = healthServiceUserSchema;
