/**
 * Created by Admin on 5/29/2017.
 */
var Helper = require('../helper/helper');
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var medicalRecordSchema = new Schema({
    user : {
        type : Schema.Types.ObjectId,
        ref : 'user'
    },
    description : String,
    status : Number,
    date_of_appear : Number,
    symptom : [{ type : Schema.Types.ObjectId, ref : "symptom"} ],
    symptom_other : {
        type : String,
        default : ""
    },
    seq : Number,
    code : {
        type : String,
        //required : true,
        uppercase : true,
        trim : true,
        //unique: true
    },
    icd_codes : [{ type : String }],
    allergies: [{ type : String }],
    medications : [ new Schema({
        drug : String,
        value : Number
    })],
    created_time : Date,
    modified_time : Date,
    deleted : Number
},{ collection : 'medical_records' })

module.exports = medicalRecordSchema;