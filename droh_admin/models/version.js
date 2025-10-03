// models/VersionModel
var mongoose = require('mongoose');
var request = require('request');
var db = require("./db");
var Config = require('../config/config.json');
var Helper = require('../helper/helper');

var Schema = mongoose.Schema;
var table = new Schema({
    notification_message: String,
    cash_info: String,
    pac_server: Object,
    his_server: Object,
    drfitness: Object,
    versions: Object,
    created_time: Date,
    modified_time: Date
});

table.pre('save',function(next){
    console.log("pre save ");
    var sef = this;
    if (!sef.isNew) {
        sef.modified_time = new Date();
    }else{
        sef.wasNew = sel.isNew;
    }

    next()
})

table.post('save',function(doc){
    console.log("post save ")
    if(doc.wasNew){
        Helper.RequestInternalToken(function(err,token){
            if (err){
                console.log(err);
                return;
            }
    
            if(token){
                var droh_api = Config.droh_api;
                var route = "/config/reload";
                var url = droh_api + route;
                var header = {
                    internal_token : token
                }
                request({
                    url : url,
                    headers : header,
                },function(err,res,body){
                    if(err){
                        console.log(err);
                        return;
                    }
    
                    console.log("body ",body);
                })
            }
        })
    }
})


table.post('update',function(doc){
    console.log("post update ");
    Helper.RequestInternalToken(function(err,token){
        if (err){
            console.log(err);
            return;
        }

        if(token){
            var droh_api = Config.droh_api;
            var route = "/config/reload";
            var url = droh_api + route;
            var header = {
                internal_token : token
            }
            request({
                url : url,
                headers : header,
            },function(err,res,body){
                if(err){
                    console.log(err);
                    return;
                }

                console.log("body ",body);
            })
        }
    })
});

table.post('findOneAndUpdate',function(doc){
    console.log("findOneAndUpdate ");
    Helper.RequestInternalToken(function(err,token){
        if (err){
            console.log(err);
            return;
        }

        if(token){
            var droh_api = Config.droh_api;
            var route = "/config/reload";
            var url = droh_api + route;
            var header = {
                internal_token : token
            }
            request({
                url : url,
                headers : header,
            },function(err,res,body){
                if(err){
                    console.log(err);
                    return;
                }

                console.log("body ",body);
            })
        }else{
            console.log("token is null !!!!");
        }
    })
});

//db.modifyParams(table);
var mainModel = mongoose.model('versionModel', table, "config");

module.exports = {
    Model : mainModel,
    removeAttr: function (data, callback) {
        db.updateAttr(mainModel, {}, { $pull: { versions:  data }}, callback);
    },
    addAttr: function (data, callback) {
        db.updateAttr(mainModel, {}, { $push: { versions: data }}, callback);
    },
    updateAttr: function (findObj, updateObj, callback) {
        return db.updateAttr(mainModel, {}, { $pull: { versions:  findObj }}, function(){
            db.updateAttr(mainModel, {}, { $push: { versions: updateObj }}, callback);
        });
    },
    getItem: function (data, callback) {
        db.findItem(mainModel, data, callback);
    },
    search: function (data, callback) {
        this.getItem(data, callback);
    },
    get: function (data, callback) {
        db.findItem(mainModel, { $query: data, $orderby: {"versions.$.app_code" : 1 } }, callback);
    }
}