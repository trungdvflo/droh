/**
 * Created by Admin on 4/27/2017.
 */
try {
  var Helper = require("../helper/helper");
  var OHHelper = require("../helper/oh_card");
  var logger = require("../helper/logger");
  var logModel = {
    funcName: "",
    fileName: "paraclinical",
    type: "model"
  };
  var logObj = "";
  var mongoose = require("mongoose");
  var Schema = mongoose.Schema;
  var paraclinicalSchema = new Schema(
    {
      doctor: {
        type: Schema.Types.ObjectId,
        ref: "user"
      },
      patient: {
        type: Schema.Types.ObjectId,
        ref: "user"
      },
      seq: Number,
      code: {
        type: String,
        //required : true,
        uppercase: true,
        trim: true
        //unique: true
      },
      services: [
        new Schema({
          type: {
            type: String,
            enum: ["primary", "option"],
            default: "primary"
          },
          service_id: Number,
          code: String,
          code_insurance: String,
          payment_type: String,
          item_type: String,
          vi_name: String,
          en_name: String,
          origin_price: Number,
          his_price : Number,
          normal_price: Number,
          insurance_price: Number,
          insurance_name: String,
          service_group_id: Number,
          vi_group_name: String,
          en_group_name: String,
          status_pac: Number,
          pac_id: String,
          pac_result: {},
          discounted: {
            type: Boolean,
            default: false
          },
          discount: {
            type: Number,
            default: 0
          },
          payment_price: {
            type: Number,
            default: 0
          },
          status_his: {
            type: String,
            enum: ["pending", "complete"]
          },
          his_conclude: {}
        })
      ],
      list_services: [
        new Schema({
          type: {
            type: String,
            enum: ["primary", "option"],
            default: "primary"
          },
          service_id: Number,
          code: String,
          code_insurance: String,
          payment_type: String,
          item_type: String,
          vi_name: String,
          en_name: String,
          origin_price: Number,
          his_price : Number,
          normal_price: Number,
          insurance_price: Number,
          insurance_name: String,
          service_group_id: Number,
          vi_group_name: String,
          en_group_name: String,
          status_pac: Number,
          pac_id: String,
          pac_result: {},
          discounted: {
            type: Boolean,
            default: false
          },
          discount: {
            type: Number,
            default: 0
          },
          payment_price: {
            type: Number,
            default: 0
          },
          status_his: {
            type: String,
            enum: ["pending", "complete"]
          },
          his_conclude: {}
        })
      ],
      total: Number,
      total_credit: Number,
      money_per_credit: Number,
      note: String,
      diagnose: String,
      status: { type: Number, default: 1 },
      simple_code: String,
      appointment_date: {
        type: Date
      },
      room: {
        type: Schema.Types.ObjectId,
        ref: "room-list"
      },
      call_history: {
        type: Schema.Types.ObjectId,
        ref: "call_history"
      },
      payment_type: {
        type: Number
      },
      hasPaidInvoice: {
        type: Boolean,
        default: false
      },
      invoice: {
        type: Schema.Types.ObjectId
      },
      created_time: { type: Date, default: Date.now },
      modified_time: { type: Date, default: Date.now },
      deleted: Number,
      categoryType: {
        type: String,
        enum: ["examination", "normal", "out_hospital"],
        default: "normal"
      },
      order: {
        type: Schema.Types.ObjectId
      },
      paraclinical_status: {
        type: String,
        enum: ["draft", "wait_regis", "registed", "cancel", "refund", "done"],
        default: "draft"
      },
      payment: {
        type: String,
        enum: ["prepay", "postpaid"]
      },
      type: {
        type: String,
        enum: ["primary", "option"],
        default: "primary"
      },
      cancel_by: {
        type: String,
        enum: ["user", "droh", "his"]
      },
      profile: {
        type: Schema.Types.ObjectId
      },
      resend_edit_data: {
        type: Boolean,
        default: false
      },
      // ID service discount for examination
      promotion_examination: {
        type: Schema.Types.ObjectId
      },
      discount: {
        type: Number,
        default: 0
      },
      description: {
        type: String,
        default: ""
      },
      conclusion: {
        type: String,
        default: ""
      },
      update: [
        {
          update_by: {
            type: Schema.Types.ObjectId
          },
          time: {
            type: Date,
            default: Date.now()
          }
        }
      ],
      registerAgain: Boolean,
      source: {
        type: String,
        enum: ["ung_buou", "nhi_dong", "hong_duc","drkhoa"],
        default: "hong_duc"
      },
      pac_result_v2 : {},
      is_sync_by : { 
        type : String,
        enum: ["hong_duc", "dr_khoa"]
      },
      his_created_time: Date,
      send_patient: Boolean,
      is_active: {
        type: Boolean,
        default: true
      },
      version : { type : Number , default : 1}, // new flow if last version is 2 
      create_from : { type : String , enum : ['droh_api'] , default : 'droh_api'}
    },
    {
      collection: "paraclinical"
    }
  );

  var InvoiceModel = mongoose.model("Invoice", require("./invoice"));
  var createInvoiceParaclinical = function(paraclinicalId, paraclinicalModel) {
    return new Promise(function(resolve, reject) {
      paraclinicalModel
        .findOne({
          _id: paraclinicalId
        })
        .then(function(paraclinical) {
          if (!paraclinical) {
            reject(new Error("paraclinical not found id", paraclinicalId));
            return;
          }

          var newInvoice = new InvoiceModel();
          newInvoice.invoiceType = "paraclinical";
          newInvoice.paraclinical = paraclinical._id;
          newInvoice.cashType = "out";
          newInvoice.payment = "prepay";
          newInvoice.creator = newInvoice.user = paraclinical.patient;
          newInvoice.originMoney = newInvoice.totalMoney = paraclinical.total;
          newInvoice.originCredit = newInvoice.totalCredit =
            paraclinical.total_credit;
          InvoiceModel.create(newInvoice)
            .then(function(result) {
              resolve(result);
            })
            .catch(function(err) {
              throw err;
            });
        });
    });
  };

  paraclinicalSchema.pre("save", function(next) {
    var self = this;
    if (self.isNew && !self.registerAgain) {
      if (self.services && self.services.length > 0) {
        self.services[0].discount = self.services[0].discount || 0;
        self.services[0].payment_price =
          self.services[0].normal_price - self.services[0].discount;
      }
    }
    next();
  });

  paraclinicalSchema.pre("save", function(next) {
    var self = this;
    if (self.isNew) {
      console.log("self simple code ", self.simple_code);
      var newStatus = ChangeOldStatusToNew(self.status);
      if (newStatus) self.paraclinical_status = newStatus;
      console.log("self id === ", self._id);
      if (self._id && self.services && self.services.length > 0) {
        self.services[0]._id = self._id;
      }

      if (!self.registerAgain) self.wasNew = true;
    }
    next();
  });

  paraclinicalSchema.pre("save", async function(next) {
    try {
      var self = this;
      if (self.isNew) {
        var collectionName = "paraclinical";
        var code = Helper.FormatCode(collectionName);
        var result = await OHHelper.GenCodeBySeqWithPromise(
          collectionName,
          "seq",
          code + ""
        );
        if (result) {
          self.code = result.code;
          self.seq = result.seq;
        }
        next();
      } else next();
    } catch (ex) {
      console.log(ex);
      next(ex);
    }
  });

  paraclinicalSchema.pre("update", function(next) {
    var self = this;
    var setCond = self._update["$set"];
    if (setCond.status) {
      var newStatus = ChangeOldStatusToNew(setCond.status);
      if (newStatus) self._update["$set"].paraclinical_status = newStatus;
      if (setCond.status == 5)
        // Done
        self._update["$set"].resend_edit_data = true;
    }

    if (setCond.paraclinical_status) {
      var newStatus = ChangeNewStatusToOld(setCond.paraclinical_status);
      if (newStatus) self._update["$set"].status = newStatus;
    }

    if (setCond.payment_type == 2) {
      self._update["$set"].payment = "prepay";
    } else if (setCond.payment_type == 1) {
      self._update["$set"].payment = "postpaid";
    }

    next();
  });

  paraclinicalSchema.pre("findOneAndUpdate", function(next) {
    var self = this;
    var setCond = self._update["$set"];
    if (setCond.status) {
      var newStatus = ChangeOldStatusToNew(setCond.status);
      if (newStatus) self._update["$set"].paraclinical_status = newStatus;
    }

    if (setCond.paraclinical_status) {
      var newStatus = ChangeNewStatusToOld(setCond.paraclinical_status);
      if (newStatus) self._update["$set"].status = newStatus;
    }

    if (setCond.payment_type == 1) {
      self._update["$set"].payment = "prepay";
    } else if (setCond.payment_type == 2) {
      self._update["$set"].payment = "postpaid";
    }

    next();
  });

  paraclinicalSchema.pre("update", function(next) {
    var self = this;
    var setCond = self._update["$set"];
    var conditions = self._conditions;
    console.log("setCond,conditions ", setCond, conditions);
    if (conditions._id && setCond.status) {
      self.model
        .findOne({
          _id: conditions._id
        })
        .then(function(paraclinical) {
          console.log("paraclinical ", paraclinical);
          if (
            paraclinical &&
            (!paraclinical.categoryType ||
              (paraclinical.categoryType != "examination" && paraclinical.categoryType != "request_paraclinical"))
          ) {
            if (setCond.status == 2 && paraclinical.status < 2) {
              self.preData = paraclinical;
              self._id = paraclinical._id;
              self.paid = true;
              self.invoice = paraclinical.invoice;
            }

            if (setCond.status == 3 && paraclinical.status < 2) {
              self.preData = paraclinical;
              self._id = paraclinical._id;
              self.changePostPaid = true;
              self.invoice = paraclinical.invoice;
            }

            if (setCond.status == 4 && paraclinical.status < 4) {
              self.preData = paraclinical;
              self._id = paraclinical._id;
              self.updatePostPaidDone = true;
              self.invoice = paraclinical.invoice;
            }
          }

          next();
        })
        .catch(function(err) {
          console.log(err);
          next(err);
        });
    } else {
      next();
    }
  });

  paraclinicalSchema.post("save", function(doc, next) {
    var self = this;
    if (!self.registerAgain && self.wasNew && doc.categoryType == "normal") {
      // createInvoiceParaclinical(doc._id, doc.constructor).then(function(
      //   invoice
      // ) {
      //   doc.constructor
      //     .update(
      //       {
      //         _id: doc._id
      //       },
      //       {
      //         $set: {
      //           invoice: invoice._id
      //         }
      //       }
      //     )
      //     .then(function(result) {})
      //     .catch(function(err) {
      //       console.log(err);
      //     });

      //   next();
      // });
      next();
    } else {
      next();
    }
  });

  paraclinicalSchema.post("update", function(doc, next) {
    var InvoiceService = require("../service/invoice");
    var self = this;
    console.log(
      "self.paid,self.invoice,self._id",
      self.paid,
      self.invoice,
      self._id
    );
    if (self.paid) {
      if (self.invoice) {
        InvoiceService.PaymentInvoice(self.invoice)
          .then(function(result) {
            next();
          })
          .catch(function(err) {
            next(err);
          });
      } else {
        createInvoiceParaclinical(self._id, self.model).then(function(invoice) {
          doc.constructor
            .update(
              {
                _id: self._id
              },
              {
                $set: {
                  invoice: invoice._id
                }
              }
            )
            .then(function(result) {})
            .catch(function(err) {
              console.log(err);
            });

          InvoiceService.PaymentInvoice(self.invoice)
            .then(function(result) {
              next();
            })
            .catch(function(err) {
              next(err);
            });
        });
      }
    } else if (self.changePostPaid) {
      InvoiceModel.update(
        {
          _id: self.invoice
        },
        {
          $set: {
            payment: "postpaid"
          }
        }
      ).then(function(result) {
        InvoiceService.CheckPromotionAndFindPromotionInfo(self.invoice).then(
          async function(result) {
            console.log(result);
            var invoice = await InvoiceModel.findById(self.invoice);
          }
        );
      });
      next();
    } else if (self.updatePostPaidDone) {
      InvoiceModel.update(
        {
          _id: self.invoice
        },
        {
          $set: {
            status: "paid",
            hisPaid: true
          }
        }
      ).then(function(result) {
        console.log("result ", result);
      });
      next();
    } else {
      next();
    }
  });

  module.exports = paraclinicalSchema;

  function ChangeOldStatusToNew(status) {
    if (status == 1) {
      return "draft";
    }

    if (status == 2) {
      return "wait_regis";
    }

    if (status == 3) {
      return "wait_regis";
    }

    if (status == 4) {
      return "registed";
    }

    if (status == 5) {
      return "done";
    }

    return false;
  }

  function ChangeNewStatusToOld(status, paymentType) {
    if (status == "draft") {
      return 1;
    }

    if (status == "wait_regis" && paymentType == 1) {
      return 2;
    }

    if (status == "wait_regis" && paymentType == 2) {
      return 3;
    }

    if (status == "registed") {
      return 4;
    }

    if (status == "done") {
      return 5;
    }

    if (status == "cancel") {
      return 6;
    }

    if (status == "refund") {
      return 7;
    }

    return false;
  }
} catch (ex) {
  Helper.ConsoleLog(ex);
}
