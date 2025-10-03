// var Config                     = require('./config');
// var {Helper, OhCard:OHHelper} = require(Config.helper);
var mongoose                   = require('mongoose');
var Schema                     =  mongoose.Schema;
var DiceGiftSchema = new Schema({
    name : {
        type : String,
        required : true
    },
    description : {
        type : String,
        required : true
    },
    active: {
        type: Boolean,
        default: true
    },
    code: {
        type: String,
        uppercase: true,
        trim: true
    },
    image: {type: Schema.Types.ObjectId, ref: 'images'},
    seq: Number,
    type : {
        type : String,
        enum : [ 'NORMAL' , 'URBOX', 'PROMOTION'],
        default : 'NORMAL'
    },
    gift_codes:{
        type: [{code: String, isUsed: Boolean}],
        default: []
    },
    level:{
        type : String,
        enum : [ 'CHUOT_XAM', 'CHUOT_DONG', 'CHUOT_BAC', 'CHUOT_VANG', 'CHUOT_KIM_CUONG'],
        default : 'CHUOT_XAM',
    },
    promotion: {type: Schema.Types.ObjectId, ref: 'images'},
    created_time : {
        type : Date,
        default : new Date()
    },
    modified_time : {
        type : Date,
        default : new Date()
    }
},{ collection : 'dice_gift' });

var OHHelper = require("../../helper/oh_card");
DiceGiftSchema.pre('save', function(next) {
    var self = this;
    if (!self.isNew) {
        return next();
    }
    OHHelper.GenCodeBySeq("dice_gift", "seq", "G", function(err, result) {
        if (err) {
            console.log("OHHelper.GenCodeBySeq Error");
            next(err);
            return;
        }
        if (result) {
            self.code = result.code;
            self.seq = result.seq;
            next();
        } else {
            var error = new Error("Gen code error");
            next(error);
        }
    });
});

module.exports = mongoose.model('dice_gift',DiceGiftSchema);


