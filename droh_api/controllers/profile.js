var Helper = require('../helper/helper');
var ProfileModel = require('../models/profile');
var ProvinceModel = require('../models/province');
var DistrictModel = require('../models/district');
var WardModel = require('../models/ward');
var ErrUtil = require('../error_code');
var UserModel = require('../models/user');
var Config = require('../config/config.json');
var Constant = require('../contants');
var moment = require('moment');
var logDEBUG = require('../helper/log_winston');
var MSSQLHelper = require('../helper/mssql_connect');
const LIMIT_PROFILE = 7;
const AddressGateway = require('../service/address_gateway');
const ScheduleConst = require('../schedule_appointment/schedule.const');
const ProfileService = require('../service/profile.service');
const LogV3 = require('../helper/log_v3');

module.exports = {
  LIST: async function(req, res, next) {
    try {
      var user = req.user;
      var query = req.query || {};
      if (!user) return Helper.successHandler(res, false, 422, {}, ErrUtil.GetERR('UserInvalid', 'vi'));
      var condition = { user: user._id, deleted: { $ne: true }, active: true };
      var profiles = await ProfileModel.Model.find(condition).sort({
        created_time: -1
      });
      const count = profiles.length;
      var isCreate = false;
      console.log('user test ==', user);
      console.log('profiles.length ', profiles.length);

      if (profiles.length == 0) {
        if (user.last_name && user.first_name && user.birthday && user.sex) isCreate = true;
      }

      profiles = JSON.parse(JSON.stringify(profiles));
      profiles.forEach((profile, index) => {
        if (profile.sex && profile.sex != '') profiles[index].sex = profile.sex == 'male' ? 1 : 2;

        if (profile && (!profile.phone || profile.phone == 'false')) profile.phone = profile.phones[0] || '';

        if (profile.mother_name && profile.mother_name.trim() != '') {
          profile.gurdian_name = profile.gurdian_name;
        }

        if (profile.gurdian_name && profile.gurdian_name.trim() != '') profile.mother_name = profile.gurdian_name;

        // if (profile.his_profile) profile.drkhoa = profile.his_profile;
      });

      if (isCreate) {
        var profileOwner = {
          phone: user.username,
          user: user._id,
          phones: [user.username],
          name: user.last_name + ' ' + user.first_name,
          last_name: user.last_name,
          first_name: user.first_name,
          birthday: user.birthday,
          relationship: 'owner',
          sex: user.sex == 1 ? 'male' : 'female',
          location: {
            province: user.province,
            district: user.district,
            ward: user.ward,
            address: user.address
          }
        };

        if (user.his_profile) {
          profileOwner.his_profile = user.his_profile;
        }

        if (user.vi_fullname && user.vi_fullname.trim != '') {
          profileOwner.name = user.vi_fullname;
        }

        var createdProfile = await ProfileModel.Model.create(profileOwner);
        if (createdProfile) {
          createdProfile = JSON.parse(JSON.stringify(createdProfile));
          createdProfile.sex = createdProfile.sex == 'male' ? 1 : 2;
        }
        profiles.push(createdProfile);
      }
      // console.log("list ", JSON.stringify(profiles));
      // var count = await ProfileModel.Model.count(condition);
      Helper.successHandler(res, true, 200, { list: profiles, count });
    } catch (ex) {
      console.log(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  },
  FIND_ID: async function(req, res, next) {
    try {
      var params = req.params;
      if (!params.id) return Helper.successHandler(res, false, 422, {}, ErrUtil.GetERR('InvalidFormat', 'vi'));
      var condition = { _id: params.id, deleted: { $ne: 1 }, active: true };
      var profile = await ProfileModel.Model.findOne(condition);
      if (!profile) return Helper.successHandler(res, false, 422, {}, ErrUtil.GetERR('ProblemData', 'vi'));

      if (
        profile.mother_name &&
        profile.mother_name.trim() != '' &&
        (!profile.gurdian_name || profile.gurdian_name.trim() == '')
      ) {
        profile.gurdian_name = profile.gurdian_name;
      }

      if (profile.gurdian_name && profile.gurdian_name.trim() != '') profile.mother_name = profile.gurdian_name;
      if (profile && (!profile.phone || profile.phone == 'false')) profile.phone = profile.phones[0] || '';

      if (profile.sex && profile.sex != '') profile.sex = profile.sex == 'male' ? 1 : 2;

      //profile.drkhoa = profile.his_profile;
      Helper.successHandler(res, true, 200, profile);
    } catch (ex) {
      console.log(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  },
  CREATE: async function(req, res, next) {
    try {
      var data = req.body.one_health_msg;
      if (data.mother_name && data.mother_name.trim() != '') {
        data.gurdian_name = data.mother_name;
      }
      console.log('data ', data);
      if (!data) return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFormat', 'vi'));

      // if (!data.his_profile || !data.his_profile.patient_code || data.his_profile.patient_code.trim() == '' )
      //     return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFormat', 'vi'));

      // Check limit
      // if (data.drkhoa && data.drkhoa.patient_code) {
      //   data.his_profile = data.drkhoa;
      // }
      var profiles = await ProfileModel.Model.find({
        user: req.user._id,
        deleted: { $ne: true }
      });
      var count = profiles.length;
      if (data.sex == 1 || data.sex == '1') data.sex = 'male';
      else if (data.sex == 2 || data.sex == '2') data.sex = 'female';

      var province = await ProvinceModel.FindOneByIdWithPromise(data.province);
      var district = await DistrictModel.FindOneByIdWithPromise(data.district);
      var ward = await WardModel.FindOneByIdWithPromise(data.ward);
      if (!data.location) data.location = {};
      if (province) data.location.province = province[0];
      if (district) data.location.district = district[0];
      if (ward);
      data.location.ward = ward[0];
      if (data.address) data.location.address = data.address;

      if (data.name) {
        data.name = data.name.trim();
        var nameInfo = ConvertNameToLastFrist(data.name);
        data.last_name = nameInfo.last_name;
        data.first_name = nameInfo.first_name;
      }

      if (data.phone) data.phones = [data.phone];

      if (data.patient_code)
        if (LIMIT_PROFILE <= count)
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            ErrUtil.GetERR('ProfileLimit', 'vi', `Bạn chỉ được tạo tối đa ${LIMIT_PROFILE} hồ sơ.`)
          );

      var success = await CheckProfile(data);
      if (!success) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ExistProfile', 'vi'));

      if (
        (data.relationship === 'son' || data.relationship === 'daughter') &&
        (!data.gurdian_name || data.gurdian_name === '')
      ) {
        return Helper.successHandler(res, false, 400, {}, ErrUtil.GetERR('MotherNameNotFound', 'vi'));
      }
      var result = (result = await ProfileModel.Model.create(data));

      if (!result) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));

      Helper.successHandler(res, true, 200, result);
      console.log('data.relationship ', data.relationship);
      if (data.relationship == 'owner') {
        var updateMain = await UpdateOwner(result.user, result._id);
      }
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  },
  UPDATE_BY_ID: async function(req, res, next) {
    try {
      var params = req.params || {};
      if (!params.id)
        Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFormat', 'vi', 'ID là trường bắt buộc.'));

      var data = req.body.one_health_msg || {};
      LogV3.debug('--- REQ DATA ---', { id: req.headers.id });
      LogV3.debug(data, { id: req.headers.id });
      if (data.mother_name && data.mother_name.trim() != '') {
        data.gurdian_name = data.mother_name;
      }
      if (!data) Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFormat', 'vi'));

      // if (data.drkhoa && data.drkhoa.patient_code)
      //   data.his_profile = data.drkhoa
      data._id = data._id || params.id;
      var sameProfile = await CheckProfile(data, true);
      LogV3.debug('--- RESULT SAME PROFILE DATA ---', { id: req.headers.id });
      LogV3.debug(sameProfile, { id: req.id });
      if (sameProfile) return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('SameProfileInfo', 'vi'));
      if (data._id) delete data._id;

      console.log('data == ', data);
      if (data.sex == 1 || data.sex == '1') data.sex = 'male';
      else if (data.sex == 2 || data.sex == '2') data.sex = 'female';

      var province = null,
        district = null,
        ward = null;
      province = await ProvinceModel.FindOneByIdWithPromise(data.province);
      district = await DistrictModel.FindOneByIdWithPromise(data.district);
      ward = await WardModel.FindOneByIdWithPromise(data.ward);
      LogV3.debug('--- RESULT PROVINCE,DISTRICT,WARD ---', { id: req.headers.id });
      LogV3.debug(province, { id: req.headers.id });
      LogV3.debug(district, { id: req.headers.id });
      LogV3.debug(ward, { id: req.headers.id });
      if (province || ward || district || data.address) if (!data.location) data.location = {};
      if (province && province.length > 0) data.location.province = province[0];
      if (district && district.length > 0) data.location.district = district[0];
      if (ward && ward.length > 0);
      data.location.ward = ward[0];
      if (data.address) data.location.address = data.address;
      var fullAddress =
        data.location.address +
        ' ' +
        data.location.ward.vi_name +
        ', ' +
        data.location.district.vi_name +
        ', ' +
        data.location.ward.vi_name;
      console.log('data.location ', data.location);

      if (data.name) {
        data.name = data.name.trim();
        var nameInfo = ConvertNameToLastFrist(data.name);
        data.last_name = nameInfo.last_name;
        data.first_name = nameInfo.first_name;
      }

      var profile = await ProfileModel.Model.findOne({ _id: params.id });
      // patient_code = 'new' create new patient code
      // Hồng Đức
      if (data.his_profile && data.his_profile.patient_code && data.his_profile.patient_code.trim() == 'new') {
        data.his_profile.modified_time = new Date();
        var dataHis = {
          patient_name: data.name || profile.name || profile.last_name + ' ' + profile.first_name,
          date_of_birth: data.birthday
            ? moment(data.birthday).format('YYYY/MM/DD')
            : moment(profile.birthday).format('YYYY/MM/DD'),
          gender: data.sex ? data.sex : profile.sex,
          marital_status: profile.relationship == 'husband' || profile.relationship == 'wife' ? 1 : 0,
          ward_name: data.location && data.location.ward ? data.location.ward.vi_name : profile.location.ward.vi_name,
          full_address: fullAddress,
          not_check_exist: 1,
          phone_number: data.phone || profile.phones[0]
        };

        //Sync location OH && BVHD
        data.location = await AddressGateway.HongDucAddressGateway(data.location);
        dataHis.province_id = data.location.province ? data.location.province.province_id : 0;
        dataHis.district_id = data.location.district ? data.location.district.district_id : 0;

        var hisServer = Constant.HIS_DEV;
        var headers = {
          Authorization: 'Basic ' + Constant.HIS_AUTH,
          appKey: Constant.HIS_TOKEN,
          'content-Type': 'application/json'
        };
        // Create new

        // Request new ID
        if (Constant.ENV != 'dev') hisServer = Constant.HIS_LIVE;
        var result = await Helper.RequestPromise({
          url: hisServer + Constant.HIS_REG_PATIENT,
          method: 'POST',
          body: dataHis,
          headers: headers,
          json: true
        });

        console.log('DEBUG new profile his ', result);
        if (result.success && result.data && result.data.patient_code) {
          data.his_profile.patient_code = result.data.patient_code;
        } else {
          data.his_profile.patient_code = '';
        }
      } else {
        // patient code = "" clear patient code
        if (data.his_profile && data.his_profile.patient_code && data.his_profile.patient_code.trim() == '') {
          data.his_profile = {
            patient_code: '',
            modified_time: new Date()
          };
        }
      }

      // DrKhoa
      if (data.drkhoa && data.drkhoa.patient_code && data.drkhoa.patient_code.trim() == 'new') {
        data.drkhoa.modified_time = new Date();
        var dataDrKhoa = {
          patient_name: data.name || profile.name || profile.last_name + ' ' + profile.first_name,
          date_of_birth: data.birthday
            ? moment(data.birthday).format('YYYY/MM/DD')
            : moment(profile.birthday).format('YYYY/MM/DD'),
          gender: data.sex ? data.sex : profile.sex,
          marital_status: profile.relationship == 'husband' || profile.relationship == 'wife' ? 1 : 0,
          ward_name: data.location && data.location.ward ? data.location.ward.vi_name : profile.location.ward.vi_name,
          full_address: fullAddress,
          not_check_exist: 1,
          phone_number: data.phone || profile.phones[0]
        };

        //Sync location OH && BVHD
        data.location = await AddressGateway.HongDucAddressGateway(data.location);
        dataDrKhoa.province_id = data.location.province ? data.location.province.province_id : 0;
        dataDrKhoa.district_id = data.location.district ? data.location.district.district_id : 0;

        var drKhoaServer = Constant.DRKHOA_DEV;
        headers = {
          Authorization: 'Basic ' + Constant.DRKHOA_AUTH,
          appKey: Constant.DRKHOA_TOKEN,
          'content-Type': 'application/json'
        };
        // Create new

        // Request new ID
        if (Constant.ENV != 'dev') drKhoaServer = Constant.DRKHOA_LIVE;
        var result = await Helper.RequestPromise({
          url: drKhoaServer + Constant.HIS_REG_PATIENT,
          method: 'POST',
          body: dataDrKhoa,
          headers: headers,
          json: true
        });

        console.log('DEBUG new profile his ', result);
        if (result.success && result.data && result.data.patient_code) {
          data.drkhoa.patient_code = result.data.patient_code;
        } else {
          data.drkhoa.patient_code = '';
        }
      } else {
        // patient code = "" clear patient code
        if (data.drkhoa && data.drkhoa.patient_code && data.drkhoa.patient_code.trim() == '') {
          data.drkhoa = {
            patient_code: '',
            modified_time: new Date()
          };
        }
      }
      // End DrKhoa
      // UB
      if (data.ung_buou && data.ung_buou.patient_code && data.ung_buou.patient_code.trim() == 'new') {
        delete data.ung_buou.patient_code;
      } else {
      }

      if (
        data.name &&
        profile.name &&
        (profile.name.toUpperCase().trim() != data.name.toUpperCase().trim() ||
          profile.sex != data.sex ||
          (profile.birthday &&
            data.birthday &&
            moment(profile.birthday).format('DD/MM/YYYY') != moment(data.birthday).format('DD/MM/YYYY'))) &&
        profile.his_profile.patient_code && profile.his_profile.patient_code != ''
      ) {
        // Deactive profile
        var updated = await ProfileModel.Model.update(
          { _id: params.id },
          {
            $set: {
              deleted: true,
              active: false
            }
          }
        );
        console.log('Deactive profile success ');
        var newProfile = {
          user: profile.user,
          first_name: profile.first_name,
          last_name: profile.last_name,
          names: [profile.last_name + ' ' + profile.first_name],
          name: profile.last_name + ' ' + profile.first_name,
          birthday: profile.birthday,
          phone: profile.phone,
          phones: [profile.phone],
          relationship: profile.relationship,
          sex: profile.sex,
          location: profile.location
        };

        if (data.his_profile) delete data.his_profile;

        var createdPro = await ProfileModel.Model.create(newProfile);

        // Update new info
        if (createdPro && createdPro._id) {
          var updated = await ProfileModel.Model.update(
            { _id: createdPro._id },
            {
              $set: data
            }
          );

          params.id = createdPro._id;
        }
      } else {
        var updated = await ProfileModel.Model.update(
          { _id: params.id },
          {
            $set: data
          }
        );
      }

      profile = await ProfileModel.Model.findOne({ _id: params.id });

      if (updated) {
        profile = JSON.parse(JSON.stringify(profile));
        if (profile.sex && profile.sex != '') profile.sex = profile.sex == 'male' ? 1 : 2;

        //profile.drkhoa = profile.hisServer;
        Helper.successHandler(res, true, 200, profile);
      } else Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));

      console.log('data.relationship ', data.relationship);

      if (
        (data.relationship === 'son' || data.relationship === 'daughter') &&
        (!data.gurdian_name || data.gurdian_name === '')
      ) {
        return Helper.successHandler(res, false, 400, {}, ErrUtil.GetERR('MotherNameNotFound', 'vi'));
      }

      if (data.relationship == 'owner') {
        var updateMain = await UpdateOwner(req.user._id, params.id);
      }
    } catch (ex) {
      console.error(ex);
      LogV3.error(ex, { id: req.id });
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  },
  DELETE_BY_ID: async function(req, res, next) {
    try {
      var params = req.params || {};
      if (!params.id) Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR('InvalidFromat', 'vi'));

      var deleted = await ProfileModel.Model.update({ _id: params.id }, { $set: { deleted: true } });
      if (deleted) Helper.successHandler(res, true, 200, deleted);
      else Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(res, false, 200, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  },
  Check: async function(req, res, next) {
    try {
      var query = req.query || {};
      console.log(query);
      console.log(!query.patient_code ? true : false);
      if ((!query.name || !query.sex || !query.birthday) && !query.patient_code) {
        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('InvalidFormat', 'en', 'Không đủ thông tin'));
      }

      // body = {
      //     patient_code: , 	// [option]
      //     name: ,		// full name
      //     date_of_birth: ,		// YYYY/MM/DD
      //     gender: ,		// male, female
      //     phone_number: '0915716171', // [option]
      //     selectedProvince: 711,	// province_id // [option],
      //     bhyt_number: ,			// [option]
      //     cmnd: ,					// [option]
      //  }

      if (!query.source || query.source.trim() == '' || query.source == 'hong_duc') {
        let dataReq = {
          name: query.name,
          date_of_birth: moment(query.birthday).format('YYYY/MM/DD'),
          gender: query.sex,
          phone_number: query.phone || '',
          bhyt_number: query.bhyt_number || '', // [option]
          cmnd: query.cmnd || ''
        };

        if (query.patient_code) {
          dataReq.patient_code = query.patient_code;
        }

        let serverHis = Constant.HIS_DEV;
        if (Constant.ENV != 'dev') serverHis = Constant.HIS_LIVE;
        let route = Constant.FIND_HIS_PROFILE;
        let headers = {
          Authorization: 'Basic ' + Constant.HIS_AUTH,
          appKey: Constant.HIS_TOKEN,
          'content-Type': 'application/json'
        };

        let resp = await Helper.RequestPromise({
          url: serverHis + route,
          method: 'POST',
          body: dataReq,
          headers: headers,
          json: true
        });

        if (resp && resp.success) {
          // var resData = {
          //   "success": true,
          //   "error": {
          //     "code": 200,
          //     "message": "success"
          //   },
          //   "data": [
          //     {
          //       "person_id": 27942244,
          //       "name": "Võ Thị Thanh Bình",
          //       "gender": "female",
          //       "date_of_birth": "1976-03-31",
          //       "age": 43,
          //       "phone_number": "0839966758",
          //       "address_id": 27942242,
          //       "street": "20/56/4 Đường Số 8",
          //       "province_id": 701,
          //       "district_id": 70125,
          //       "ward_name": "Phường 11",
          //       "full_address": "20/56/4 Đường Số 8, Phường 11, Quận Gò Vấp, Thành phố Hồ Chí Minh",
          //       "patient_code": "299833"
          //     }
          //   ]
          // }

          console.log(resp.data);
          for (let j = 0; j < resp.data.length; j++) {
            const i = resp.data[j];
            console.log('i.province_id,i.district_id ', i.province_id, i.district_id);
            const promiseArr = [];
            promiseArr.push(ProvinceModel.FindProvinceWithHDId(i.province_id));
            promiseArr.push(DistrictModel.FindDistrictWithHDId(i.district_id));
            let [pro, dis] = await Promise.all(promiseArr);
            // let pro = await ProvinceModel.FindProvinceWithHDId(i.province_id);
            // let dis = await DistrictModel.FindDistrictWithHDId(i.district_id);
            let districtId = dis && dis.length > 0 ? dis[0].district_id : null;
            if (!i.ward_name || i.ward_name == '') {
              districtId = 99999;
            }
            let wad = await WardModel.FindWihtNameAndDistrict(districtId, i.ward_name);

            // console.log(pro,dis,wad)
            resp.data[j].province_id = pro && pro.length > 0 ? pro[0].province_id : null;
            resp.data[j].district_id = dis && dis.length > 0 ? dis[0].district_id : null;
            resp.data[j].ward_id = wad && wad.length > 0 ? wad[0].ward_id : null;
            resp.data[j].address = i.street;
          }

          let resData = resp.data;
          let result = [];
          if (resData && resData.length > 0) {
            resData.forEach(item => {
              let yearOfBirth = '';
              if (item.phone_number.indexOf(' ') > -1) {
                item.phone_number.replace(new RegExp(' ', 'g'), '');
              }

              let arrPhone = item.phone_number.split(/\D+/gi)

              if (arrPhone.length > 0 && Helper.ValidPhone(arrPhone[0])) {
                item.phone_number = arrPhone[0]
              } 
                
              item.phone_number = item.phone_number.replace(/\D/g, '');

              if (query.birthday) {
                yearOfBirth = moment(query.birthday).format('YYYY');
              }

              if (yearOfBirth != '') {
                // Check same year will show
                if (item.date_of_birth && item.date_of_birth.indexOf(yearOfBirth) > -1)
                  result.push({
                    patient_code: item.patient_code,
                    name: item.name,
                    sex: item.gender,
                    birthday: item.date_of_birth,
                    age: item.age,
                    phone: item.phone_number,
                    full_address: item.full_address,
                    province: item.province_id,
                    district: item.district_id,
                    ward: item.ward_id,
                    address: item.street
                  });
              } else {
                // Not check year
                result.push({
                  patient_code: item.patient_code,
                  name: item.name,
                  sex: item.gender,
                  birthday: item.date_of_birth,
                  age: item.age,
                  phone: item.phone_number,
                  full_address: item.full_address,
                  province: item.province_id,
                  district: item.district_id,
                  ward: item.ward_id,
                  address: item.street
                });
              }
            });
          }
          return Helper.successHandler(res, true, 200, result);
        } else {
          console.error('resp', resp);
          return Helper.successHandler(
            res,
            false,
            500,
            {},
            ErrUtil.GetERR('ProblemData', 'en', 'Có lỗi xảy ra vui lòng thử lại sau')
          );
        }
      } else if (query.source == 'nhi_dong') {
        let resp = await GetInfoNhiDong(query);
        if (!resp.result) {
          return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', resp.message));
        }
        let result = [];
        if (resp.data) {
          item = resp.data;
          result.push({
            patient_code: item.MaHoSo,
            name: item.HOTEN ? Helper.ConvertVni2Uni(item.HOTEN) : ''
            // sex: item.Phai ? 'male' : 'female',
            // birthday: moment(item.NgaySinh).format('DD/MM/YYYY'),
            // relative: Helper.ConvertVni2Uni((item.NguoiThan || '').trim()),
            // phone: item.phone_number,
            // full_address: Helper.ConvertVni2Uni((item.SoNha || '')).trim()
          });
        }
        return Helper.successHandler(res, true, 200, result);
      } else if (query.source == 'ung_buou') {
        let resp = await GetInfoUngBuou(query);
        if (!resp.result) {
          return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', resp.message));
        }
        return Helper.successHandler(res, true, 500, resp.data);
      } else if (query.source == 'drkhoa') {
        var dataReq = {
          name: query.name,
          date_of_birth: moment(query.birthday).format('YYYY/MM/DD'),
          gender: query.sex,
          phone_number: query.phone || '',
          bhyt_number: query.bhyt_number || '', // [option]
          cmnd: query.cmnd || ''
        };

        if (query.patient_code) {
          dataReq.patient_code = query.patient_code;
        }

        var serverHis = Constant.DRKHOA_DEV;
        if (Constant.ENV != 'dev') serverHis = Constant.DRKHOA_LIVE;
        var route = Constant.FIND_HIS_PROFILE;
        var headers = {
          Authorization: 'Basic ' + Constant.DRKHOA_AUTH,
          appKey: Constant.DRKHOA_TOKEN,
          'content-Type': 'application/json'
        };

        var resp = await Helper.RequestPromise({
          url: serverHis + route,
          method: 'POST',
          body: dataReq,
          headers: headers,
          json: true
        });

        if (resp && resp.success) {
          // var resData = {
          //   "success": true,
          //   "error": {
          //     "code": 200,
          //     "message": "success"
          //   },
          //   "data": [
          //     {
          //       "person_id": 27942244,
          //       "name": "Võ Thị Thanh Bình",
          //       "gender": "female",
          //       "date_of_birth": "1976-03-31",
          //       "age": 43,
          //       "phone_number": "0839966758",
          //       "address_id": 27942242,
          //       "street": "20/56/4 Đường Số 8",
          //       "province_id": 701,
          //       "district_id": 70125,
          //       "ward_name": "Phường 11",
          //       "full_address": "20/56/4 Đường Số 8, Phường 11, Quận Gò Vấp, Thành phố Hồ Chí Minh",
          //       "patient_code": "299833"
          //     }
          //   ]
          // }

          console.log(resp.data);
          for (let j = 0; j < resp.data.length; j++) {
            var i = resp.data[j];
            console.log('i.province_id,i.district_id ', i.province_id, i.district_id);
            let pro = await ProvinceModel.FindProvinceWithHDId(i.province_id);
            let dis = await DistrictModel.FindDistrictWithHDId(i.district_id);
            let districtId = dis && dis.length > 0 ? dis[0].district_id : null;
            if (!i.ward_name || i.ward_name == '') {
              districtId = 99999;
            }
            let wad = await WardModel.FindWihtNameAndDistrict(districtId, i.ward_name);

            // console.log(pro,dis,wad)
            resp.data[j].province_id = pro && pro.length > 0 ? pro[0].province_id : null;
            resp.data[j].district_id = dis && dis.length > 0 ? dis[0].district_id : null;
            resp.data[j].ward_id = wad && wad.length > 0 ? wad[0].ward_id : null;
            resp.data[j].address = i.street;
          }

          var resData = resp.data;
          var result = [];
          if (resData && resData.length > 0)
            resData.forEach(item => {
              let yearOfBirth = '';
              if (item.phone_number.indexOf(' ') > -1) {
                item.phone_number.replace(new RegExp(' ', 'g'), '');
              }

              if (query.birthday) {
                yearOfBirth = moment(query.birthday).format('YYYY');
              }

              if (yearOfBirth != '') {
                // Check same year will show
                if (item.date_of_birth && item.date_of_birth.indexOf(yearOfBirth) > -1)
                  result.push({
                    patient_code: item.patient_code,
                    name: item.name,
                    sex: item.gender,
                    birthday: item.date_of_birth,
                    age: item.age,
                    phone: item.phone_number,
                    full_address: item.full_address,
                    province: item.province_id,
                    district: item.district_id,
                    ward: item.ward_id,
                    address: item.street
                  });
              } else {
                // Not check year
                result.push({
                  patient_code: item.patient_code,
                  name: item.name,
                  sex: item.gender,
                  birthday: item.date_of_birth,
                  age: item.age,
                  phone: item.phone_number,
                  full_address: item.full_address,
                  province: item.province_id,
                  district: item.district_id,
                  ward: item.ward_id,
                  address: item.street
                });
              }
            });
          Helper.successHandler(res, true, 200, result);
        } else {
          Helper.successHandler(
            res,
            false,
            500,
            {},
            ErrUtil.GetERR('ProblemData', 'en', 'Có lỗi xảy ra vui lòng thử lại sau')
          );
        }
      }
    } catch (ex) {
      console.error(ex);
      Helper.successHandler(
        res,
        false,
        500,
        {},
        ErrUtil.GetERR('ProblemData', 'en', 'Có lỗi xảy ra vui lòng thử lại sau')
      );
    }
  },
  SearchInfoHIS: async function(req, res, next) {
    try {
      var query = req.query || {};
      var resp = await ProfileService.SearchInfoDrOH(query);
      if (resp.result) return Helper.successHandler(res, true, 200, resp.data);

      return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', resp.message));
    } catch (ex) {
      console.log(ex);
      Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));
    }
  }
};

