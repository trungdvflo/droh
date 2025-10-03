import mongoose from 'mongoose';
import Connection from '../connection';
import * as fs from 'fs';
import Helper from '../util/helper'

const Schema = mongoose.Schema;

const errorSchema = new Schema({
    code : {
        type : String,
        required : true,
        unique : true
    },
    lang :{
        type :[
            {
                key : String,
                description : String
            }
        ],
        enum : "language"
    } ,
    created_time : {
        type : Date,
        default : new Date
    },
    modified_time : {
        type : Date,
        default : new Date   
    },
    deleted : {
        type : Number,
        default : 0
    }
},{ versionKey : false, collection : "error_codes" })

errorSchema.index({
    code : 1,
    code : "text",
    description : "text"
},{ unique : true });
const ErrorModel  = Connection.main.model("ErrorCode",errorSchema,"error_codes");
const language = "en";

export default {
    Model : ErrorModel,
    GetList : async (condition,limit,skip,sort,options) =>{
        const query = Helper.DefaultQuery(condition,limit,skip,sort,options);
        condition = query.condition;
        limit = query.limit;
        skip = query.skip;
        sort = query.sort;
        options = query.options;
        
        return await ErrorModel.find(condition)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec();
    },
    FindById : async (id) =>{
        return await ErrorModel.findById(id).exec();
    },
    WriteFileErrorFromDatabase : async ()=>{
        const data = await ErrorModel.find().sort({ code : 1 }).exec();
        fs.writeFileSync(global.appRoot +"/error/error", JSON.stringify(data),"utf8");
        //errorContent = fs.readFileSync(global.appRoot +"/error/error.json");
        return;
    },
    GetErrorByCode :async (code) => {
        console.log("GetErrorByCode");
        try{
            let content = fs.readFileSync(global.appRoot +"/error/error");
            const errorContent = JSON.parse(content);
            console.log("Get Code: " + code);
            for (let i = 0;i < errorContent.length;i++) {
                let item = errorContent[i];
                if(item.code == code){
                    for (var j =0; j <  item.lang.length;j++) {
                        const lang = item.lang[j];
                        if (language == lang.key){
                            return {
                                code : item.code,
                                description : lang.description
                            }
                        }
                    }
                }
            }
   
        }catch(ex){
            throw ex;
        }
        return false;
    } 

}