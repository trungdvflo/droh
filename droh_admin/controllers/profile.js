var profileModel = require('../models/profile');
var Helper = require('../helper/helper');
var userModel = require('../models/user');
var Config = require('../config/config.json')
var moment = require('moment');
var Constant = require('../constant');
var ErrUtil = require('../error_code')
const LIMIT_PROFILE = 7;
const AddressGateway = require("../service/address_gateway");
const request = require("request");
module.exports = {
    GET: async function (req, res, next) {
        try {
            var query = req.query || {};
            var options = Helper.DefaultListOption(query);
            var condition = { active: true, deleted: { $ne: true } }
            if (query.phone) {
                var user = await userModel.Model.findOne({ username: query.phone });
                if (user)
                    condition["user"] = user._id;
            }

            if (query.all) {
                options.limit = 1000;
                options.offset = 0;
            }

            var count = await profileModel.Model.count(condition);
            var profiles = await profileModel.Model.find(condition)
                .sort(options.sort)
                .skip(options.skip)
                .limit(options.limit);

            var resp = {
                list: count,
                profiles: profiles
            }

            profiles.forEach(profile => {
                if (profile && (!profile.phone || profile.phone == 'false'))
                    profile.phone = profile.phones[0]
            });

            Helper.successHandler(res, true, 200, resp);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: "Problem with data" })
        }
    },
    GET_DETAIL_ID: async function (req, res, next) {
        try {
            var params = req.params || {};
            if (!params.id)
                Helper.successHandler(res, false, 403, {}, { name: 'InvalidFormat', status: 403, message: 'Request invalid format' })

            var profile = await profileModel.Model.findById(params.id);
            if (profile && (!profile.phone || profile.phone == 'false'))
                profile.phone = profile.phones[0]
            if (profile)
                Helper.successHandler(res, true, 200, profile);
            else
                Helper.successHandler(res, false, 500, {}, { name: 'IDInvalid', status: 500, message: 'ID Invalid' });
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' })
        }
    },
    GET_INFO_BY_PATIENT_CODE: async function (req, res, next) {
        try {
            var query = req.query || {};
            console.log("query =========");
            // console.log(query);

            if ((!query.name || !query.sex || !query.birthday) && !query.patient_code) {
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR("InvalidFormat", "en", "Không đủ thông tin"));
            }

            // body = {
            //     patient_code: ,    // [option]
            //     name: ,        // full name
            //     date_of_birth: ,       // YYYY/MM/DD
            //     gender: ,      // male, female
            //     phone_number: '0915716171', // [option]
            //     selectedProvince: 711, // province_id // [option],
            //     bhyt_number: ,         // [option]
            //     cmnd: ,                    // [option]
            //  }

            switch (query.source) {
                case "hong_duc":
                    let data = await GetInfoHongDuc(query);

                    if (!data) { return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', resp.message)); }

                    if (data.result === 'false') { return Helper.successHandler(res, false, 500, data.error); }

                    return Helper.successHandler(res, true, 500, data);
                case "ung_buou":
                    var resp = await GetInfoUngBuou(query)
                    if (!resp.result)
                        return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', resp.message));
                        
                    return Helper.successHandler(res, true, 500, resp.data);
                default:
                    return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR("InvalidFormat", "en", "Chưa hỗ trợ. Vui lòng phát triển thêm"));
            }
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' })
        }
    },
    CREATE: async function (req, res, next) {
        try {
            var data = req.body.one_health_msg;
            if (!data)
                return Helper.successHandler(res, false, 403, {}, { name: 'InvalidFormat', status: 403, message: 'Request invalid format' });

            if (data.name)
                if (data.name.indexOf(' ') == -1)
                    data.first_name = data.name;
                else {
                    var nameOpt = ConvertNameToLastFrist(data.name);
                    data.first_name = nameOpt.first_name;
                    data.last_name = nameOpt.last_name;
                }

            var user = req.user;

            if (user.type == 2 || user.type == 3)
                data.user = req.user._id;


            if (data.phone)
                data.phones = [data.phone]

            if (data.relationship && data.relationship == 'owner') {
                var exist = await profileModel.Model.findOne({
                    user: data.user,
                    deleted: { $ne: true },
                    relationship: data.relationship
                })

                if (exist && exist._id)
                    return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi', 'Mỗi tài khoản chỉ có thể có 1 chủ tài khoản.'))
            }
            var profiles = await profileModel.Model.find({ user: data.user, deleted: { $ne: true } }, { _id: 1, name: 1, birthday: 1, last_name: 1, first_name: 1 })
            var count = profiles.length;
            if (LIMIT_PROFILE < (count + 1))
                return Helper.successHandler(res, false, 500, {}, { name: 'ProfileLimit', status: 500, message: `User just created ${LIMIT_PROFILE} profiles.` })

            var success = await CheckProfile(data)
            if (!success)
                return Helper.successHandler(res, false, 500, {}, { name: 'ExistProfile', status: 500, message: 'Profile is exsited' })

            var result = await profileModel.Model.create(data);

            console.log("result create == ", result);
            if (!result)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'vi'));

            Helper.successHandler(res, true, 200, result)

            if (result.relationship == 'owner') {
                var updateMain = await UpdateOwner(result.user, result._id)
            }
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' })
        }
    },
    UPDATE_BY_ID: async function (req, res, next) {
        try {
            var params = req.params || {};
            if (!params.id)
                Helper.successHandler(res, false, 403, {}, { name: 'InvalidFormat', status: 403, message: 'ID is required feild.' });

            var data = req.body.one_health_msg;

            console.log("data ", data);
            data._id = data._id || params.id
            var sameProfile = await CheckProfile(data, true);
            if (sameProfile)
                return Helper.successHandler(res, false, 500, {}, { name: 'IdInvalid', status: 500, message: 'ID invalid.' });

            if (!data)
                return Helper.successHandler(res, false, 403, {}, { name: 'InvalidFormat', status: 403, message: 'Update data invalid format' });
            if (data._id)
                delete data._id;

            if (data.name)
                if (data.name.indexOf(' ') == -1)
                    data.first_name = data.name;
                else {
                    var nameOpt = ConvertNameToLastFrist(data.name);
                    console.log(nameOpt);
                    data.first_name = nameOpt.first_name;
                    data.last_name = nameOpt.last_name;
                }

            if (typeof data.sex == 'number') {
                if (data.sex == 1)
                    data.sex = 'male';
                else
                    data.sex = 'female';
            }


            if (data.his_profile)
                data.his_profile.modified_time = new Date;

            if (data.phone && data.phone != ""){
                data.phones = [data.phone]
            }
            var updated = await profileModel.Model.update({ _id: params.id },
                {
                    $set: data
                });

                
            if (updated)
                Helper.successHandler(res, true, 200, updated);
            else
                return Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' })

            if (data.relationship == 'owner') {
                var updateMain = await UpdateOwner(null, params.id)
            }
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' })
        }
    },
    DELETE_BY_ID: async function (req, res, next) {
        try {
            var params = req.params || {};
            if (!params.id)
                Helper.successHandler(res, false, 403, {}, { name: 'InvalidFormat', status: 403, message: 'Request invalid format' });

            var deleted = await profileModel.Model.update({ _id: params.id }, { $set: { deleted: true } });
            if (deleted)
                Helper.successHandler(res, true, 200, deleted);
            else
                Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' });

        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 200, {}, { name: 'ProblemData', status: 200, message: 'Problem with data' })
        }
    },
    /* 
    * name REG_WITH_HIS
    * @param id { String } Id of profile.
    * @param profile { Object } Body data of profile  
    */
    REG_WITH_HIS: async function (req, res, next) {
        try {
            var params = req.params || {};
            var data = req.body.one_health_msg;
            var query = req.query || {};
            if (!params.id || !data || !data.profile)
                return Helper.successHandler(res, false, 403, {}, { name: 'InvalidFormat', status: 403, message: 'Request invalid format' });

            if (query.source != 'hongduc' && query.source != 'drkhoa')
                return Helper.successHandler(res, false, 403, {}, { name: 'InvalidFormat', status: 403, message: 'Request invalid format' });

            // console.log("data.profile ", data.profile);
            // {
            //     patient_name: ,		// full name
            //     date_of_birth: ,		// YYYY/MM/DD
            //     gender: ,		// male, female
            //     marital_status: , // 0: chua lạp gia dinh, 1 da lap gia dinh

            //     ward_name: ,
            //     full_address: ,
            //     phone_number: ,
            // }

            if (data.profile.name)
                if (data.profile.name.indexOf(' ') == -1)
                    data.profile.first_name = data.name;
                else {
                    var nameOpt = ConvertNameToLastFrist(data.profile.name);
                    console.log(nameOpt);
                    data.profile.first_name = nameOpt.first_name;
                    data.profile.last_name = nameOpt.last_name;
                }

            if (typeof data.profile.sex == 'number') {
                if (data.profile.sex == 1)
                    data.profile.sex = 'male';
                else
                    data.profile.sex = 'female';
            }

            data.profile._id = params.id;
            var sameProfile = await CheckProfile(data.profile, true);
            if (sameProfile)
                return Helper.successHandler(res, false, 500, {}, { name: 'IdInvalid', status: 500, message: 'ID invalid.' });
            var updateProfile = await profileModel.Model.update({ _id: params.id }, { $set: data.profile })
            var profile = await profileModel.Model.findOne({ _id: params.id });
            if (!profile)
                return Helper.successHandler(res, false, 500, { name: "IdInvalid", status: 500, message: "ID invalid" })

            if (data.source && data.source == 'drkhoa') {
                if (profile.drkhoa.patient_code)
                    return Helper.successHandler(res, true, 200, profile)
            } else
                if (profile.his_profile.patient_code)
                    return Helper.successHandler(res, true, 200, profile)


            var fullAddress = ""
            var symbol = ","
            if (profile.location) {
                if (profile.location.address) {
                    fullAddress += symbol + profile.location.address;
                    symbol = ","
                }

                if (profile.location.ward) {
                    fullAddress += symbol + profile.location.ward.vi_name;
                    symbol = ","
                }

                if (profile.location.district) {
                    fullAddress += symbol + profile.location.district.vi_name;
                    symbol = ","
                }

                if (profile.location.province) {
                    fullAddress += symbol + profile.location.province.vi_name;
                    symbol = ","
                }
            }
            var dataHIS = {
                patient_name: profile.name || (profile.last_name + ' ' + profile.first_name),
                date_of_birth: moment(profile.birthday).format("YYYY/MM/DD"),
                gender: profile.sex,
                marital_status: (profile.relationship == 'husband' || profile.relationship == 'wife') ? 1 : 0,
                ward_name: profile.location.ward.vi_name,
                full_address: fullAddress,
                phone_number: profile.phones[0],
                not_check_exist: data.not_check_exist ? 1 : 0
            }

            //Sync location OH && BVHD
            profile.location = await AddressGateway.HongDucAddressGateway(profile.location);
            //console.log(profile.location)
            if (profile.location.province)
                dataHIS.province_id = profile.location.province.province_id

            if (profile.location.district)
                dataHIS.district_id = profile.location.district.district_id;

            var hisServer = Constant.HIS_DEV;
            if (dataHIS.source == 'drkhoa') {
                hisServer = Constant.DRKHOA_DEV
            }
            header = {
                'Authorization': 'Basic ZGV2OmNudHQyMDIw',
                'Content-Type': 'application/json',
                'appKey': '55abbe84f48701bc8b3873c72c804bac7a70b3ed2_2942_droh'
            }
            if (data.source == 'drkhoa') {
                if (Constant.ENV != 'dev')
                    hisServer = Constant.DRKHOA_LIVE;
            } else {
                if (Constant.ENV != 'dev')
                    hisServer = Constant.HIS_LIVE;
            }

            var result = await Helper.RequestPromise({
                url: hisServer + Constant.HIS_REG_PATIENT,
                body: dataHIS,
                headers: header,
                json: true
            })

            console.log("result ===", result);

            if (!result || !result.success)
                return Helper.successHandler(res, false, 500, { name: 'ProblemDate', status: 500, message: 'Problem with data' })

            var updateProfile = {}
            if (data.source && data.source == 'drkhoa') {
                updateProfile.drkhoa = {
                    name: dataHIS.patient_name,
                    patient_code: result.data.patient_code,
                    sex: dataHIS.gender,
                    phone: dataHIS.phone_number
                }
            } else {
                updateProfile.his_profile = {
                    name: dataHIS.patient_name,
                    patient_code: result.data.patient_code,
                    sex: dataHIS.gender,
                    phone: dataHIS.phone_number
                }
            }


            var updatedProfile = await profileModel.Model.update({ _id: profile._id }, { $set: updateProfile })
            if (!updatedProfile)
                return Helper.successHandler(res, false, 500, { name: 'ProblemDate', status: 500, message: 'Problem with data' })

            Helper.successHandler(res, true, 200, updatedProfile)
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: 'ProblemData', status: 500, message: 'Problem with data' })
        }
    },
    UPDATE_OWNER_PROFILE: async function (req, res, next) {
        let params = req.params || {};

        let data = req.body.one_health_msg;

        if (!params.id) { Helper.successHandler(res, false, 403, {}, { name: 'InvalidFormat', status: 403, message: 'Request invalid format' }); }

        if (!data) { Helper.successHandler(res, false, 403, {}, { name: 'InvalidFormat', status: 403, message: 'Request invalid format' }); }

        let updateProfile = await UpdateOwnerProfile(data, params.id);

        if (!updateProfile) { return Helper.successHandler(res, false, 200, {}, { name: 'ProblemData', status: 200, message: 'Problem with data' }); }

        Helper.successHandler(res, true, 200, updateProfile);

    },
    SEARCH_HIS_PROFILES: async function (req, res, next) {
        try {
            var data = req.body.one_health_msg;
            if (!data)
                return Helper.successHandler(res, false, 403, {}, ErrUtil.GetERR("InvalidFormat", "en"));

            var HIS_SERVER = Constant.ENV == "dev" ? Constant.HIS_DEV : Constant.HIS_LIVE;
            var his_search = {};

            if (data.name)
                his_search.name = data.name;
            if (data.date_of_birth)
                his_search.date_of_birth = moment(data.date_of_birth).format("YYYY-MM-DD");
            if (data.gender)
                his_search.gender = data.gender;
            if (data.phone_number)
                his_search.phone_number = data.phone_number;
            if (data.bhyt_number)
                his_search.bhyt_number = data.bhyt_number;
            if (data.cmnd)
                his_search.cmnd = data.cmnd;
            if (data.patient_code)
                his_search.patient_code = data.patient_code;

            var his_profiles = await Helper.RequestPromise({
                url: HIS_SERVER + Constant.HIS_PROFILES_FIND,
                method: "POST",
                body: his_search,
                json: true,
                headers: {
                    appKey: Constant.HIS_TOKEN
                }
            });

            if (!his_profiles || his_profiles.success == "false" || !his_profiles.success)
                return Helper.successHandler(res, false, 500, {}, {
                    name: "HIS_ERROR",
                    message: his_profiles.error.message
                });


            console.log("HIS Response: ");
            console.log(JSON.stringify(his_profiles));

            var profiles = his_profiles.data;
            for (var i = 0; i < profiles.length; i++) {
                profiles[i].oh_profiles = [];
                let oh_profiles = await profileModel.Model
                    .findOne({ 'his_profile.patient_code': profiles[i].patient_code })
                    .select({ name: 1, phone: 1, birthday: 1, relationship: 1, _id: 1, sex: 1 });
                if (oh_profiles)
                    profiles[i].oh_profiles.push(oh_profiles);
            }
            return Helper.successHandler(res, true, 200, profiles);

        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: ex.message })
        }
    }
}

