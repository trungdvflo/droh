/**
 * Created by Admin on 3/14/2017.
 */
var _ = require('underscore');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var nconf = require('nconf');
var listPhoneConvert = require('../convert_phone_number');
nconf
  .argv()
  .env()
  .file({ file: appRoot + '/config/config.json' });
var limit = 25;
if (nconf.get('paging_option')) {
  var paging_option = nconf.get('paging_option');
  if (paging_option.limit) {
    limit = paging_option.limit;
  }
}

var imageConf = nconf.get('image');
var separateFolder = '\\';
if (nconf.get('separateFolder')) {
  separateFolder = nconf.get('separateFolder');
}

var url = 'localhost/';
var physical_path = 'C:' + separateFolder + 'inetpub' + separateFolder + 'wwwroot' + separateFolder;

if (imageConf) {
  if (imageConf.url) {
    url = imageConf.url;
  }

  if (imageConf.physical_path) {
    physical_path = imageConf.physical_path;
  }
}

var logModel = {
  funcName: '',
  fileName: 'user',
  type: 'schema'
};
var logObj = 'Speciality';
var mongoose = require('mongoose');
var Schema = mongoose.Schema;
var doctorProfileSchema = new Schema(
  {
    doctor_title: String,
    specialities: [
      {
        type: Schema.Types.ObjectId,
        ref: 'speciality'
      }
    ],
    graduation_year: Number,
    diploma_img: [
      {
        type: Schema.Types.ObjectId,
        ref: 'image'
      }
    ],
    practice_certificate: {
      type: String,
      default: ''
    },
    intro: String,
    diploma: String,
    work_at: String,
    practice_certificate_img: {
      type: Schema.Types.ObjectId,
      ref: 'image'
    }
  },
  { _id: false, versionKey: false }
);
var userSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
      index: true,
      unique: true
    },
    password: {
      type: String
    },
    first_name: {
      type: String,
      default: ''
    },
    last_name: {
      type: String,
      default: ''
    },
    en_fullname: {
      type: String,
      default: ''
    },
    vi_fullname: {
      type: String,
      default: ''
    },
    email: {
      type: String,
      default: ''
      // Regex email
    },
    ref_code: String,
    ref_ip: String,
    ref_imei: String,
    birthday: {
      type: Date
    },
    sex: {
      type: Number
    },
    seq: Number,
    code: {
      type: String,
      //required : true,
      uppercase: true,
      trim: true
      //unique: true
    },
    idel: Number,
    address: String,
    ward: new Schema({
      ward_id: Number,
      district_id: Number,
      auto_suggest_code: String,
      vi_name: String,
      en_name: String
    }),
    province: new Schema({
      province_id: Number,
      vi_name: String,
      en_name: String,
      code: Number
    }),
    district: new Schema({
      district_id: Number,
      province_id: Number,
      vi_name: String,
      en_name: String
    }),
    type: {
      type: Number //1= > Admin, 2 => Doctor, 3 => Patient, 4 => Staff, 5 => Shipper
    },
    staff_type: {
      type: String,
      enum: ["STAFF", "SHIPPER"],
    },
    created_time: {
      type: Date,
      default: Date.now
    },
    modified_time: {
      type: Date,
      default: Date.now
    },
    created_by_id: String,
    /* specialities :[ {
        type : Schema.Types.ObjectId,
        ref : "Speciality"
    }],*/
    avatar: {
      type: Schema.Types.ObjectId,
      ref: 'image'
    },
    status: {
      type: Number //1 => chưa xác nhận, 2 => Đã xác nhận, 3 => Không hoạt động
    },
    doctor_profile: doctorProfileSchema,
    access_by: {
      type: Schema.Types.ObjectId,
      ref: 'user'
    },
    rate: Number,
    likes: Number,
    group: {
      type: Schema.Types.ObjectId,
      ref: 'group_user'
    },
    device_id: {
      type: String
    },
    created_device_id: {
      type: String
    },
    his_info: [
      new Schema({
        his_id: {
          type: String,
          default: ''
        },
        patient_code: {
          type: String,
          default: ''
        },
        name: String,
        identify_id: String,
        birthday: String,
        phone: String,
        sex: {
          type: String,
          default: ''
        },
        modified_time: {
          type: Date,
          default: Helper.GetCurrentDate()
        }
      })
    ],
    priority: {
      type: Number,
      default: 1
    },
    deleted: Number,
    location: {
      lat: Number,
      lng: Number,
      address: String,
      city: String,
      state: String,
      zip: String,
      province: String,
      district: String,
      ward: String
    },
    special_function: {
      free_video_call: {
        start_time: Date,
        end_time: Date,
        code: String
      },
      free_chat: {
        start_time: Date,
        end_time: Date,
        code: String
      }
    },
    token: {
      type: String,
      default: ''
    },
    secret: {
      type: String,
      default: ''
    },
    keywords: {
      type: Array
    },
    removeDiacriticsArray: {
      type: Array
    },
    removeDiacriticsFirstname: {
      type: String
    },
    removeDiacriticsLastname: {
      type: String
    },
    wait_regis: {
      type: Boolean,
      default: false
    },
    username2: {
      type: String,
      default: ''
    },
    his_profile: {},
    his_user: { type: String }, // Hospital User
    shipper_info: {
      locus_user_id: String,
      team: { type: Schema.Types.ObjectId, ref: 'locus_team' },
      locus_status: {
        type: String,
        enum: ['WAIT_REGIS', 'AVAILABLE', 'BUSY_AUTO', 'BUSY_MANUAL', 'DISABLED', 'BUSY_LOGGED_OUT', 'ERROR'],
        default: 'WAIT_REGIS'
      },
      vehicle: {
        _id: { type: Schema.Types.ObjectId, ref: 'locus_vehicle' },
        license_plate: String,
        vehicle_name: String,
        higher_thresh: Number
      },
      locus_meta: {},
      operationShift: {
        startTime: String,
        startLocation: {
          address: String,
          lat: String,
          lng: String,
          accuracy: Number
        },
        endLocation: {
          address: String,
          lat: String,
          lng: String,
          accuracy: Number
        },
        endTime: String
      },
      rating: {
        rate: {
          type: Number,
          default: 0
        },
        count: {
          type: Number,
          default: 0
        }
      },
      title : { 
        type : String, 
        enum: ["DOCTOR", "NURSE", "STAFF", "TEST_TECHNICIAN", "MEDICO"],
        default: "STAFF"
      },
      skills: [String],
      date_of_week: [{
        type: String,
        enum: ["MONDAY", "TUESDAY", "WENESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"]
      }],
    },
    doctor_his_info: {
      doctor_id: String,
      doctor_name: String
    },
    is_sync_by : { 
      type : String,
      enum: ["hong_duc", "dr_khoa"]
    },
    his_created_time: Date,
    fromFitness: { type: Boolean }
  },
  { versionKey: false, collection: 'users' }
);
userSchema.index({
  token: 1
})

