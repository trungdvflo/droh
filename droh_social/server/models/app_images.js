import mongoose from 'mongoose';
import Connection from '../connection';
import Helper from '../util/helper'

const Schema = mongoose.Schema;

const appImageSchema = new Schema({
    type : Number,
    url : String,
    created_time : {
        type : Date,
        default : Date.now,
        required : true
    },
    modified_time : {
        type : Date,
        default : Date.now,
        required : true
    }
})

const AppImageModel = Connection.app.model("AppImages",appImageSchema,"images");
export default {
    Model : AppImageModel
}