function ConvertNameToLastFrist(name) {
  var arrName = name.split(' ');
  console.log('arrName ==', arrName);
  if (arrName[arrName.length - 1].trim() == '') arrName = arrName.splice(arrName.length - 1, 1);
  var firstName = arrName[arrName.length - 1].trim();
  var lastName = '';
  var symbol = '';
  console.log('arrName ==', arrName);
  for (var i = 0; i < arrName.length - 1; i++) {
    lastName += symbol + arrName[i];
    symbol = ' ';
  }

  return {
    last_name: lastName,
    first_name: firstName
  };
}

async function CheckProfile(newProfile, isEdit) {
  if (!isEdit) {
    console.log('new Profile ', newProfile);
    logDEBUG.debug('new Profile', newProfile, { meta: { service: 'profile' } });
    if (!newProfile.name) newProfile.name = newProfile.last_name + ' ' + newProfile.first_name;
    if (newProfile.relationship == 'owner') {
      var exist = await ProfileModel.Model.findOne({
        user: newProfile.user,
        deleted: { $ne: true },
        relationship: 'owner'
      });
      console.log('exsit ', exist);
    } else {
      logDEBUG.debug('RELATIONSHIP NOT OWNER', { meta: { service: 'profile' } });
      var listProfile = await ProfileModel.Model.find({
        user: newProfile.user,
        deleted: { $ne: true }
        // relationship: newProfile.relationship
      });
      logDEBUG.debug('listProfile ', listProfile, { meta: { service: 'profile' } });
      var exist = false;
      for (var i = 0; i < listProfile.length; i++) {
        let item = listProfile[i];
        let name = '';
        if (!item.name || item.name == '') name = item.last_name + ' ' + item.first_name;
        else name = item.name;
        logDEBUG.debug(name, { meta: { service: 'profile' } });
        // console.log(
        //   name,
        //   newProfile.name,
        //   new Date(newProfile.birthday).toISOString(),
        //   new Date(item.birthday).toISOString()
        // );
        // logDEBUG.debug(name,
        //   newProfile.name,
        //   new Date(newProfile.birthday).toISOString(),
        //   new Date(item.birthday).toISOString(), { meta: { service: 'profile' } });
        logDEBUG.debug(name, { meta: { service: 'profile' } });
        //if (name.toUpperCase() == newProfile.name.toUpperCase() && new Date(newProfile.birthday).toISOString() == new Date(item.birthday).toISOString())
        if (name.toUpperCase() == newProfile.name.toUpperCase()) exist = true;
      }

      // listProfile.forEach(item => {
      //   let name = "";
      //   if (!item.name || item.name == "")
      //     name = item.last_name + " " + item.first_name;
      //   else name = item.name;
      //   logDEBUG.debug(name, { meta: { service: 'profile' } })
      //   console.log(
      //     name,
      //     newProfile.name,
      //     new Date(newProfile.birthday).toISOString(),
      //     new Date(item.birthday).toISOString()
      //   );
      //   logDEBUG.debug(name,
      //     newProfile.name,
      //     new Date(newProfile.birthday).toISOString(),
      //     new Date(item.birthday).toISOString(), { meta: { service: 'profile' } });
      //   //if (name.toUpperCase() == newProfile.name.toUpperCase() && new Date(newProfile.birthday).toISOString() == new Date(item.birthday).toISOString())
      //   if (name.toUpperCase() == newProfile.name.toUpperCase()) exist = true;
      // });
    }

    if (exist) return false;

    return true;
  } else {
    // Edit
    if (newProfile.relationship && (newProfile.name || (newProfile.first_name && newProfile.last_name))) {
      var thisProfile = await ProfileModel.Model.findOne({
        _id: newProfile._id
      });
      if (!thisProfile) return true;

      var profiles = await ProfileModel.Model.find({
        _id: { $ne: thisProfile._id },
        deleted: { $ne: true },
        user: thisProfile.user,
        relationship: newProfile.relationship
      });
      if (thisProfile.relationship == newProfile.relationship && (!profiles || profiles.length == 0)) return false;

      if (
        (newProfile.relationship == 'owner' || thisProfile.relationship == 'owner') &&
        thisProfile.relationship != newProfile.relationship
      )
        return true;

      if (profiles) {
        profiles.forEach(profile => {
          profile.name = profile.name || profile.last_name + ' ' + profile.first_name;
          var name = newProfile.name || newProfile.last_name + ' ' + newProfile.first_name;
          console.log('thisProfile.name , name ', profile.name, name);
          if (name.trim().toUpperCase() === profile.name.trim().toUpperCase()) exist = true;
        });
      }

      console.log('exist ==', exist);
      return exist;
    }

    return false;
  }
}