userSchema.index({
  group: 1,
  avatar: 1,
  deleted: 1,
  'doctor_profile.specialities': 1,
  type: 1,
  status: 1,
  priority: 1,
  likes: 1
});

//userSchema = Helper.HookForSchema(userSchema,'users');

userSchema.pre('save', function(next) {
  var self = this;
  if (self.isNew) {
    self = addUsername2(self);
    console.log('self ==', self);
  }
  if (self && self.birthday) self.birthday = CheckValidDate(self.birthday);
  updateSearchName(self);
  next();
});

// Other Model
// var RoomModel = require('../models/room-list');
// findByIdAndUpdate
userSchema.pre('findOneAndUpdate', function(next) {
  const self = this;
  console.log('pre findOneAndUpdate');
  console.log('self.first_name ', self.first_name);
  console.log('self.last_name ', self.last_name);
  if (self && self.birthday) self.birthday = CheckValidDate(self.birthday);
  if (self.first_name || self.last_name) {
    updateSearchName(self);
    //console.log("after ",self);
    //console.log("removeDiacriticsArray == ",self.removeDiacriticsArray);
    next();
  } else next();
});

userSchema.pre('update', function(next) {
  var self = this;
  //console.log("this ",self);
  if (self && self.birthday) self.birthday = CheckValidDate(self.birthday);
  if (self.first_name || self.last_name) {
    updateSearchName(self);
  }
  next();
});

userSchema.post('findOneAndUpdate', function(doc) {
  console.log('findOneAndUpdate update hook doc', doc);
  updateSearchName(doc);
  //console.log("removeDiacriticsArray == ",doc.removeDiacriticsArray);
  doc.constructor
    .update({ _id: doc._id }, { $set: doc })
    .then(function(res) {
      console.log('result after update', res);
    })
    .catch(function(err) {
      console.log('err ', err);
    });
});

function convertViToEng(str) {
  str = str.toLowerCase();
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, 'i');
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
  str = str.replace(/đ/g, 'd');
  return str;
}

function updateSearchName(self) {
  try {
    var first_name = (self.first_name && self.first_name.toLowerCase()) || '';
    var last_name = (self.last_name && self.last_name.toLowerCase()) || '';
    self.removeDiacriticsFirstname = Helper.removeDiacritics(first_name) || '';
    self.removeDiacriticsLastname = Helper.removeDiacritics(last_name) || '';

    console.log('??', first_name, last_name, self.removeDiacriticsFirstname, self.removeDiacriticsLastname);
    var removeDiacriticsArray = [
      ...self.removeDiacriticsFirstname.split(' '),
      ...self.removeDiacriticsLastname.split(' ')
    ];
    var keywords = [...first_name.split(' '), ...last_name.split(' ')];
    var keys = [];

    keys = [...Helper.revestTagname(keywords), ...Helper.revestTagname(removeDiacriticsArray)];

    self.keywords = _.uniq([...keywords, ...keys]);
    self.removeDiacriticsArray = removeDiacriticsArray;

    // self.vi_fullname = `${last_name} ${first_name}`;
    // self.en_fullname = `${convertViToEng(last_name)} ${convertViToEng(
    //   first_name
    // )}`;
  } catch (ex) {
    console.log(ex);
  }
  //console.log("removeDiacriticsArray ",removeDiacriticsArray);
}

function addUsername2(user) {
  for (var i = 0; i < listPhoneConvert.length; i++) {
    if (user.username.indexOf(listPhoneConvert[i].old) == 0) {
      user.username2 = user.username.replace(listPhoneConvert[i].old, listPhoneConvert[i].new_number);
    }
  }

  return user;
}

function CheckValidDate(dateInput) {
  console.log('CheckValidDate ');
  try {
    var time = new Date(dateInput);
    //console.log("time =1=", time);
    //console.log(parseInt(time.getFullYear()),parseInt(time.getHours()))
    // if (time && parseInt(time.getFullYear()) < 1971 && parseInt(time.getHours()) < 24) {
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

module.exports = userSchema;
