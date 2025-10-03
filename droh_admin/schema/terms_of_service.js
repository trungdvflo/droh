var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var termSchema = Schema({
    deviceId : {
        type : String,
        require : true
    },
    username : {
        type : String,
        require : true,
        unique : true
    },
    created_time : {
        type : Date,
        default : Date.now()
    },    
    modified_time : {
        type : Date,
        default : Date.now
    }
},{ collection : "terms_of_service" })

module.exports = termSchema;

