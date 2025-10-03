/**
 * Created by Admin on 5/19/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var healthServiceUserSchema = new Schema({
    title: String,
    content: String,
    description:String,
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
        trim: true,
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
    categoryType : {
        type : String,
        enum : ['normal','examination', 'take_blood', 'out_hospital'],
        default : 'normal'
    },
    services: [new Schema({
        type : {
            type : String,
            enum : ['primary','option'],
            default : 'primary'
        },
        service_id: Number,
        code: String,
        code_insurance: String,
        payment_type: String,
        item_type: String,
        vi_name: String,
        en_name: String,
        origin_price : Number,
        his_price : Number,
        normal_price: Number,
        insurance_price: Number,
        insurance_name: String,
        service_group_id: Number,
        vi_group_name: String,
        en_group_name: String,
        disabled : Number
    },{_id : false})],
    originPrice : {
        type : Number ,
        default: function(){
            return this.price
        }
    },
    payment_only : {
        type : String,
        enum : ['all', 'prepay', 'postpaid'],
        default : 'all'
    },
    only : {
        type : String,
        enum : ['male','female','child','all'],
        default : 'all'
    },
    action_req : {
        type : String,
        enum : ['none' ,'select_all'],
        default : 'none'
    },
    show_type : {
        type : String,
        enum : ['all','phone_list','group_user','web'],
        default : 'all'
    },
    phones : [{type : String}],
    diagnose : {
        type : String,
        default : ""
    },
    his_service_pack : { type : Boolean, default : false }, // if true is his service pack; and require his_service_pack_code : require;
    his_service_pack_code : { 
        // Require his service pack code if his_service_pack = true
        type : String,
        required : function(){
            return this.his_service_pack ? true : false
        }
    },
    group_user : { type : Schema.Types.ObjectId }, // Group user hien thi 
    warning : { type : Boolean }, // cảnh báo cần kiểm tra
    source: {
        type: String,
        enum: ["hong_duc", "ung_buou", "drkhoa"],
        default: 'hong_duc'
    }
}, { collection: 'health_service' })

module.exports = healthServiceUserSchema;

