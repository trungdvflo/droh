'use strict';


var db = {};
var fs = require('fs');
var path = require('path');
var mongoose = require('mongoose');
var basename = path.basename(module.filename);
var Helper = require('../helper/helper');
var OHHelper = require('../helper/oh_card');
var moment = require('moment');
//mPromise mongoose exec .then
mongoose.Promise = require('bluebird');

fs
    .readdirSync(__dirname)
    .filter(file => {
        return (file.indexOf('.') !== 0) && (file !== basename) && (file.slice(-3) === '.js');
    })
    .forEach(file => {
        //console.log("file name ", file);
        try {
            var schema = require('./' + file);
            //console.log(schema)
            if (schema){
                schema.pre("save", function (next) {
                    var self = this;
                    self.modified_time = new Date();
                    var collectionName = null;
                    if (self.schema.options || self.schema.options.collection) {
                        collectionName = self.schema.options.collection;
                    }
                    if (!self.isNew) {
                        //next();
                        return next();
                    } else {
                        self.wasNew = true;
                        if (self.seq && self.code) {
                            return next();
                        }
    
                        if (!collectionName) {
                            return next();
                        }
                        var code = "";
                        var symbol = ""
                        if (collectionName == 'invoices' && self.invoiceType){
                            let listRefund = [
                                "refund_prescription",
                                "refund_appointment",
                                "refund_paraclinical",
                                "refund_service",
                                "refund_other",
                                "refund_schedule_appointment"
                            ]
    
                            if (listRefund.indexOf(self.invoiceType) > -1){
                                code = `PC-${moment().format('DDMMYYYY')}-`
                            }else {
                                code = Helper.FormatCode(collectionName);
                            }
                        }else {
                            code = Helper.FormatCode(collectionName);
                        }
                      
                        OHHelper.GenCodeBySeq(collectionName, 'seq', code +  symbol, function (err, result) {
                            if (err) {
                                console.log("error ", err);
                                next(err);
                                return;
                            }
    
                            console.log("result ", result);
                            if (result) {
                                self.code = result.code;
                                self.seq = result.seq;
                                next();
                            } else {
                                var error = new Error('Gen code error');
                                next(error);
                            }
    
                        })
    
    
                    }
    
                    //next();
                })

                schema.pre('update',function(){
                    try{
                        let self = this;
                        if (self ){
                            self.update({},{ $set : {modified_time : new Date()} })
                        }
                    }catch(ex){
                        console.error(ex)
                    }
                  
                })

                schema.pre('findOneAndUpdate',function(){
                    try{
                        let self = this;
                        if (self ){
                            self.update({},{ $set : {modified_time : new Date()} })
                        }
                    }catch(ex){
                        console.error(ex)
                    }
                  
                })

                schema.pre('findByIdAndUpdate',function(){
                    try{
                        let self = this;
                        if (self ){
                            self.update({},{ $set : {modified_time : new Date()} })
                        }
                    }catch(ex){
                        console.error(ex)
                    }
                  
                })


            }
         

            db[file.substr(0, file.indexOf('.'))] = mongoose.model(file.substr(0, file.indexOf('.')), schema);
            if (file.substr(0, file.indexOf('.')) == "user") {
                //Helper.ScriptAutoGenCode(db[file.substr(0, file.indexOf('.'))])
            }
        } catch (ex) {
            console.log(ex)
        }
    });



module.exports = db;