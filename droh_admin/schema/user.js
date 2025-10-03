/**
 * Created by Admin on 3/14/2017.
 */
var _ = require('underscore');
var Helper = require('../helper/helper');
var logger = require('../helper/logger');
var request = require('request');
var nconf = require('nconf');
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
    practice_certificate_img: {
      type: Schema.Types.ObjectId,
      ref: 'image'
    },
    intro: String,
    diploma: String,
    work_at: String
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
      enum: ['STAFF', 'SHIPPER']
    },
    created_time: {
      type: Date,
      default: Date.now
    },
    modified_time: {
      type: Date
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
        his_id: String,
        name: String,
        identify_id: String,
        birthday: String,
        phone: String,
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
    connections: [
      {
        kind: String,
        item: { type: Schema.Types.ObjectId, refPath: 'connections.kind' }
      }
    ],
    wait_regis: {
      type: Boolean,
      default: true
      // Register but not fill password wait user active and set password
    },
    username2: { type: String, index: true },
    doctor_id: { type: Schema.Types.ObjectId }, // Mapping staft is doctor DrOH
    conclusion_permission: { type: Object }, // permision for conclusion admin
    doctor_his_info: {
      doctor_id: String,
      doctor_name: String
    },
    his_user: { type: String }, // History User
    view_his_user: { type: [{ type: String }], default: [] }, // History User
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
      title: {
        type: String,
        enum: ['DOCTOR', 'NURSE', 'STAFF', 'TEST_TECHNICIAN', 'MEDICO'],
        default: 'STAFF'
      },
      skills: [String],
      date_of_week: [
        {
          type: String,
          enum: ['MONDAY', 'TUESDAY', 'WENESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']
        }
      ]
    },
    device_source : { type : String, enum: ["WEB","ANDROID","IOS","UNKNOWN"], default : "UNKNOWN" },
    is_sync_by : { 
      type : String, 
      enum: ["hong_duc", "dr_khoa"]
    } 
}, { versionKey: false, collection: 'users' })

//userSchema = Helper.HookForSchema(userSchema,'users');

userSchema.pre('save', function(next) {
  //console.log("pre save")
  var self = this;
  if (self && self.isNew) {
    self.wasNew = self.isNew;
  }

  if (self && self.group) {
    var connections = {
      item: self.group,
      kind: 'modelGroup'
    };
    self.connections = connections;
    // console.log("self.connections",self.connections);
  }
  next();
});

userSchema.pre('save', function(next) {
  var self = this;
  if (self.birthday) self.birthday = CheckValidDate(self.birthday);
  self = updateSearchName(self);
  next();
});

userSchema.pre('findOneAndUpdate', function(next) {
  var self = this;
  var setCond = self._update['$set'];
  if (setCond && setCond.birthday) setCond.birthday = CheckValidDate(setCond.birthday);
  self._update['$set'] = setCond;
  self._update['$set'] = updateSearchName(self._update['$set']);
  next();
});

userSchema.pre('update', function(next) {
  var self = this;
  //console.log("this ",self);
  if (self.first_name || self.last_name) {
    self = updateSearchName(self);
  }
  var setCond = self._update['$set'];

  if (setCond && setCond.birthday) setCond.birthday = CheckValidDate(setCond.birthday);
  self._update['$set'] = setCond;
  next();
});

userSchema.post('findOneAndUpdate', function(doc) {
  console.log('has been saved');
  //console.log('doc ==>', doc.token);
  //if(!doc.wasNew){
  var body = {
    one_health_msg: {}
  };

  var headers = {
    oh_token: doc.token
  };

  var url = nconf.get('social_api_server') || 'http://dev-mobile.onehealth.vn:8000';
  url += '/api/profile/update';
  request(
    {
      method: 'PUT',
      url: url,
      headers: headers,
      body: body,
      json: true
    },
    function(err, response, body) {
      console.log('error ------------> :', err);
      if (err) {
        Helper.ConsoleLog(err);
        logger.error(err, logObj);
        return;
      }

      if (response && response.statusCode && response.statusCode == 200) {
        if (body.result == 'true') {
          Helper.ConsoleLog('Update Social Success!!!');
          logger.info('Update Social Success!!!');
        } else {
          Helper.ConsoleLog('Update Social Fail!!!');
          logger.info('Update Social Fail!!!');
        }
      } else {
        Helper.ConsoleLog('Update Social Fail!!!');
        logger.info('Update Social Fail!!!');
      }
    }
  );

  //next();
  // }
});