async function UpdateOwner(userId, profileId) {
  console.log('UpdateOwner == ');
  var user = await UserModel.Model.findOne({ _id: userId });
  var profile = await ProfileModel.Model.findById(profileId);
  var userUpdate = {
    first_name: profile.first_name,
    last_name: profile.last_name,
    name: profile.name,
    birthday: profile.birthday,
    sex: profile.sex == 'male' ? 1 : 2,
    ward: profile.location.ward.ward_id,
    district: profile.location.district.district_id,
    province: profile.location.province.province_id,
    address: profile.location.address
  };

  var route = '/users/:id';
  var server = Config.url_server;
  var result = await Helper.RequestPromise({
    url: server + route.replace(':id', user._id),
    method: 'PUT',
    headers: {
      oh_token: user.token
    },
    body: {
      one_health_msg: {
        user: userUpdate
      }
    },
    json: true
  });

  if (!result) return false;

  console.log('result ==', result);
  return true;
}

async function GetInfoNhiDong(params) {
  try {
    // EXT
    // param =  {
    //     name : 'Minh Phu', // Vni time
    //     sex  : 'male',
    //     birthday : '2019-01-12',
    //     mother_name : '',
    //     patient_code : ''
    // }

    console.log('params.patient_code ', params.patient_code);

    if (!params.patient_code && (!params.name || !params.sex || !params.birthday || !params.gurdian_name)) {
      return {
        result: false,
        message: 'Không đủ thông tin.'
      };
    }

    let searchProfile = await MSSQLHelper.SearchMaHS(
      params.patient_code,
      Helper.ConvertUni2Vni(params.name || ''),
      params.sex,
      params.birthday,
      Helper.ConvertUni2Vni(params.gurdian_name || '')
    );
    if (searchProfile.recordset && searchProfile.recordset.length > 0) {
      //  console.log('DEBUG NHI DONG HAVE PROFILE')
      let nhidongProfile = searchProfile.recordset[0];
      console.log(' nhidongProfile  ', nhidongProfile);
      return {
        result: true,
        data: nhidongProfile
      };
    } else {
      return {
        result: false,
        message: 'Không tìm thấy hồ sơ'
      };
    }
  } catch (ex) {
    return {
      result: false,
      message: ex.message
    };
  }
}

