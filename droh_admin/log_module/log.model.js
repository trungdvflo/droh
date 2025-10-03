let mongoose = require('mongoose');
let Conenction = require('../connection')
var Schema = mongoose.Schema;
var logSche = new Schema({
    timestamp : { type : Date },
    level : { type : String },
    message : { type : String },
    meta: Object
}, { collection: 'log' });

module.exports = Conenction.log.model('Log',logSche)
