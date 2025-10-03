/**
 * @name promotion
 * @param type normal or auto
 * @param content 
 * @param title required for promotion
 * @param start date
 * @param end date
 * @param promotionCodes object code, primary is  status used
 * @param options 'one for all': each code is used more allow counts   . 'only one' : Each code is only used once
 * @param target is allowed to use
 * @param discountType option discount allow percent or amount
 * @param discount
 */

var mongoose = require('mongoose');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
    funcName : "",
    fileName : "promotion",
    type : "model"
}
var logObj = "";

var Schema = mongoose.Schema;

const PromotionSchema = new Schema({
    type: {
        type: String,
        enum: ['auto', 'normal'],
        required: true
    },
    options: {
        type: String,
        enum: ['one for all', 'only one'],
        required: true
    },
    count: {
        type: Number,
        min: 0,
        max: 20000,
        default: 0,
        required: () => {
            return this.options === 'one for all' ? true : false
        }
    },
    content: String,
    title: {
        type: String,
        required: true
    },
    start: {
        type: Date,
        required: true
    },
    end: {
        type: Date
    },
    active: {
        type: Boolean,
        required: true,
        default: true
    },
    target: {
        // target used todo
    },
    promotionCodes: [
        {
            code: String,
            primary: {
                type: Boolean,
                default: false
            }
        }
    ],
    serviceType : {
        type : String,
        enum : [ 'video' , 'chat' ,'appointment' ,'service' ]
    },
    serviceId: {
        type: Schema.Types.ObjectId,
        required: () => {
            if(this.serviceType == 'video' || this.serviceType == 'chat'){
                return false;
            }

            return true;
        }
    },
    newPrice: {
        type: Number,
        required: true
    },
    action : {
        type: String,
        enum: ['voucher', 'discount'],
        required: true
    },
    discountType: {
        type: String,
        enum: ['percent', 'amount'],
        required: ()=>{
            return this.action === 'discount' ? true : false;
        }
    },
    discount: {
        type: String,  // example 100.0000 vnd or 20%,
        required: ()=>{
            return this.action === 'discount' ? true : false;
        }
    },
    createdById: {
        type: Schema.Types.ObjectId,
        required: true
    },
    created_time: {
        type: Date,
        default: Date.now,
        required: true
    },
    update: [
        {
            time: Date,
            user: Schema.Types.ObjectId
        }
    ],
    delete: {
        type: Boolean,
        default: false
    }
}, { versionKey: false });

var PromotionModel = mongoose.model("promotion", PromotionSchema, "promotions");

module.exports = {
    Model : PromotionModel
};