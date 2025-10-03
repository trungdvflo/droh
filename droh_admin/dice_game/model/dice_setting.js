// var Config                     = require('./config');
// var {Helper, OhCard:OHHelper} = require(Config.helper);
var mongoose                   = require('mongoose');
var Schema                     =  mongoose.Schema;
var DiceSetting = new Schema({
    day : [{type: Schema.Types.ObjectId }],
    total_gift: {
        type: Number,
        required: true
    },
    rate_per_gamer: {
        type: Number,
        min: 0,
        max: 100,
        required: true
    },
    six_face: {
        face_one: {
            is_primary: Boolean,
            url: String,
            wish : {
                type : String,
                default : ""
            }
        },
        face_two: {
            is_primary: Boolean,
            url: String,
            wish : {
                type : String,
                default : ""
            }
        },
        face_three: {
            is_primary: Boolean,
            url: String,
            wish : {
                type : String,
                default : ""
            }
        },
        face_four: {
            is_primary: Boolean,
            url: String
        },
        face_five: {
            is_primary: Boolean,
            url: String,
            wish : {
                type : String,
                default : ""
            }
        },
        face_six: {
            is_primary: Boolean,
            url: String,
            wish : {
                type : String,
                default : ""
            }
        }
    },
    time_start: {
        type: Date,
        required: true,
    },
    time_end: {
        type: Date,
        requiredL: true,
    },
    created_time : {
        type : Date,
        default : new Date()
    },
    modified_time : {
        type : Date,
        default : new Date()
    },
    active : { type : Boolean , default : true }

},{ collection : 'dice_setting' });


module.exports = mongoose.model('dice_setting',DiceSetting);
