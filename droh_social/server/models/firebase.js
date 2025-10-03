import mongoose from 'mongoose';
import Connection from '../connection';
import Helper from '../util/helper'

const Schema = mongoose.Schema;

const firebaseSchema = new Schema({
    user : {
        type : Schema.Types.ObjectId
    },
    token : {
        type : String
    },
    os : {
        type : String
    },
    created_time : {
        type : Date
    },
    modified_time : {
        type : Date
    }
},{ collection : "firebase_token" })

const FirebaseModel = Connection.app.model("Firebase",firebaseSchema,"firebase_token");

export default {
    Model : FirebaseModel,
    GetList : async(condition,limit,skip,sort,options) => {
        const query = Helper.DefaultQuery(condition,limit,skip,sort,options);
        condition = query.condition;
        limit = query.limit;
        skip = query.skip;
        sort = query.sort;
        options = query.options;
        
        return await FirebaseModel.aggregate({ $match :condition })
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec();
    },
    FindById : async(id) =>{
        let firebases  = await FirebaseModel.aggregate()
        .match({_id : mongoose.Types.ObjectId(id)})
        .exec();

        let firebase = {}
        if (firebases.length > 0){
            firebase = firebases[0];
        }

        return firebase;

    },
    FindByUserID : async(userid) =>{
        return await FirebaseModel.findOne({ user : userid });
    }
}