function ConvertNameToLastFrist(name) {
    name = name.trim();
    var arrName = name.split(' ');
    var firstName = arrName[arrName.length - 1].trim();
    var lastName = "";
    var symbol = ''
    for (var i = 0; i < arrName.length - 1; i++) {
        lastName += symbol + arrName[i];
        symbol = ' '
    }

    return {
        last_name: lastName,
        first_name: firstName
    }

}

async function CheckProfile(newProfile, isEdit) {
    console.log("CheckProfile");
    console.log("new Profile ", newProfile);
    if (!isEdit) {
        if (!newProfile.name)
            newProfile.name = newProfile.last_name + ' ' + newProfile.first_name;
        if (newProfile.relationship == 'owner') {
            var exist = await profileModel.Model.findOne({ user: newProfile.user, deleted: { $ne: true }, relationship: 'owner' })
            console.log("exsit ", exist);
        } else {
            var listProfile = await profileModel.Model.find({ user: newProfile.user, deleted: { $ne: true }, relationship: newProfile.relationship })
            var exist = false;
            listProfile.forEach((item) => {
                name = ""
                if (!item.name || item.name.trim() == "")
                    name = item.last_name + ' ' + item.first_name;
                else
                    name = item.name;


                console.log(name, newProfile.name, new Date(newProfile.birthday).toISOString(), new Date(item.birthday).toISOString())
                // if (name.toUpperCase() == newProfile.name.toUpperCase() && new Date(newProfile.birthday).toISOString()  == new Date(item.birthday).toISOString())
                if (name.toUpperCase() == newProfile.name.toUpperCase())
                    exist = true;
            })
        }

        if (exist)
            return exist

        return true;
    } else {
        // Edit 
        var exist = false;
        if (newProfile.relationship && (newProfile.name || (newProfile.first_name && newProfile.last_name))) {
            var thisProfile = await profileModel.Model.findOne({ _id: newProfile._id })
            if (!thisProfile)
                return true;

            console.log("newProfile.relationship,thisProfile.relationship ", newProfile.relationship, thisProfile.relationship)
            if ((newProfile.relationship == 'owner' || thisProfile.relationship == 'owner') && thisProfile.relationship != newProfile.relationship)
                return true;

            var profiles = await profileModel.Model.find({
                _id: { $ne: thisProfile._id },
                deleted: { $ne: true },
                user: thisProfile.user,
                relationship: newProfile.relationship
            });


            if (thisProfile.relationship == newProfile.relationship && (!profiles || profiles.length == 0))
                return false;

            if (profiles) {
                profiles.forEach(profile => {
                    profile.name = profile.name || (profile.last_name + ' ' + profile.first_name);
                    var name = newProfile.name || (newProfile.last_name + ' ' + newProfile.first_name);
                    console.log("thisProfile.name , name ", profile.name, name);
                    if (name.trim().toUpperCase() === profile.name.trim().toUpperCase())
                        exist = true;
                })
            }

            console.log("exist ==", exist);
            return exist;
        }

        return false;
    }

}

