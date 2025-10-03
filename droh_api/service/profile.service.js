var Constant = require('../contants');
var moment = require('moment');
var Helper = require('../helper/helper')
var provinceModel = require('../models/province');
var districtModel = require('../models/district');
var wardModel = require('../models/ward');
var UserModel = require('../models/user')
async function SearchPatientHIS(params) {
    try {
        // var dataReq = {
        //     patient_code: '123', 	// [option]
        //     name: "Phạm Phú",		// full name
        //     date_of_birth: "1991/01/20",		// YYYY/MM/DD
        //     gender: "male",		// male, female
        //     phone_number: '0915716171', // [option]
        //     selectedProvince: 711,	// province_id // [option],
        //     bhyt_number: '1231231231',			// [option]
        //     cmnd: '123123123',					// [option]
        // }

        var dataReq = {}
        if (params.phone)
            dataReq.phone_number = params.phone;

        if (params.patient_code)
            dataReq.patient_code = params.patient_code

        var result = {
            result: false,
            message: ""
        }

        var serverHis = Constant.HIS_DEV;
        let token = Constant.HIS_TOKEN;
        let auth = Constant.HIS_AUTH;
        if (Constant.ENV != "dev") serverHis = Constant.HIS_LIVE;
        if (params.source == 'drkhoa') {
            serverHis = Constant.DRKHOA_DEV;
            if (Constant.ENV != "dev") serverHis = Constant.DRKHOA_LIVE;
            token = Constant.DRKHOA_TOKEN;
            auth = Constant.DRKHOA_AUTH;
        }

        var route = Constant.FIND_HIS_PROFILE;
        var headers = {
            Authorization: "Basic " + auth,
            appKey: token,
            "content-Type": "application/json"
        };

        var resData = await Helper.RequestPromise({
            url: serverHis + route,
            method: "POST",
            body: dataReq,
            headers: headers,
            json: true
        });

        // var resData = {
        //     "success": true,
        //     "error": {
        //         "code": 200,
        //         "message": "success"
        //     },
        //     "data": [
        //         {
        //             "person_id": 27942244,
        //             "name": "Võ Thị Thanh Bình",
        //             "gender": "female",
        //             "date_of_birth": "1976-03-31",
        //             "age": 43,
        //             "phone_number": "0839966758",
        //             "address_id": 27942242,
        //             "street": "20/56/4 Đường Số 8",
        //             "province_id": 701,
        //             "district_id": 70125,
        //             "ward_name": "Phường 11",
        //             "full_address": "20/56/4 Đường Số 8, Phường 11, Quận Gò Vấp, Thành phố Hồ Chí Minh",
        //             "patient_code": "299833"
        //         }
        //     ]
        // }

        if (resData) {
            if (resData.success) {
                result.result = true;
                result.data = resData.data
                return result
            } else {
                result.result = false;
                result.message = resData.error.message
                return result
            }
        } else {
            result.result = false;
            result.message = "Không tìm thấy dữ liệu.";
            return result
        }
    } catch (ex) {
        result.result = false;
        result.message = "Không tìm thấy dữ liệu.";
        return result
    }
}

async function SearchInfoDrOH(params) {
    try {
        console.log("== SearchInfoDrOH ==")
        if (!params.phone && !params.patient_code)
            return {
                result: false,
                message: "Bạn phải truyền số điện thoại hoặc mã bệnh nhân."
            }

        var searHis = await SearchPatientHIS(params);
        if (searHis.result && searHis.data) {
            let data = searHis.data;

            let user = data[0]
            let arrPhone = user.phone_number.split(/\D+/gi)

            if (arrPhone.length > 0 && Helper.ValidPhone(arrPhone[0])) {
              user.phone_number = arrPhone[0]
            } 
              
            user.phone_number = user.phone_number.replace(/\D/g, '');

            var userDroh = await UserModel.Model.findOne({ username: user.phone_number }, { _id: 1 })

            if (user.date_of_birth) {
                var arrDate = user.date_of_birth.split('-')
                if (arrDate.length > 1 && arrDate[1] == '00') {
                    user.date_of_birth = `${arrDate[0]}-01-01`;
                }
            }
            let resp = {
                name: user.name || "",
                sex: user.gender || "",
                birthday: moment(user.date_of_birth, 'YYYY-MM-DD').format('DD/MM/YYYY'),
            }

            var province = await provinceModel.FindProvinceWithHDId(user.province_id)
            var district = await districtModel.FindDistrictWithHDId(user.district_id)

            province = province.length > 0 ? province[0] : null;
            district = district.length > 0 ? district[0] : null;
            let disId = district.district_id
            console.log(user)
            if (!user.ward_name || user.ward_name == "") {
                disId = 99999
            }
            var ward = await wardModel.FindWihtNameAndDistrict(disId, user.ward_name);
            // console.log("test ward", ward)
            ward = ward.length > 0 ? JSON.parse(JSON.stringify(ward[0])) : null;

            resp.existed = false;
            // console.log()
            if (userDroh)
                resp.existed = true
            resp.province = province ? JSON.parse(JSON.stringify(province)) : null;
            resp.district = district ? JSON.parse(JSON.stringify(district)) : null;
            resp.ward = ward;
            resp.address = user.street || "";
            resp.patient_code = user.patient_code;
            if (user.phone_number.indexOf(' ') > -1) {
                user.phone_number.replace(new RegExp(' ', 'g'), '')
            }
            resp.username = user.phone_number
            resp.profiles = []
            for (let j = 0; j < data.length; j++) {
                let i = data[j];
                let pro = await provinceModel.FindProvinceWithHDId(i.province_id)
                let dis = await districtModel.FindDistrictWithHDId(i.district_id)

                pro = pro.length > 0 ? pro[0] : null;
                dis = dis.length > 0 ? dis[0] : null;
                let districtId = dis.district_id
                if (!i.ward_name || i.ward_name == "") {
                    districtId = 99999
                }
                let wad = await wardModel.FindWihtNameAndDistrict(districtId, i.ward_name);
                wad = wad.length > 0 ? wad[0] : null;
                resp.profiles.push({
                    name: i.name,
                    sex: i.gender,
                    birthday: moment(i.date_of_birth, 'YYYY-MM-DD').format('DD/MM/YYYY'),
                    province: pro ? JSON.parse(JSON.stringify(pro)) : null,
                    district: dis ? JSON.parse(JSON.stringify(dis)) : null,
                    ward: wad,
                    address: i.street,
                    patient_code: i.patient_code,
                    phone: i.phone_number
                })
            }


            return {
                result: true,
                data: resp
            }
        } else {
            return {
                result: false,
                message: searHis.message
            }
        }

    } catch (ex) {
        console.error(ex)
        return {
            result: false,
            message: "Không tìm thấy thông tin."
        };
    }
}


module.exports = {
    SearchPatientHIS: SearchPatientHIS,
    SearchInfoDrOH: SearchInfoDrOH
}