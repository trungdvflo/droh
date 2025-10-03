var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var logModel = {
  funcName: '',
  fileName: 'profile',
  type: 'model'
};
var logObj = '';
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var profileSchema = new Schema(
  {
    active: {
      type: Boolean,
      default: true
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'user'
    },
    sex: {
      type: String,
      enum: ['male', 'female']
    },
    birthday: {
      type: Date
    },
    first_name: {
      type: String,
      default: ''
    },
    last_name: {
      type: String,
      default: ''
    },
    name: {
      type: String,
      default() {
        return this.last_name + ' ' + this.first_name;
      }
    },
    names: [],
    phones: Array,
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
        default: ''
      }
    },
    his_profile: {
      patient_code: {
        type: String
      },
      phone: {
        type: String,
        default: ''
      },
      birthday: {
        type: String,
        default: ''
      },
      identify_id: {
        type: String,
        default: ''
      },
      name: {
        type: String
      },
      modified_time: {
        type: Date
      }
    },
    created_time: {
      type: Date,
      default: Date.now
    },
    modified_time: {
      type: Date,
      default: Date.now
    },
    deleted: {
      type: Boolean,
      default: false
    },
    relationship: {
      type: String,
      enum: [
        'owner',
        'husband',
        'wife',
        'mother',
        'father',
        'son',
        'daughter',
        'sister',
        'younger_sister',
        'brother',
        'younger_brother',
        'grandmother',
        'grandfather',
        'uncle',
        'aunt',
        'other'
      ]
    },
    phone: {
      type: String,
      default: ''
    },
    num_insurance: { type: String },
    seq: { type: Number },
    code: { type: String },
    ung_buou: { type: Object },
    nhi_dong: { type: Object },
    view_benh_an_dt: {
      hong_duc: {
        ignore_num: Number,
        is_view: Boolean
      }
    },
    drkhoa: {
      patient_code: {
        type: String
      },
      phone: {
        type: String,
        default: ''
      },
      birthday: {
        type: String,
        default: ''
      },
      identify_id: {
        type: String,
        default: ''
      },
      name: {
        type: String
      },
      modified_time: {
        type: Date
      }
    }
  },
  { collection: 'profiles' }
);

profileSchema.index({
  user: 1,
  deleted: 1,
  active: 1
});

profileSchema.pre('update', function(next) {
  var self = this;
  var setCond = self._update['$set'];
  if (setCond && setCond.birthday) setCond.birthday = CheckValidDate(setCond.birthday);

  next();
});

profileSchema.pre('save', function(next) {
  var self = this;
  if (self && self.birthday) self.birthday = CheckValidDate(self.birthday);
  next();
});

profileSchema.pre('findOneAndUpdate', function(next) {
  var self = this;
  if (self && self.birthday) self.birthday = CheckValidDate(self.birthday);
  next();
});

function CheckValidDate(dateInput) {
  console.log('CheckValidDate ');
  try {
    var time = new Date(dateInput);
    //console.log("time =1=", time);
    //console.log(parseInt(time.getFullYear()),parseInt(time.getHours()))
    // if (time && parseInt(time.getFullYear()) < 1971 && parseInt(time.getHours()) < 24){
    //     //console.log('reformat ',time);
    //     time = new Date(time.setHours(0));
    // }

    if (parseInt(time.getFullYear()) < 1975) {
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