async function UpdateOwner(userId, profileId) {
    console.log("UpdateOwner == ");

    var profile = await profileModel.Model.findById(profileId)
    if (!userId)
        userId = profile.user;
    var user = await userModel.Model.findOne({ _id: userId });
    var userUpdate = {
        first_name: profile.first_name,
        last_name: profile.last_name,
        birthday: profile.birthday,
        sex: profile.sex == 'male' ? 1 : 2,
        ward: profile.location.ward.ward_id,
        district: profile.location.district.district_id,
        province: profile.location.province.province_id,
        address: profile.location.address
    }


    var route = '/users/:id'
    var server = Config.droh_api;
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
    })

    if (!result)
        return false

    console.log("result ==", result)
    return true
}

function GetInfoHongDuc(params) {
    return new Promise(async (relsove) => {
        try {
            if (!params.patient_code) {
                return {
                    result: false,
                    message: 'Không đủ thông tin.'
                }
            }
            let url = Config.droh_api + '/profiles/his_info?patient_code=' + params.patient_code + '&oh_token=' + params.oh_token;

            // var resp = await Helper.RequestPromise();

            return request({ url: url, method: 'GET', json: true, timeout: 10000 }, function (err, res, body) {
                if (err) { throw err; };

                if (body) { return relsove(body); }
            }, () => {
                return relsove();
            })
        } catch (error) {
            throw error;
        }
    })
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

        if (!params.patient_code) {
            return {
                result: false,
                message: 'Không đủ thông tin.'
            }
        }

        var url = Constant.UNG_BUOU_API + "/checkduplicate/post";
        var dataReq = {
            MaYTe: "",
            HoTen: "",
            GioiTinh: "",
            NamSinh: "",
            MaTinhThanh: ""
        }

        if (params.patient_code.indexOf('/') == -1 && params.patient_code.indexOf('701421.') == -1) {
            params.patient_code = '701421.' + params.patient_code;
        }

        dataReq.MaYTe = params.patient_code;

        var resp = await Helper.RequestPromise({
            url: url,
            method: 'POST',
            body: dataReq,
            json: true
        })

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

        var profile = await profileModel.Model.findOne({
            "ung_buou.patient_code": params.patient_code
        }).sort({ created_time: -1 })

        var result = [];
        if (resp) {
            if (resp.code && resp.code == '200' && resp.detail) {
                resp.detail.forEach(item => {
                    result.push({
                        patient_code: item.MaYTe,
                        name: item.TenBenhNhan,
                        sex: item.GioiTinh == 'T' ? "male" : "female",
                        birthday: '',
                        year_birthday: item.NamSinh,
                        // relative: Helper.ConvertVni2Uni((item.NguoiThan || '').trim()),
                        // phone: item.phone_number,
                        full_address: item.DiaChi,
                        ub_profile_code: item.SoHoSo
                    })
                })

                return {
                    result: true,
                    data: {
                        profile: profile,
                        ungbuou_profile: result[0] ? result[0] : {}
                    }
                }
            } else {
                return {
                    result: false,
                    message: 'Chưa tìm thấy thông tin bệnh nhân'
                }
            }
        } else {
            return {
                result: false,
                message: 'Chưa tìm thấy thông tin bệnh nhân'
            }
        }

    } catch (ex) {
        console.error(ex);
        return {
            result: false,
            message: 'Chưa tìm thấy thông tin bệnh nhân'
        }
    }
}

