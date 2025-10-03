var Helper = require("../helper/helper");
var logger = require("../helper/logger");
var logModel = {
  funcName: "",
  fileName: "profile",
  type: "model"
};
var logObj = "";
var mongoose = require("mongoose");
var Schema = mongoose.Schema;
var profileSchema = new Schema({
  active: {
    type: Boolean,
    default: true
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: "user"
  },
  sex: {
    type: String,
    enum: ["male", "female"]
  },
  birthday: {
    type: Date
  },
  first_name: {
    type: String,
    default: ""
  },
  last_name: {
    type: String,
    default: ""
  },
  names: [],
  phones: [],
  location: {
    province: {
      type: Object
    },
    district: {
      type: Object
    },
    ward: {
      type: Object
    },
    address: {
      type: String,
      default: ""
    }
  },
  his_profile: {
    patient_code: {
      type: String
    },
    phone: {
      type: String,
      default: ""
    },
    birthday: {
      type: String,
      default: ""
    },
    identity_num: {
      type: String,
      default: ""
    },
    sex: {
      type: String,
      default: ""
    },
    name: {
      type: String
    },
    modified_time: {
      type: Date,
      default: Date.now()
    }
  },
  created_time: {
    type: Date,
    default: Date.now
  },
  num_insurance: {
    type: String
  },
  modified_time: {
    type: Date,
    default: Date.now
  },
  relationship: {
    type: String,
    enum: [
      "owner",
      "husband",
      "wife",
      "mother",
      "father",
      "son",
      "daughter",
      "sister",
      "younger_sister",
      "brother",
      "younger_brother",
      "grandmother",
      "grandfather",
      "uncle",
      "aunt",
      "other"
    ]
  },
  gurdian_name: { type: String },
  deleted: {
    type: Boolean,
    default: false
  },
  name: {
    type: String,
    default: ""
  },
  phone: {
    type: String,
    default: false
  },
  ung_buou: {
    patient_code: {
      type: String
    },
    phone: {
      type: String,
      default: ""
    },
    birthday: {
      type: String,
      default: ""
    },
    identity_num: {
      type: String,
      default: ""
    },
    sex: {
      type: String,
      default: ""
    },
    name: {
      type: String
    },
    modified_time: {
      type: Date,
      default: Date.now()
    }
  },
  nhi_dong: {
    patient_code: {
      type: String
    },
    phone: {
      type: String,
      default: ""
    },
    birthday: {
      type: String,
      default: ""
    },
    identity_num: {
      type: String,
      default: ""
    },
    sex: {
      type: String,
      default: ""
    },
    name: {
      type: String
    },
    modified_time: {
      type: Date,
      default: Date.now()
    }
  },
  drkhoa: {
    patient_code: {
      type: String
    },
    phone: {
      type: String,
      default: ""
    },
    birthday: {
      type: String,
      default: ""
    },
    identity_num: {
      type: String,
      default: ""
    },
    sex: {
      type: String,
      default: ""
    },
    name: {
      type: String
    },
    modified_time: {
      type: Date,
      default: Date.now()
    }
  },
  identity_num: {
    type: String
  },
  seq: { type: Number },
  code: { type: String },
  view_benh_an_dt: {
    hong_duc: {
      ignore_num: Number,
      is_view: Boolean
    }
  }
});
var Helper = require("../helper/helper");
var OHHelper = require("../helper/oh_card");

profileSchema.pre("update", function(next) {
  var self = this;
  var setCond = self._update["$set"];
  if (setCond && setCond.birthday)
    setCond.birthday = CheckValidDate(setCond.birthday);

  self._update["$set"] = setCond;
  next();
});

profileSchema.pre("save", function(next) {
  var self = this;
  if (self.isNew) {
    self.constructor
      .findOne({
        user: self.user,
        first_name: self.first_name,
        last_name: self.last_name,
        relationship: self.relationship,
        sex: self.sex,
        birthday: self.birthday,
        deleted: { $ne: true },
        active: true
      })
      .then(suc => {
        if (suc && suc._id) {
          console.log("same profile");
          return next(new Error("same profile"));
        } else {
          var collectionName = "profiles";

          var code = "";
          var symbol = "";
          code = Helper.FormatCode(collectionName);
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
        }
      });
  } else {
    next();
  }
});

profileSchema.pre("save", function(next) {
  var self = this;
  if (self && self.birthday) self.birthday = CheckValidDate(self.birthday);
  next();
});

profileSchema.pre("findOneAndUpdate", function(next) {
  var self = this;
  if (self && self.birthday) self.birthday = CheckValidDate(self.birthday);
  next();
});

function CheckValidDate(dateInput) {
  console.log("CheckValidDate ");
  try {
    var time = new Date(dateInput);
    //console.log("time =1=", time);
    //console.log(parseInt(time.getFullYear()),parseInt(time.getHours()))
    // if (
    //   time &&
    //   parseInt(time.getFullYear()) < 1971 &&
    //   parseInt(time.getHours()) < 24
    // ) {
    //   //console.log('reformat ',time);
    //   time = new Date(time.setHours(0));
    // }
    if(parseInt(time.getFullYear()) < 1975){
      time = new Date(time.setHours(7));
    }

    //console.log("time =2=", time.toISOString());
    return time.toISOString();
  } catch (ex) {
    console.error(ex);
  }
  return dateInput;
}

module.exports = profileSchema;