async function GetInfoUngBuou(params) {
  try {
    // Ext
    // {
    //   "MaBenhNhan" : "701421.1908000564", // option có thì ưu tiên check mã bn
    //   "HoTen" : "Lương Mỹ Linh",
    //   "GioiTinh" : "G",
    //   "NamSinh" : "1992",
    //   "MaTinhThanh" : "701"
    // }

    if (!params.patient_code && (!params.name || !params.sex || !params.birthday || !params.province_id)) {
      return {
        result: false,
        message: 'Không đủ thông tin.'
      };
    }

    var url = ScheduleConst.Check_Patient_Info_UB;
    var dataReq = {
      MaYTe: '',
      HoTen: '',
      GioiTinh: '',
      NamSinh: '',
      MaTinhThanh: ''
    };

    if (params.patient_code && params.patient_code != '') {
      if (params.patient_code.indexOf('/') == -1 && params.patient_code.indexOf('701421.') == -1) {
        params.patient_code = '701421.' + params.patient_code;
      }

      dataReq.MaYTe = params.patient_code;
    } else {
      var province = await ProvinceModel.FindOneByIdWithPromise(params.province_id);
      //console.log(province)
      dataReq.MaTinhThanh =
        province && province.length > 0 && province[0]['ub_id'] ? province[0]['ub_id'].toString() : '';
      dataReq.HoTen = params.name;
      (dataReq.NamSinh = moment(params.birthday).format('YYYY')), (dataReq.GioiTinh = params.sex == 'male' ? 'T' : 'G');
    }

    var resp = await Helper.RequestPromise({
      url: url,
      method: 'POST',
      body: dataReq,
      json: true
    });

    // resp Ext
    //   {
    //     "code": "200",
    //     "message": null,
    //     "count": 1,
    //     "detail": [
    //         {
    //             "MaYTe": "701421.16099080",
    //             "TenBenhNhan": "Nguyễn Thị Ánh Nguyệt",
    //             "NamSinh": "1979",
    //             "GioiTinh": "G",
    //             "MaTinhThanh": "713",
    //             "DiaChi": "79/392, Khu Phố 1, Phường Tân Mai, Thành phố Biên Hòa, Đồng Nai",
    //             "SoHoSo": "0000094/19"
    //         }
    //     ]
    // }

    var result = [];
    if (resp) {
      if (resp.code && resp.code == '200' && resp.detail) {
        resp.detail.forEach(item => {
          result.push({
            patient_code: item.MaYTe,
            name: item.TenBenhNhan,
            sex: item.GioiTinh == 'G' ? 'female' : 'male',
            birthday: '',
            yearOfBirth: item.NamSinh,
            // relative: Helper.ConvertVni2Uni((item.NguoiThan || '').trim()),
            // phone: item.phone_number,
            full_address: item.DiaChi
          });
        });

        return {
          result: true,
          data: result
        };
      } else {
        return {
          result: false,
          message: 'Chưa tìm thấy thông tin bệnh nhân'
        };
      }
    } else {
      return {
        result: false,
        message: 'Chưa tìm thấy thông tin bệnh nhân'
      };
    }
  } catch (ex) {
    console.error(ex);
    return {
      result: false,
      message: 'Chưa tìm thấy thông tin bệnh nhân'
    };
  }
}

setTimeout(function() {
  logDEBUG.debug('listProfile ', { test: '123' }, { meta: { service: 'profile' } });
}, 1000);
