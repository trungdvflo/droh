/**
 * Created by Admin on 6/19/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema =  mongoose.Schema;
var viewBenhAnSchema = new Schema({
    patient_code: String,
    user : {
        type : Schema.Types.ObjectId,
        ref : 'user'
    },
    ignore_num: Number,
    is_view: Boolean,
    created_time : {
        type : Date,
        default : Date.now
    },
    modified_time : {
        type : Date,
        default : Date.now
    },
    source: {
        type: String,
        enum: ["hong_duc", "drkhoa", "nhi_dong", "ung_buou"]
    },
    sex: {
        type: String,
        enum: ["male", "female"]
    },
    birthday: {
        type: Date
    },
    name: {
        type: String
    },
    phone: {
      type: String,
      default: ""
    },
    his_profile: {},
    is_approved: {
        status: {
            type: String,
            enum: ["ACCEPT", "REJECT", "REQUEST"],
            default: "REQUEST"
        },
        update: [{
            user: Schema.Types.ObjectId, 
            status: {
                type: String,
                enum: ["ACCEPT", "REJECT", "REQUEST"]
            }, 
            date_update: Date
        }]
    },
},{ collection : "view_benh_an_dt" })

viewBenhAnSchema.pre('save', async function(next) {
    var self = this;
    if (self.isNew) {
        return next();
    }
    if(!self.is_approved || !self.is_view) next();
    
    //If
    if(self.is_approved.status == "APPROVE"){
        self.is_view = true;
    }

    if(self.is_approved.status == "REJECT"){
        self.is_view = false;
    }

    if(self.is_view == true){
        self.is_approved.status == "APPROVE"
    }

    if(self.is_view == false ){
        self.is_approved.status == "REJECT"
    }

});

module.exports = viewBenhAnSchema;