var ReferenceCodeService = require('../service/reference_code');
// Other Model
//var RoomModel = require('../models/room-list');

// pre and post hook
/*userSchema.post('findOneAndUpdate',function(doc){
    console.log("findOneAndUpdate update hook doc",doc);
    try{
        User.FindOneByID(doc._id,function(err,result){
            if(err){
                Helper.ConsoleLog(err);
                return;
            }

            console.log("User lenght ",result.length);
            var userInfo = result[0]
            if(userInfo.ref_code){
                console.log("ref_code ",userInfo.ref_code);
                ReferenceCodeService.PostToDrFitness(userInfo.ref_code,userInfo,function (err,result) {
                    if(err){
                        Helper.ConsoleLog(err);
                        return;
                    }
            
                    result = JSON.parse(result);
                    Helper.ConsoleLog(result.status)
                    if ( result && result.status && result.status == 'ok'){
                        Helper.ConsoleLog("Post to drfitness success!!!");
                        logger.error("Post to drfitness success!!!",logObj)
                    
                    }else{
                        Helper.ConsoleLog(result);
                        logger.error(result,logObj)
                    }
            
                })
            }
        
                RoomModel.UpdateLastMessageTimeByUserId(userInfo._id,function(err,result){
                    console.log("UpdateLastMessageTimeByUserId ")
                    if(err){
                        console.log("error", err);
                        return;
                    }

                    console.log("UpdateLastMessageTimeByUserId result ",result);
                })
            
        })
    }catch(ex){
        console.log(ex)
    }
    updateSearchName(doc);
    //console.log("removeDiacriticsArray == ",doc.removeDiacriticsArray); 
    UserModelDB.update({ _id : doc._id },{ $set : doc }).then(function(res){
        console.log("result after update", res);
    }).catch(function(err){
        console.log("err ",err );
    })
})*/

//var UserModelDB = mongoose.model("User",userSchema);

//console.log("collection ",UserModelDB.collection.name)
// import other model
//var Speciality = require('../models/speciality');
//var Image = require('../models/image');
//var Department = require('../models/department');
//var GroupModel = require('../models/group_user');
//module.exports = User
//module.exports.getUser = function (callback) {
//  User.find({},callback);
//}
var nconf = require('nconf');
// load config
nconf
  .argv()
  .env()
  .file({ file: appRoot + '/config/config.json' });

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

module.exports = userSchema;

function updateSearchName(self) {
  try {
    console.log('first name, last name', self.first_name, self.last_name);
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
  } catch (ex) {
    console.log(ex);
  }

  return self;
  //console.log("removeDiacriticsArray ",removeDiacriticsArray);
}

function CheckValidDate(dateInput) {
  console.log('CheckValidDate ');
  try {
    console.log('dateInput =1=========', dateInput);
    var time = new Date(dateInput);
    console.log('time =1=========', time);

    if (parseInt(time.getFullYear()) < 1975) {
      time = new Date(time.setHours(7));
    }
    // if (
    //   time &&
    //   parseInt(time.getFullYear()) < 1971 &&
    //   parseInt(time.getHours()) < 24
    // ) {
    //   //console.log('reformat ',time);
    //   time = new Date(time.setHours(0));
    // }

    console.log('time =2=========', time.toISOString());
    return time.toISOString();
  } catch (ex) {
    console.error(ex);
  }
  return dateInput;
}
