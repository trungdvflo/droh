"use strict";
var Helper = require("./helper");
var OHHelper = require("./oh_card");

module.exports = {
	pre: (schema) => {
		//console.log("file name ", file);
	    try {
	      //console.log(schema)
	      	schema.pre("save", function(next) {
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
	          var symbol = "";

	          if (collectionName == "invoices" && self.invoiceType) {
	            let listRefund = [
	              "refund_prescription",
	              "refund_appointment",
	              "refund_paraclinical",
	              "refund_service",
	              "refund_other",
	              "refund_schedule_appointment"
	            ];

	            if (listRefund.indexOf(self.invoiceType) > -1) {
	              code = `PC-${moment().format("DDMMYYYY")}-`;
	            } else {
	              code = Helper.FormatCode(collectionName);
	            }
	          } else {
	            code = Helper.FormatCode(collectionName);
	          }

	          if (collectionName != "firebase_token") {
	            OHHelper.GenCodeBySeq(collectionName, "seq", code + "", function(
	              err,
	              result
	            ) {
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
	                var error = new Error("Gen code error");
	                next(error);
	              }
	            });
	          } else {
	            next();
	          }
	        }

	        //next();
	      });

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

	    } catch (ex) {
	      console.log(ex);
	    }
	}
};