async function UpdateOwnerProfile(data, userId) {
    try {
        console.log("data UpdateOwnerProfile", data)
        var user = await userModel.Model.findOne({ _id: userId })
        let res = {};
        var userUpdate = {
            name: data.name,
            sex: data.sex,
            birthday: new Date(moment(data.birthday, "DD/MM/YYYY")),
            // email: "",
            province: data.location.province || null,
            district: data.location.district || null,
            ward: data.location.ward || null,
            address: data.location.address,
            last_name: data.last_name || '',
            first_name: data.first_name || '',
        }

        if (data.sex === 1) {
            data.sex = 'male';
        } else if (data.sex === 2) {
            data.sex = 'female';
        }

        if (data.name) {
            name = data.name;
            var arrName = name.split(" ");
            if (arrName.length > 1) {
                var lastAndMidleName = "";
                var i = 0;
                var symbol = "";
                while (i <= arrName.length - 2) {
                    lastAndMidleName += symbol + arrName[i];
                    symbol = " ";
                    i++;
                }
                userUpdate.last_name = lastAndMidleName;
                userUpdate.first_name = arrName[arrName.length - 1];
            }
        }

        //console.log('created data ', userUpdate)
        let { updated, profile } = Promise.all([
            await userModel.Model.update({ _id: user._id }, { $set: userUpdate }),
            await profileModel.Model.findOne({ user: user._id, relationship: 'owner' })
        ])
        // var updated = 
        // var profile = 

        if (profile) {
            // Create owner 
            var updatePro = {
                name: data.name,
                sex: data.sex,
                birthday: new Date(moment(data.birthday, 'DD/MM/YYYY')),
                last_name: userUpdate.last_name,
                first_name: userUpdate.first_name,
                location: { province: userUpdate.province, district: userUpdate.district, address: userUpdate.address, ward: userUpdate.ward || {} },
                phones: [user.username],
                names: [data.name],
                his_profile: { patient_code: data.patient_code }
            }
            res = await profileModel.Model.update({ _id: profile._id }, { $set: updatePro });
        } else {
            // Update owner
            var createdProfile = {
                user: user._id,
                relationship: "owner",
                name: data.name,
                sex: data.sex,
                birthday: new Date(moment(data.birthday, 'DD/MM/YYYY')),
                last_name: userUpdate.last_name,
                first_name: userUpdate.first_name,
                location: { province: userUpdate.province, district: userUpdate.district, address: userUpdate.address, ward: userUpdate.ward || {} },
                phones: [user.username],
                names: [data.name],
                his_profile: { patient_code: data.patient_code }
            }

            console.log('createdProfile ', createdProfile)

            res = await profileModel.Model.create(createdProfile);
        }

        if (data.profiles && data.profiles.length > 1) {
            for (let i = 1; i < data.profiles.length; i++) {
                let item = data.profiles[i];
                let profile = { location: { province: item.province, district: item.district, ward: item.ward || {}, address: item.address } }
                let name = data.name;
                let arrName = name.split(" ");
                if (arrName.length > 1) {
                    let lastAndMidleName = "";
                    let j = 0;
                    var symbol = "";
                    while (j <= arrName.length - 2) {
                        lastAndMidleName += symbol + arrName[j];
                        symbol = " ";
                        j++;
                    }
                    profile.last_name = lastAndMidleName;
                    profile.first_name = arrName[arrName.length - 1];
                }

                let createdProfile = {
                    user: user._id,
                    relationship: "other",
                    name: item.name,
                    last_name: profile.last_name,
                    first_name: profile.first_name,
                    sex: item.sex === 'male' ? 1 : 2,
                    birthday: new Date(moment(item.birthday, 'DD/MM/YYYY')),
                    location: profile.location,
                    phones: [item.phone],
                    names: [item.name],
                    his_profile: { patient_code: item.patient_code }
                }

                res = await profileModel.Model.create(createdProfile);
            }

        }
        return res;

    } catch (ex) {
        console.error(ex)
    }
}

module.exports.UpdateOwner = UpdateOwner;
module.exports.ConvertNameToLastFrist = ConvertNameToLastFrist;
module.exports.CheckProfile = CheckProfile;
