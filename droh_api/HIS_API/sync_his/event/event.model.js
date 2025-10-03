let mongoose = require('mongoose');
let Schema = mongoose.Schema;
let eventSchema = new Schema({
    status : { 
        type : String,
        enum : ['wait_access' ,'done'],
        default : 'wait_access'
    },
    type : {
        type : String,
        enum : [ 
            'his_create_user',
            'check_para'
        ]
    },
    meta : {
        type : Object // Data send to event to access
    },
    created_time : { type : Date , default : Date.now },
    modified_time : { type : Date , default : Date.now }
},{ collection : 'events' })

module.exports = mongoose.model('Event',eventSchema)