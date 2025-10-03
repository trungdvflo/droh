var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var scheduleDonateSchema = new Schema({
    title : { type : String ,default : "" }, //Ext : "Quyen gop OH",
    type : { type : String , enum : ['day','week','month','quater','year'] },
    user : { type : Schema.Types.ObjectId },
    active : { type : Boolean , default : false },
    deleted : { type : Boolean, default : false },  
    created_time : { type : Date , default : Date.now },
    modified_time : { type : Date , default : Date.now },
    update : [
        {
            time : { type : Date  },
            updateBy : { type : Schema.Types.ObjectId }
        }
    ],
    // info donate 
    event : { type : Schema.Types.ObjectId },
    currency : { type : String , enum : ['droh_credit','droh_point'] },
    account_foundation : { type : Schema.Types.ObjectId },
    amount : { type : Number },
    donate : [
        {
            time : { type : Date  },
            amount : { type : Number },
            currency : { type : String , enum : ['droh_credit' , 'droh_point'] }
        }
    ],
    donate_all : { type : Boolean, default : false },
    nickname : { type : String }
},{ collection : 'schedules_donate' });

module.exports = mongoose.model('ScheduleDonate',scheduleDonateSchema);