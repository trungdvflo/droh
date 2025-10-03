"use strict";

var db = {};
var fs = require("fs");
var path = require("path");
var mongoose = require("mongoose");
var basename = path.basename(module.filename);
var Helper = require("../helper/helper");
var OHHelper = require("../helper/oh_card");
var Connection = require("../connection");
var SchemaMiddleware = require("../helper/schema_middleware");
//mPromise mongoose exec .then
mongoose.Promise = require("bluebird");

const paymentDB = ["epay_payment", "epay_order_v2", "nganluong", "onepay"];

fs.readdirSync(__dirname)
  .filter(file => {
    return (
      file.indexOf(".") !== 0 && file !== basename && file.slice(-3) === ".js"
    );
  })
  .forEach(file => {
    //console.log("file name ", file);
    try {
      var schema = require("./" + file);
      //console.log(schema)
      // schema.pre("save", function(next) {
      //   var self = this;
      //   var collectionName = null;
      //   if (self.schema.options || self.schema.options.collection) {
      //     collectionName = self.schema.options.collection;
      //   }
      //   if (!self.isNew) {
      //     //next();
      //     return next();
      //   } else {
      //     self.wasNew = true;
      //     if (self.seq && self.code) {
      //       return next();
      //     }
      //   }
      // }

      //Middle ware
      SchemaMiddleware.pre(schema);

      //     var code = "";
      //     var symbol = "";

      //     if (collectionName == "invoices" && self.invoiceType) {
      //       let listRefund = [
      //         "refund_prescription",
      //         "refund_appointment",
      //         "refund_paraclinical",
      //         "refund_service",
      //         "refund_other",
      //         "refund_schedule_appointment"
      //       ];

      //       if (listRefund.indexOf(self.invoiceType) > -1) {
      //         code = `PC-${moment().format("DDMMYYYY")}-`;
      //       } else {
      //         code = Helper.FormatCode(collectionName);
      //       }
      //     } else {
      //       code = Helper.FormatCode(collectionName);
      //     }

      //     if (collectionName != "firebase_token") {
      //       OHHelper.GenCodeBySeq(collectionName, "seq", code + "", function(
      //         err,
      //         result
      //       ) {
      //         if (err) {
      //           console.log("error ", err);
      //           next(err);
      //           return;
      //         }

      //         console.log("result ", result);
      //         if (result) {
      //           self.code = result.code;
      //           self.seq = result.seq;
      //           next();
      //         } else {
      //           var error = new Error("Gen code error");
      //           next(error);
      //         }
      //       });
      //     } else {
      //       next();
      //     }
      //   }

      //   //next();
      // });
      if (paymentDB.indexOf(file.substr(0, file.indexOf("."))) >= 0) {
        db[file.substr(0, file.indexOf("."))] = Connection.epay.model(
          file.substr(0, file.indexOf(".")),
          schema
        );
      } else {
        db[file.substr(0, file.indexOf("."))] = mongoose.model(
          file.substr(0, file.indexOf(".")),
          schema
        );
      }
    } catch (ex) {
      console.log(ex);
    }
  });

module.exports = db;