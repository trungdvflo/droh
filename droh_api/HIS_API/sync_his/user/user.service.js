var moment         = require('moment');
var Helper         = require('../../../helper/helper')
var HisPacApi      = require('./../sync_his.api');
var LogDebug       = require('../../../helper/log_debug');
var LogSync        = require('../../../helper/log_sync');
var CustomError    = require('../../../helper/custom_error');
var Constant       = require("../../../contants");
var TokenSecurity  = require("../../../helper/token_security");

var ProvinceModel  = require('../../../models/province');
var DistrictModel  = require('../../../models/district');
var WardModel      = require('../../../models/ward');
var UserModel      = require('../../../models/user');
var ProfileModel   = require('../../../models/profile');
var ProfileService = require('../../../service/profile.service');
var AccountModel   = require('../../../models/account');
var RedisConnect   = require('../../../helper/redis_connect');
var md5            = require('md5');
var HisPacApi      = require('./../sync_his.api');

const FIND_HIS_NEW_USER = '/api/patient_info/find4sync';
module.exports = {
  CreateUserFromHis: async (created_date_start, created_date_end, patient_code = false) => {
    try{
      if(patient_code){
        return await CreateOneUserFromHis(created_date_start, created_date_end, patient_code);
      }
      //REQ
      // {
      //   patient_code: 123456,     // [option]
      //   created_date_start: "YYYY-MM-DD",
      //   created_date_end: "YYYY-MM-DD",
      //   last_exam_start: "YYYY-MM-DD",    // [option]
      //   last_exam_end: "YYYY-MM-DD",    // [option]
      // }
      var dataUsers = await HisPacApi.requestHisPromise(FIND_HIS_NEW_USER, {created_date_start, created_date_end}, "POST");
      if(!dataUsers.success){
          throw new CustomError("ProblemData", "vi", dataUsers.error.message);
      }

      // var dataUsers = {
      //     "success": true,
      //     "error": {
      //         "code": 200,
      //         "message": "success"
      //     },
      //     "data": [
      //       {
      //           "person_id": 88138,
      //           "name": "TRẦN VĂN HOÁN",
      //           "gender": "male",
      //           "date_of_birth": "1969-01-01",
      //           "phone_number": "0979773758",
      //           "address_id": 1109,
      //           "street": "112 Nguyễn Ảnh Thủ",
      //           "province_id": 701,
      //           "district_id": 70137,
      //           "ward_name": "Xã Thới Tam Thôn",
      //           "full_address": "112 Nguyễn Ảnh Thủ, Xã Thới Tam Thôn, Huyện Hóc Môn, Thành phố Hồ Chí Minh",
      //           "patient_code": "88138",
      //           "created_date": "2019-09-05T06:35:30.000Z",
      //           "last_exam": "2019-09-05T06:35:30.000Z"
      //       },
      //       {
      //           "person_id": 88163,
      //           "name": "TỐNG DO HOÀN",
      //           "gender": "female",
      //           "date_of_birth": "1939-01-01",
      //           "phone_number": "0903.766 020",
      //           "address_id": 461,
      //           "street": "31 Võ Trường Toản",
      //           "province_id": 701,
      //           "district_id": 70103,
      //           "ward_name": "Phường Thảo Điền",
      //           "full_address": "31 Võ Trường Toản, Phường Thảo Điền, Quận 2, Thành phố Hồ Chí Minh",
      //           "patient_code": "88163",
      //           "created_date": "2019-09-05T06:45:34.000Z",
      //           "last_exam": "2019-09-05T06:45:34.000Z"
      //       },
      //     ]
      // }


      let listUsers = dataUsers.data;
      if(listUsers.length == 0){
         LogDebug.info("Danh sách tài khoản mới rỗng");
         return false;
      }

      let redis_key = "sync_his.user.list_new_patient";
      let list_runned = await RedisConnect.getValueFromKey(redis_key);
          list_runned = list_runned ? JSON.parse(list_runned) : [];

      let report = [];
      for (var i = 0; i < listUsers.length; i++) {
        let user = listUsers[i];
        if(list_runned.includes(user.patient_code)){
          console.log(user.patient_code + " exists in Redis, it will ignore");
          continue;
        }

        console.log("---------- User: "+user.name+ " - Phone:" +user.phone_number+ " -PatientCode: "+user.patient_code);
        let result = await CreateOneUserFromHis(created_date_start, created_date_end, user.patient_code);
        //let result = await CreateOneUserFromHis(created_date_start, created_date_end, "459641");
        console.log("//-------- END -------");

        //Save redis
        list_runned.push(user.patient_code);
        RedisConnect.setValueFromKey(redis_key, list_runned, 60*60*12);

        report.push({
          existed : result,
          name: user.name,
          phone: user.phone_number,
          patient_code: user.patient_code
        });
        // LogSync.userResult(report);
        // return report;
      }      
      LogSync.userResult(report);
      return report;
    }catch(ex){
        LogSync.userError(ex);
    }
  },
  GetListTicketByPatient: async (patient_code) => {
    try{
      let path = "/api/getOrderByPatient?id=" + patient_code; //option from, to
      //let results = await HisPacApi.requestPacPromise(path, {}, 'GET');
      let results = getOrderByPatientMockup();

      if (!results || results.status != "OK"){
        throw new CustomError("ProblemData", 'vi', results.error.message);
      }
      if (results.data && results.data.length  == 0){
        return [];
      }
      
      let list_ticket = [];
      let groups = {};
      for (var i = 0; i < results.data.length; i++) {
        let ticket = results.data[i];
            ticket = formatResultData(ticket);

        let groupId = ticket.ticketId;
        let item = {
            id: ticket.id,
            ticketItemId: ticket.ticketItemId,
            itemId: ticket.itemId,
            serviceName: ticket.serviceName,
            departmentName: ticket.departmentName,
            providerName: ticket.providerName,
            modality: ticket.modality,
            result: ticket.result,
            labData: ticket.labData ? ticket.labData : null,
            risData: ticket.risData ? ticket.risData : null
          }

        if (!groups[groupId]) {
          groups[groupId] = {
            patientId: ticket.patientId,
            ticketId: ticket.ticketId,
            orderDate: ticket.orderDate,
            items:[item]
          };
        }else{
          groups[groupId].items.push(item);
        }
      }

      for (let groupId in groups) {
        list_ticket.push(groups[groupId]);
      }

      return list_ticket;
    }catch(ex){
      LogDebug.error(ex);
      throw new CustomError(ex);
    }
  },
  GetListInvoice: async (patient_code, source = 'hong_duc') => {
    try{
      //Get Patient Info
      let path = "/api/patient_info/find4regist"
      let patient = await HisPacApi.requestHisPromiseNoLogin(path, { "patient_code": patient_code}, 'POST', false, source);

      if(!patient){
        throw new CustomError("ProblemData", 'vi', "Không tìm thấy dữ liệu từ HIS");
      }

      if (!patient.success){
        throw new CustomError("ProblemData", 'vi', "Lỗi từ HIS: " + patient.error.message);
      }

        patient = patient.data[0];

      console.log("patient HIS ====");
      console.log(patient);
      if(!patient){
        throw new CustomError("ProblemData", 'vi', "Không tìm thấy mã bệnh nhân này bên hệ thống HIS");
      }

          path = "/api/patients/getInvoices_outpatient"; //option from, to
      let results = await HisPacApi.requestHisPromise(path, { "patient_id": patient.person_id}, 'POST', false, source);
      //let results = getListInvoiceByPatientMockup();
      if(!results){
        throw new CustomError("ProblemData", 'vi', "Không tìm thấy dữ liệu từ HIS");
      }

      if (!results.success || results.success == "false"){
        throw new CustomError("ProblemData", 'vi', "Lỗi từ HIS: " + results.error ? results.error.message : "");
      }
      let invoices = results.data.invoices ? results.data.invoices : [];
      return invoices;

    }catch(ex){
      LogDebug.error(ex);
      throw new CustomError(ex);
    }
  }
}

async function CreateOneUserFromHis(created_date_start, created_date_end, patient_code){
  try{
      // Search filter by from date and to date.
      var resp = await SearchInfoDrOH({
          created_date_start,
          created_date_end,
          patient_code
      });

      var data = resp.data;
      var user = false;
      if (!data.existed){
          // Create User 
          if (data.name) {
              var info = Helper.ConvertNameToLastFrist(data.name);
              data.last_name = info.last_name.trim();
              data.first_name = info.first_name.trim();
          }
          var createUSer = {
              username: data.username,
              name: data.name,
              sex: data.sex == 'male' ? 1 : 2,
              birthday: new Date(moment(data.birthday,'DD/MM/YYYY')),
              province: data.province,
              district: data.district,
              ward: data.ward,
              address: data.address,
              type : 3, // patient 
              status : 1,
              wait_regis : true,
              is_sync_by : "hong_duc",
              password: md5("123456")
            }
            user = await UserModel.Model.create(createUSer)
            var secret = user._id + (new Date).getTime() + createUSer.password;
            var token = TokenSecurity.GeneraToken(secret, user._id);
            var updated = await UserModel.Model.update({ _id: user._id }, {
                secret: secret,
                token: token
            });
            var account = await AccountModel.Model.create({
                user: user._id,
                balance: 0,
                //current_payment : "",
                pendingPayments: []
            })
      }else{
          //Exist update profile 
          user = await UserModel.Model.findOne({ username : data.username, is_sync_hd : { $ne : 1 } })
      }
   
      if (user)
          var updateProfile = await UpdateOwnerProfile(data,user._id)
       // Create new Profile 
      // UpdateOwnerProfile(resp.data, user._id).then(suc => { }).catch(ex => { console.error('UpdateOwnerProfile WITH HIS', ex) })

      return {
          result : true,
          existed: data.existed
      };

      
  }catch(ex){
      LogSync.userError(ex);
      throw new CustomError(ex)
  }
}

async function SearchInfoDrOH(params) {
    try {
        console.log("== SearchInfoDrOH ==")
        if (!params.created_date_start && !params.created_date_end){
          throw new CustomError('ProblemData', 'en', 'Bạn phải truyền ngày bắt đầu và ngày kết thúc.');
        }

        //params.patient_code = '123';

        var searHis = await HisPacApi.requestHisPromise(FIND_HIS_NEW_USER, params, "POST");
        if(!searHis.success){
          throw new CustomError("ProblemData", "vi", searHis.error.message);
        }

        if(searHis.data.length == 0){
          throw new CustomError("ProblemData", "vi", "Mã bệnh nhân: " + params.patient_code + " danh sách profile his rỗng");
        }

        // var searHis = {
        //     "success": true,
        //     "error": {
        //         "code": 200,
        //         "message": "success"
        //     },
        //     "data": [
        //       {
        //           "person_id": 88138,
        //           "name": "TRẦN VĂN HOÁN",
        //           "gender": "male",
        //           "date_of_birth": "1969-01-01",
        //           "phone_number": "0979773758",
        //           "address_id": 1109,
        //           "street": "112 Nguyễn Ảnh Thủ",
        //           "province_id": 701,
        //           "district_id": 70137,
        //           "ward_name": "Xã Thới Tam Thôn",
        //           "full_address": "112 Nguyễn Ảnh Thủ, Xã Thới Tam Thôn, Huyện Hóc Môn, Thành phố Hồ Chí Minh",
        //           "patient_code": "88138",
        //           "created_date": "2019-09-05T06:35:30.000Z",
        //           "last_exam": "2019-09-05T06:35:30.000Z"
        //       },
        //       {
        //           "person_id": 88163,
        //           "name": "TỐNG DO HOÀN",
        //           "gender": "female",
        //           "date_of_birth": "1939-01-01",
        //           "phone_number": "0903.766 020",
        //           "address_id": 461,
        //           "street": "31 Võ Trường Toản",
        //           "province_id": 701,
        //           "district_id": 70103,
        //           "ward_name": "Phường Thảo Điền",
        //           "full_address": "31 Võ Trường Toản, Phường Thảo Điền, Quận 2, Thành phố Hồ Chí Minh",
        //           "patient_code": "88163",
        //           "created_date": "2019-09-05T06:45:34.000Z",
        //           "last_exam": "2019-09-05T06:45:34.000Z"
        //       },
        //     ]
        // }

        let data = searHis.data;
    
        let user = data[0];
            user.phone_number = user.phone_number.replace(/\D/g,'');
        console.log("[...user.phone_number] ======== ", user.phone_number);

        var userDroh = await UserModel.Model.findOne({username : user.phone_number},{ _id : 1  })

        if (user.date_of_birth){
            var arrDate = user.date_of_birth.split('-')
            if (arrDate.length > 1 && arrDate[1] == '00'){
                user.date_of_birth = `${arrDate[0]}-01-01`;
            }
        }
        let resp = {
            name: user.name || "",
            sex: user.gender || "",
            birthday: moment(user.date_of_birth, 'YYYY-MM-DD').format('DD/MM/YYYY'),
        }

        var province = await ProvinceModel.FindProvinceWithHDId(user.province_id)
        var district = await DistrictModel.FindDistrictWithHDId(user.district_id)

        province = province.length > 0 ? province[0] : null;
        district = district.length > 0 ? district[0] : null;

        if(!district){
            district = await DistrictModel.FindOneByIdWithPromise(99999);
        }

        let disId = district ? (district.district_id ? district.district_id : null) : null;
        console.log(user)
        if (!user.ward_name || user.ward_name == ""){
            disId = 99999
        }
        var ward = await WardModel.FindWihtNameAndDistrict(disId, user.ward_name);
        // console.log("test ward", ward)
        ward = ward.length > 0 ?  JSON.parse(JSON.stringify(ward[0])) : null;
   
        resp.existed = false;
        // console.log()
        if (userDroh)
            resp.existed = true 
        resp.province = province ? JSON.parse(JSON.stringify(province)) : null;
        resp.district = district ? JSON.parse(JSON.stringify(district)) : null;
        resp.ward = ward;
        resp.address = user.street || "";
        resp.patient_code = user.patient_code;
        resp.username =  user.phone_number;
        resp.profiles = []
        for (let j = 0; j < data.length; j++) {
            let i = data[j];
            let pro = await ProvinceModel.FindProvinceWithHDId(i.province_id)
            let dis = await DistrictModel.FindDistrictWithHDId(i.district_id)
            if(!dis){
                dis = await DistrictModel.FindOneByIdWithPromise(99999);
            }

            pro = pro.length > 0 ? pro[0] : null;
            dis = dis.length > 0 ? dis[0] : null;
            let districtId = dis ? (dis.district_id ? dis.district_id : null) : null;
            if (!i.ward_name || i.ward_name == ""){
                districtId = 99999
            }
            let wad = await WardModel.FindWihtNameAndDistrict(districtId, i.ward_name);
            wad = wad.length > 0 ? wad[0] : null;
            resp.profiles.push({
                name: i.name,
                sex: i.gender,
                birthday: moment(i.date_of_birth, 'YYYY-MM-DD').format('DD/MM/YYYY'),
                province: pro  ? JSON.parse(JSON.stringify(pro)) : null,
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


    } catch (ex) {
        LogSync.userError(ex);
        throw new CustomError(ex);
    }
}

async function UpdateOwnerProfile(data, userId) {
    try {
      console.log("data UpdateOwnerProfile", data)
      var user = await UserModel.Model.findOne({ _id: userId })
      
      var userUpdate = {
        name: data.name,
        sex: data.sex == 'male' ? 1 : 2,
        email: "",
        birthday: new Date(moment(data.birthday, 'DD/MM/YYYY')),
        province: data.province,
        district: data.district,
        ward: data.ward || {},
        address: data.address
  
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
  
      var updated = await UserModel.Model.update({
        _id: user._id
      }, {
          $set: userUpdate
        })
  
      var profile = await ProfileModel.Model.findOne({
        user: user._id,
        relationship: 'owner'
      })
  
      var owner_patient_code = false;
      if (!profile) {
        // Update owner
        var createdProfile = {
          user : user._id,
          relationship: "owner",
          name: data.name,
          sex: data.sex,
          birthday: new Date(moment(data.birthday, 'DD/MM/YYYY')),
          last_name : userUpdate.last_name,
          first_name : userUpdate.first_name,
          location: {
            province : userUpdate.province,
            district : userUpdate.district,
            address : userUpdate.address,
            ward : userUpdate.ward || {}
          },
          phones: [user.username],
          names: [data.name],
          his_profile: {
            patient_code: data.patient_code
          }
        }
        owner_patient_code = data.patient_code;
        console.log('createdProfile ',createdProfile)
  
        await ProfileModel.Model.create(createdProfile);
      }
  
      if (data.profiles.length > 1) {
        for (let i = 0; i < data.profiles.length; i++) {
          let item = data.profiles[i];
          if(owner_patient_code && owner_patient_code == item.patient_code){
            continue;
          }

          let profile = {
            location: {
              province: item.province,
              district: item.district,
              ward: item.ward || {},
              address: item.address
            }
          }
          let name = item.name;
          let arrName = name.split(" ");
          if (arrName.length > 1) {
            let lastAndMidleName = "";
            let j= 0;
            var symbol = "";
            while (j <= arrName.length - 2) {
              lastAndMidleName += symbol + arrName[j];
              symbol = " ";
              j++;
            }
            profile.last_name = lastAndMidleName;
            profile.first_name = arrName[arrName.length - 1];
          }
          
          let createdProfileOther = {
            user : user._id,
            relationship: "other",
            name: item.name,
            last_name : profile.last_name,
            first_name : profile.first_name,
            sex: item.sex,
            birthday: new Date(moment(item.birthday, 'DD/MM/YYYY')),
            location: profile.location,
            phones: [item.username],
            names: [item.name],
            his_profile: {
              patient_code: item.patient_code
            }
          }

          console.log("createdProfileOther ============== ");
          LogDebug.info(createdProfileOther);

          //---------- Check Profile -----------
          let checkProfile = await ProfileModel.Model.findOne({user: user._id, 'his_profile.patient_code': item.patient_code});
          if(checkProfile) continue;
          //------------------------------------
  
          await ProfileModel.Model.create(createdProfileOther);
        }
  
      }
  
    } catch (ex) {
      LogSync.userError(ex);
    }
  }

function formatResultData(result){
  try{
    if(!result.result) return result;

    if (result.modality == 'LAB') {
        let currentTime  = result.result.reportUrl ? result.result.reportUrl : "";
            //currentTime = reportUrl_arr[reportUrl_arr.length - 1];
            currentTime = replaceAll(currentTime, "/", "_")

        result.labData = {
            conclusion: (result.result.conclusion !== 'undefined') ? result.result.conclusion : '',
            description: (result.result.description !== 'undefined') ? result.result.description : '',
            reportUrl: {
                url: result.result.reportUrl,
                id: currentTime,
                url_mobile: "/his_api/sync_his/paraclinical/pac/report/" + currentTime
            }
        }

        if (result.result.images && result.result.images.length > 0) {
            var imageList = [];

            for (var k = 0; k < result.result.images.length; k++) {
                let currentTime  = result.result.images[k] ? result.result.images[k] : "";
                    //currentTime = reportImage_arr[reportImage_arr.length - 1];
                    currentTime = replaceAll(currentTime, "/", "_")

                var imageObj = {
                    url: result.result.images[k],
                    id: currentTime,
                    url_mobile: "/his_api/sync_his/paraclinical/pac/url/" + currentTime
                }
                imageList.push(imageObj)
            }

            result.labData['images'] = imageList
                
        }
    }else{//IF
      // ris Data 
        if (result.result.reportUrl){
            let currentTime  = result.result.reportUrl ? result.result.reportUrl: "";
                //currentTime = reportUrl_arr[reportUrl_arr.length - 1];
                currentTime = replaceAll(currentTime, "/", "_")

            result.risData = {
                conclusion: (result.result.conclusion !== 'undefined') ? result.result.conclusion : '',
                description: (result.result.description !== 'undefined') ? result.result.description: '',
                reportUrl: {
                    url: result.result.reportUrl,
                    id: currentTime,
                    url_mobile: "/his_api/sync_his/paraclinical/pac/report/" + currentTime
                }
            }
        }

        if (result.result.images && result.result.images.length > 0) {
            var imageList = []
            for (var k = 0; k < result.result.images.length; k++) {
                let currentTime  = result.result.images[k] ? result.result.images[k] : "";
                    //currentTime = reportImage_arr[reportImage_arr.length - 1];
                    currentTime = replaceAll(currentTime, "/", "_")

                var imageObj = {
                    url: result.result.images[k],
                    id: currentTime,
                    url_mobile: "/his_api/sync_his/paraclinical/pac/url/" + currentTime
                }
                imageList.push(imageObj)
            }

            result.risData['images'] = imageList
        }
    } 

    if(result.result.testList) 
      delete result.result.testList;
    
    return result;
  }catch(ex){
    LogSync.paracError(ex);
      throw new CustomError(ex);
  }
}

function replaceAll(str, find, replace) {
    return str.replace(new RegExp(find, 'g'), replace);
}

function getListInvoiceByPatientMockup(){
  return {
    success: true,
    data: {
      "invoices": [
      {
        "cashier_id" : "",
            "cashier_name": "Administrator",
            "amount": 100000,
            "invoice_code": "2T806660",
            "created_time": "2019-09-16T01:35:24.000Z",
            "returned": 0,
            "note": "",
            "enum_patient_type": 2,
            "enum_payment_type": 1,
            "created": "2019-09-16T01:35:10.000Z",
            "pay_receipt_id": 45009919,
            "enum_invoice_type": 1,
            "pay_return": 0,
            "total_price": 100000,
            "ins_paid_price": 0,
            "ticket_id": 43925541,
            "treatment_id": 43925541,
            "so_luu_tru": "",
            "so_hd": "",
            "icd10": "",
            "patient_price": 100000,
            "new_invoice_code": "",
            "refund_invoice_code": "",
            "enum_examination_type": 1,
            "deleted": 0,
            "total_returned_amount": 0,
            "bhyt": 0,
            "pay_payment_account_id": 43913431,
            "pay_payment_account_document_id": 0
      },
      {
          "cashier_id" : "",
          "cashier_name": "Cashier 07",
          "amount": 100000,
          "invoice_code": "2T806589",
          "created_time": "2019-09-09T06:49:05.000Z",
          "returned": 0,
          "note": "",
          "enum_patient_type": 2,
          "enum_payment_type": 1,
          "created": "2019-09-09T06:45:45.000Z",
          "pay_receipt_id": 45009834,
          "enum_invoice_type": 1,
          "pay_return": 0,
          "total_price": 100000,
          "ins_paid_price": 0,
          "ticket_id": 43922559,
          "treatment_id": 43922559,
          "so_luu_tru": "",
          "so_hd": "",
          "icd10": "",
          "patient_price": 100000,
          "new_invoice_code": "",
          "refund_invoice_code": "",
          "enum_examination_type": 1,
          "deleted": 0,
          "total_returned_amount": 0,
          "bhyt": 0,
          "pay_payment_account_id": 43913377,
          "pay_payment_account_document_id": 0
      }]
    },
      error: {
        code: 200,
        message: "Success"
      }
  }
}

function getOrderByPatientMockup(){
  return {
  "status": "OK",
  "data": [
    {
      "id": 352668,
      "patientId": 257173,
      "ticketId": 20345040,
      "ticketItemId": 20345368,
      "itemId": 220345368,
      "mobileId": null,
      "mobileCode": null,
      "mobileDate": null,
      "orderDate": "2014-07-17 10:50:24",
      "updateDate": "2014-07-17 11:40:39",
      "orderStatus": "4",
      "accessionId": "CR201407170041",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XQ tim phổi thẳng",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": "BS Châu Khắc Tuấn",
      "modality": "CR",
      "deleted": "0",
      "result": {
        "resultCode": "CR201407170041",
        "performedDate": "2014-07-17 11:40:39",
        "conclusion": "Hình ảnh XQuang ngực trong giới hạn bình thường \n",
        "description": "Mô tả hình ảnh:\n   -  Bóng tim không lớn.\n   -  Các mạch máu lớn: Không ghi nhận bất thường \n   -  Khí quản: Không lệch.\n   -  Trung thất: Trung thất không mở rộng.\n   -  Phế trường: Không ghi nhận tổn thương nhu mô phổi hai bên.\n   -  Màng phổi: Không dày màng phổi. Không tràn dịch tràn khí màng phổi.\n   -  Bộ xương và mô mềm thành ngực: Không ghi nhận bất thường. \n   -  Ghi nhận khác: Không có. \n",
        "descriptionJSON": null,
        "comments": null,
        "machine": null,
        "placePerformedName": "HĐ III CĐHA",
        "performedName": "Ths Lương Công Minh  ",
        "reportUrl": "/api/report/ris/6f6d774e6b5856416a34343d4575614b337275583262733d",
        "images": [
          "/api/image/ris/48474c48332f6d6a6a56733d643068716b78706d7a68383d"
        ]
      }
    },
    {
      "id": 353421,
      "patientId": 257173,
      "ticketId": 20365253,
      "ticketItemId": 20365255,
      "itemId": 220365255,
      "mobileId": null,
      "mobileCode": null,
      "mobileDate": null,
      "orderDate": "2014-07-18 13:09:15",
      "updateDate": "2014-07-18 13:13:36",
      "orderStatus": "4",
      "accessionId": "LAB201407180415",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN SGOT - SGPT - GGT",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": "BS Châu Khắc Tuấn",
      "modality": "LAB",
      "deleted": "0"
    },
    {
      "id": 353422,
      "patientId": 257173,
      "ticketId": 20365253,
      "ticketItemId": 20365257,
      "itemId": 220365257,
      "mobileId": null,
      "mobileCode": null,
      "mobileDate": null,
      "orderDate": "2014-07-18 13:09:15",
      "updateDate": "2014-07-18 13:13:37",
      "orderStatus": "4",
      "accessionId": "LAB201407180416",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN UREA máu",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": "BS Châu Khắc Tuấn",
      "modality": "LAB",
      "deleted": "0"
    },
    {
      "id": 353423,
      "patientId": 257173,
      "ticketId": 20365253,
      "ticketItemId": 20365259,
      "itemId": 220365259,
      "mobileId": null,
      "mobileCode": null,
      "mobileDate": null,
      "orderDate": "2014-07-18 13:09:14",
      "updateDate": "2014-07-18 13:13:37",
      "orderStatus": "4",
      "accessionId": "LAB201407180417",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN CREATININE máu",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": "BS Châu Khắc Tuấn",
      "modality": "LAB",
      "deleted": "0"
    },
    {
      "id": 906800,
      "patientId": 257173,
      "ticketId": 33387953,
      "ticketItemId": 33388535,
      "itemId": 233388535,
      "mobileId": null,
      "mobileCode": null,
      "mobileDate": null,
      "orderDate": "2016-09-06 09:52:42",
      "updateDate": "2016-09-06 10:24:38",
      "orderStatus": "4",
      "accessionId": "CR201609060052",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XQ cổ chân (P) T+N",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": "BS Nguyễn Trà",
      "modality": "CR",
      "deleted": "0",
      "result": {
        "resultCode": "CR201609060040",
        "performedDate": "2016-09-06 10:24:38",
        "conclusion": "Không phát hiện tổn thương xương cổ chân (P) trên phim. \n",
        "description": "-  Cấu trúc phần thấp hai xương cẳng chân: Không ghi nhận bất thường.\n-  Cấu trúc xương gót, xương sên: Không ghi nhận bất thường.\n-  Khe khớp cổ chân: Không hẹp khe khớp.\n-  Mô mềm: Không ghi nhận bất thường.\n-  Ghi nhận khác: Không có.",
        "descriptionJSON": null,
        "comments": null,
        "machine": null,
        "placePerformedName": "HĐ III CĐHA",
        "performedName": "BS Phạm Nguyên Vũ",
        "reportUrl": "/api/report/ris/51377335394f2b6656784d3d415a347246536e717a62553d",
        "images": [
          "/api/image/ris/53357878714a5836486e733d4b73714a367146785a796f3d",
          "/api/image/ris/4f344233545538546d366b3d4474717a69766f3159544d3d"
        ]
      }
    },
    {
      "id": 906801,
      "patientId": 257173,
      "ticketId": 33387953,
      "ticketItemId": 33388574,
      "itemId": 233388574,
      "mobileId": null,
      "mobileCode": null,
      "mobileDate": null,
      "orderDate": "2016-09-06 09:53:44",
      "updateDate": "2016-09-06 10:25:11",
      "orderStatus": "4",
      "accessionId": "CR201609060053",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XQ Cột sống thắt lưng T + N + cúi - ngữa",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": "BS Nguyễn Trà",
      "modality": "CR",
      "deleted": "0",
      "result": {
        "resultCode": "CR201609060041",
        "performedDate": "2016-09-06 10:25:11",
        "conclusion": "Dày xương dưới sụn các đốt sống thắt lưng.",
        "description": "- Trục cột sống thắt lưng: Không thấy bất thường. Không thấy vẹo lệch cột sống hay trượt đốt sống.\n- Cấu trúc các đốt sống thắt lưng: Dày xương dưới sụn các đốt sống thắt lưng.\n- Đĩa đệm: Không thấy hẹp các khoảng đĩa đệm.\n- Lỗ liên hợp:  Không hẹp các lỗ liên hợp.\n- Mô mềm cạnh sống: Không ghi nhận bất thường.\n- Ghi nhận khác: Không có.",
        "descriptionJSON": null,
        "comments": null,
        "machine": null,
        "placePerformedName": "HĐ III CĐHA",
        "performedName": "BS Phạm Nguyên Vũ",
        "reportUrl": "/api/report/ris/6a75736469545354442f553d79504b35543035792b376b3d",
        "images": [
          "/api/image/ris/74754b6e7834744961334d3d4e532f78673954566e52493d",
          "/api/image/ris/4d4d442b3439493956426f3d6a527237785a65313930413d",
          "/api/image/ris/6d7864363864797138556b3d75612b5648704f657532773d",
          "/api/image/ris/5745433276306e2b3461383d327a4a564158517045376b3d"
        ]
      }
    },
    {
      "id": 866690,
      "patientId": 257173,
      "ticketId": 32415624,
      "ticketItemId": 32415828,
      "itemId": 232415828,
      "mobileId": null,
      "mobileCode": null,
      "mobileDate": null,
      "orderDate": "2016-07-16 10:35:40",
      "updateDate": "2016-07-16 11:08:28",
      "orderStatus": "4",
      "accessionId": "CR201607160037",
      "notes": null,
      "diagnosis": "TRUOC L5S1",
      "serviceName": "XQ Cột sống thắt lưng T + N + cúi - ngữa",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": "BS Nguyễn Ngọc Minh Nhật",
      "modality": "CR",
      "deleted": "0",
      "result": {
        "resultCode": "CR201607160036",
        "performedDate": "2016-07-16 11:08:28",
        "conclusion": "Trượt L5 ra trước độ I ; gãy eo cung sau L5.\nVỡ xương mặt dưới-trước thân sống L5 ; xơ xương thân sống L4,L5. ",
        "description": "- Cúi tối đa và ngữa tối đa kém ; trượt L5 ra trước độ I; gãy eo cung sau L5.\n- Cấu trúc các đốt sống thắt lưng: vỡ xương mặt dưới-trước thân sống L5 ; xơ xương thân sống L4,L5.\n- Đĩa đệm: Không thấy hẹp các khoảng đĩa đệm.\n- Lỗ liên hợp:  Không hẹp các lỗ liên hợp.\n- Mô mềm cạnh sống: Không ghi nhận bất thường.\n- Ghi nhận khác: Không có.",
        "descriptionJSON": null,
        "comments": null,
        "machine": null,
        "placePerformedName": "HĐ III CĐHA",
        "performedName": "BS CKI Dương Quang Hùng",
        "reportUrl": "/api/report/ris/494a6b46636e466538616b3d734878716475665436464d3d",
        "images": [
          
        ]
      }
    },
    {
      "id": 2313589,
      "patientId": 257173,
      "ticketId": 45208603,
      "ticketItemId": 45208967,
      "itemId": 245208967,
      "mobileId": null,
      "mobileCode": null,
      "mobileDate": null,
      "orderDate": "2018-04-05 09:53:25",
      "updateDate": "2018-04-05 10:31:21",
      "orderStatus": "4",
      "accessionId": "MR201804050004",
      "notes": null,
      "diagnosis": "TD THOÁT VỊ ĐĨA ĐỆM CSTL",
      "serviceName": "MRI cột sống thắt lưng không thuốc cản quang",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": "BS Kim Thái Quang",
      "modality": "MR",
      "deleted": "0",
      "result": {
        "resultCode": "MR201804050003",
        "performedDate": "2018-04-05 10:31:21",
        "conclusion": "- Trượt đốt sống L5 ra trước độ I, lồi đĩa đệm tầng L5/S1 ra sau trung tâm # 5mm, đè nhẹ mặt trước bao màng cứng, không thấy chèn ép rễ thần kinh gai sống trên phim, gãy eo cung sau L5 hai bên.\n- Gai xương thoái hóa thân sống thắt lưng L5; thoái hóa mỡ thân sống thắt lưng L4, L5; thoái hóa mòn thân sống thắt lưng L4, L5; thoái hóa mất nước đĩa đệm tầng L5/S1; thoái hóa khớp sau khớp liên mấu tầng L5/S1.",
        "description": "- Tín hiệu tủy vùng chóp cùng thấy được bình thường.\n- Trượt đốt sống L5 ra trước độ I, lồi đĩa đệm tầng L5/S1 ra sau trung tâm # 5mm, đè nhẹ mặt trước bao màng cứng, không thấy hẹp ống sống và lổ liên hợp, không thấy chèn ép rễ thần kinh gai sống trên phim, gãy eo cung sau L5 hai bên.\n- Gai xương thoái hóa thân sống thắt lưng L5; thoái hóa mỡ thân sống thắt lưng L4, L5; thoái hóa mòn thân sống thắt lưng L4, L5; thoái hóa mất nước đĩa đệm tầng L5/S1; thoái hóa khớp sau khớp liên mấu tầng L5/S1; không thấy xẹp thân sống và dày dây chằng vàng cột sống thắt lưng trên phim.\n- Các tầng khác trên phim: Không thấy thoát vị hay lồi đĩa đệm; ống sống không hẹp, các lổ liên hợp và rễ thần kinh gai sống tương ứng hai bên thấy được trên phim trong giới hạn bình thường.\n- Không thấy bất thường phần mềm cạnh sống.",
        "descriptionJSON": null,
        "comments": null,
        "machine": "MRI ACHIEVA 1.5 TESLA",
        "placePerformedName": "HĐ III CĐHA",
        "performedName": "BS CKI Dương Quang Hùng",
        "reportUrl": "/api/report/ris/737a4b31473561733459633d79514a5174546864354b453d",
        "images": [
          "/api/image/ris/307578545a345741702f413d7271515132767833356e386e537251664d4e756d55673d3d"
        ]
      }
    },
    {
      "id": 1846904,
      "patientId": 257173,
      "ticketId": 37325173,
      "ticketItemId": 37325681,
      "itemId": 237325681,
      "mobileId": null,
      "mobileCode": null,
      "mobileDate": null,
      "orderDate": "2017-04-04 10:43:27",
      "updateDate": "2017-04-04 11:56:56",
      "orderStatus": "4",
      "accessionId": "MR201704040006",
      "notes": null,
      "diagnosis": "TD TV ĐĨA ĐỆM CSTL",
      "serviceName": "MRI cột sống thắt lưng không thuốc cản quang",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": "BS Kim Thái Quang",
      "modality": "MR",
      "deleted": "0",
      "result": {
        "resultCode": "MR201704040006",
        "performedDate": "2017-04-04 11:56:56",
        "conclusion": "- Trượt đốt sống L5 ra trước độ I, lồi đĩa đệm tầng L5/S1 ra sau trung tâm # 5mm, đè nhẹ mặt trước bao màng cứng, không thấy chèn ép rễ thần kinh gai sống trên phim, gãy eo cung sau L5 hai bên.\n- Gai xương thoái hóa thân sống thắt lưng L5; thoái hóa mỡ thân sống thắt lưng L4,L5; thoái hóa mòn thân sống thắt lưng L4,L5; thoái hóa mất nước đĩa đệm tầng L5/S1; thoái hóa khớp sau khớp liên mấu tầng L5/S1.\n\n",
        "description": "- Tín hiệu tủy vùng chóp cùng thấy được bình thường.\n- Trượt đốt sống L5 ra trước độ I, lồi đĩa đệm tầng L5/S1 ra sau trung tâm # 5mm, đè nhẹ mặt trước bao màng cứng, không thấy hẹp ống sống và lổ liên hợp, không thấy chèn ép rễ thần kinh gai sống trên phim, gãy eo cung sau L5 hai bên.\n- Gai xương thoái hóa thân sống thắt lưng L5; thoái hóa mỡ thân sống thắt lưng L4,L5; thoái hóa mòn thân sống thắt lưng L4,L5; thoái hóa mất nước đĩa đệm tầng L5/S1; thoái hóa khớp sau khớp liên mấu tầng L5/S1; không thấy xẹp thân sống và dày dây chằng vàng cột sống thắt lưng trên phim.\n- Các tầng khác trên phim: Không thấy thoát vị hay lồi đĩa đệm; ống sống không hẹp, các lổ liên hợp và rễ thần kinh gai sống tương ứng hai bên thấy được trên phim trong giới hạn bình thường.\n- Không thấy bất thường phần mềm cạnh sống.\n",
        "descriptionJSON": null,
        "comments": null,
        "machine": "MRI ACHIEVA 1.5 TESLA",
        "placePerformedName": "HĐ III CĐHA",
        "performedName": "BS CKI Dương Quang Hùng",
        "reportUrl": "/api/report/ris/5a734b34426b6a693977453d754f346b6532794a2b6c593d",
        "images": [
          "/api/image/ris/4b4859572b736e422f78303d35676b74784447303153593d"
        ]
      }
    },
    {
      "id": 2962606,
      "patientId": 257173,
      "ticketId": 57174168,
      "ticketItemId": 57175739,
      "itemId": 257175739,
      "mobileId": null,
      "mobileCode": null,
      "mobileDate": null,
      "orderDate": "2019-06-29 14:08:28",
      "updateDate": "2019-06-29 14:21:36",
      "orderStatus": "4",
      "accessionId": "US201906290126",
      "notes": null,
      "diagnosis": null,
      "serviceName": "SA vùng tuyến mang tai",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": "BS CKII Lê Văn Hoài",
      "modality": "US",
      "deleted": "0",
      "result": {
        "resultCode": "US201906290125",
        "performedDate": "2019-06-29 14:21:28",
        "conclusion": "- Viêm tuyến mang tai bên (T).\n- Hạch vùng cổ 2 bên.",
        "description": "* Tuyến mang tai bên (T) to, cấu trúc không đồng nhất, ống tuyến dãn,  tăng sinh mạch máu, trong mô tuyến có hạch d# 16x10mm, còn rốn hạch, có tưới máu ở rốn hạch.\n* Tuyến dưới hàm hai bên và tuyến mang tai bên (P)  không to, cấu trúc đồng nhất,  không thấy tổn thương khu trú\n* Vùng cổ (T) có nhiều hạch echo kém dmax# 30x20mm, còn rốn hạch, doppler (-).\n* Vùng cổ (P) có vài hạch echo kém dmax# 16x6mm, không thấy rốn hạch, doppler (-).\n* Tuyến giáp hai bên không to, cấu trúc đồng nhất",
        "descriptionJSON": null,
        "comments": null,
        "machine": "PHILIPS HD7",
        "placePerformedName": "HĐ III CĐHA",
        "performedName": "BS CKI Trần Nguyễn Ngọc Thanh Thanh",
        "reportUrl": "/api/report/ris/4137517470356571657a733d366731725251614d354f633d",
        "images": [
          "/api/image/ris/3455666c703942556b73383d465a377039495246495a774c32736e76354d4a7679773d3d",
          "/api/image/ris/4c594f7379627474756d673d716853756352795846385374547a4d767071615436773d3d",
          "/api/image/ris/74375175645448656d4d513d384a524d4e426562707054362f784d68772b4f7830673d3d",
          "/api/image/ris/6178594e5a6974723041733d7571496c514a41756e72755943414f35307a343235673d3d",
          "/api/image/ris/5a6e3148716d676d3841513d33587562447775434949417a494831745549793332413d3d",
          "/api/image/ris/77476a71764c774d694c553d486e757a3178595766303765664c55772f6e35786e413d3d"
        ]
      }
    },
    {
      "id": 3086523,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446418,
      "itemId": 359446418,
      "mobileId": "5d771199b7d4821ba21d4675",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 11:07:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 11:06:35",
      "orderStatus": "4",
      "accessionId": "LAB201909100881",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN Cyfra 21-1",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "LAB",
      "deleted": "0",
      "result": {
        "resultCode": "100919-1321",
        "dateIn": "2019-09-10 10:20:00",
        "dateGet": null,
        "comment": null,
        "doctorOrder": null,
        "placeOrder": "PHÒNG KHÁM",
        "placeObject": "PK DR.OH",
        "reportUrl": "/api/report/lab/6a5732754862306b312f6b3d6572796247394561734b734e655161586b2f6f6174413d3d",
        "isResultLater": false,
        "testList": [
          {
            "testCode": "010TPTTBM      ",
            "testName": "* TPT tế bào máu bằng máy đếm Laser",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "012WBC         ",
            "testName": "        WBC",
            "result": "7.47",
            "normalRange": "4.5 - 10.5                          ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "013NEU%        ",
            "testName": "        NEU %",
            "result": "74.3",
            "normalRange": "43.0 - 72.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "014LYM%        ",
            "testName": "        LYM%",
            "result": "15.9",
            "normalRange": "18.0 - 43.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "017MONO%       ",
            "testName": "        MONO%",
            "result": "5.8",
            "normalRange": "4.0 - 12.0                          ",
            "unit": "%              "
          },
          {
            "testCode": "018EOS%        ",
            "testName": "        EOS%",
            "result": "3.6",
            "normalRange": "0.0 - 8.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "019BASO%       ",
            "testName": "        BASO%",
            "result": "0.4",
            "normalRange": "0.0 - 2.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "020NEU         ",
            "testName": "        NEU",
            "result": "5.55",
            "normalRange": "1.8 - 7.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "021LYM         ",
            "testName": "        LYM",
            "result": "1.19",
            "normalRange": "1.0 - 4.8                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "024MON         ",
            "testName": "        MONO",
            "result": "0.43",
            "normalRange": "0.2 - 0.9                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "025EOS         ",
            "testName": "        EOS",
            "result": "0.27",
            "normalRange": "0.0 - 0.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "026BASO        ",
            "testName": "        BASO",
            "result": "0.03",
            "normalRange": "0.0 - 0.4                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "027RBC         ",
            "testName": "        RBC",
            "result": "4.7",
            "normalRange": "4.0 - 5.4                           ",
            "unit": "T/mm3          "
          },
          {
            "testCode": "028HGB         ",
            "testName": "        HGB",
            "result": "14.5",
            "normalRange": "11.0 - 15.5                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "029HCT         ",
            "testName": "        HCT",
            "result": "40.8",
            "normalRange": "34.4 - 48.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "030MCV         ",
            "testName": "        MCV",
            "result": "86.8",
            "normalRange": "80.0 - 97.0                         ",
            "unit": "um3            "
          },
          {
            "testCode": "031MCH         ",
            "testName": "        MCH",
            "result": "30.9",
            "normalRange": "27.0 - 33.0                         ",
            "unit": "pg             "
          },
          {
            "testCode": "032MCHC        ",
            "testName": "        MCHC",
            "result": "35.5",
            "normalRange": "31.0 - 36.0                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "033RDW         ",
            "testName": "        RDW",
            "result": "12.8",
            "normalRange": "11.0 - 14.5                         ",
            "unit": "%              "
          },
          {
            "testCode": "034PLT         ",
            "testName": "        PLT",
            "result": "264.0",
            "normalRange": "150.0 - 440.0                       ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "035MPV         ",
            "testName": "        MPV",
            "result": "10.3",
            "normalRange": "6.0 - 11.0                          ",
            "unit": "um3            "
          },
          {
            "testCode": "129GLU         ",
            "testName": "Glucose",
            "result": " 5.44",
            "normalRange": "4.1 - 6.6                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "140URE         ",
            "testName": "Urea",
            "result": " 6.27",
            "normalRange": "1.7 - 8.3                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "141CRE         ",
            "testName": "Creatinine",
            "result": " 87.84",
            "normalRange": "62.0 - 115.0                        ",
            "unit": "µmol/L         "
          },
          {
            "testCode": "143CHO         ",
            "testName": "Cholesterol Total",
            "result": " 3.81",
            "normalRange": "<5.2                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "144TRI         ",
            "testName": "Triglycerides",
            "result": " 0.90",
            "normalRange": "<2.3                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "145HDL         ",
            "testName": "HDL  Cholesterol",
            "result": " 1.20",
            "normalRange": ">1.0                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "146LDL         ",
            "testName": "LDL Cholesterol",
            "result": " 2.20",
            "normalRange": "<3.9                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "155AST         ",
            "testName": "AST (SGOT)",
            "result": " 16.69",
            "normalRange": "<37.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "156ALT         ",
            "testName": "ALT (SGPT)",
            "result": " 29.67",
            "normalRange": "<40.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "208Cyfra21-1   ",
            "testName": "Cyfra 21-1",
            "result": " 1.67",
            "normalRange": "<3.30                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "211H.P         ",
            "testName": "H.Pylory ( Rapid test)",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "361CEA         ",
            "testName": "CEA",
            "result": " 2.11",
            "normalRange": "< 5.0                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "364CA19-9      ",
            "testName": "CA 19 - 9",
            "result": " 15.39",
            "normalRange": "< 33.0                              ",
            "unit": "U/mL           "
          },
          {
            "testCode": "430PSAtotal    ",
            "testName": "PSA total",
            "result": " 0.471",
            "normalRange": "< 4.0                               ",
            "unit": "ng/mL          "
          },
          {
            "testCode": "501PTNT        ",
            "testName": "* Nước tiểu 10 thông số",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "502            ",
            "testName": "COLOR",
            "result": "Yellow",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502A           ",
            "testName": "CLARITY",
            "result": "Clear",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502BLO         ",
            "testName": "Blood",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Blo/µl         "
          },
          {
            "testCode": "503UURO        ",
            "testName": "Urobilinogen",
            "result": "0.19",
            "normalRange": "0.0 - 1.0                           ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "504UBIL        ",
            "testName": "Bilirubin",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "505UNIT        ",
            "testName": "Nitrite",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "506UKET        ",
            "testName": "Ketones",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "507UGLU        ",
            "testName": "Glucose",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "508UPH         ",
            "testName": "pH",
            "result": "8.5",
            "normalRange": "5.5 - 7.0                           ",
            "unit": null
          },
          {
            "testCode": "509USG         ",
            "testName": "S.G(tỷ trọng)",
            "result": "1.020",
            "normalRange": "1.010 - 1.025                       ",
            "unit": null
          },
          {
            "testCode": "510ULEU        ",
            "testName": "Leukocytes",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Leu/µl         "
          },
          {
            "testCode": "514UPRO        ",
            "testName": "Protein",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          }
        ]
      }
    },
    {
      "id": 3086524,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446419,
      "itemId": 359446419,
      "mobileId": "5d771199b7d4821ba21d4677",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 10:53:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 10:52:19",
      "orderStatus": "4",
      "accessionId": "CR201909100054",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XQ tim phổi thẳng",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "CR",
      "deleted": "0",
      "result": {
        "resultCode": "CR201909100068",
        "performedDate": "2019-09-10 10:52:19",
        "conclusion": "Không phát hiện tổn thương tim- phổi trên phim",
        "description": "   -  Bóng tim không lớn.\n   -  Các mạch máu lớn: Không ghi nhận bất thường \n   -  Khí quản: Không lệch.\n   -  Trung thất: Trung thất không mở rộng.\n   -  Phế trường: Không ghi nhận tổn thương nhu mô phổi hai bên.\n   -  Màng phổi: Không dày màng phổi. Không tràn dịch tràn khí màng phổi.\n   -  Bộ xương và mô mềm thành ngực: Hạn chế khảo sát trên cửa sổ nhu mô",
        "descriptionJSON": null,
        "comments": null,
        "machine": "X QUANG KTS",
        "placePerformedName": "HĐ III CĐHA",
        "performedName": "BS CKI Dương Quang Hùng",
        "reportUrl": "/api/report/ris/52514f41417a5167474a773d5839546d574d6a696849553d",
        "images": [
          "/api/image/ris/516d6c4d596b31385738453d682b356e6d6e376f676c384a6f7178626a6b663472413d3d"
        ]
      }
    },
    {
      "id": 3086525,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446420,
      "itemId": 359446420,
      "mobileId": "5d771199b7d4821ba21d4679",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 11:07:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 11:06:35",
      "orderStatus": "4",
      "accessionId": "LAB201909100882",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN CEA",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "LAB",
      "deleted": "0",
      "result": {
        "resultCode": "100919-1321",
        "dateIn": "2019-09-10 10:20:00",
        "dateGet": null,
        "comment": null,
        "doctorOrder": null,
        "placeOrder": "PHÒNG KHÁM",
        "placeObject": "PK DR.OH",
        "reportUrl": "/api/report/lab/692b38763937316a3262383d52704d653752475a722f78784a4e44585a6d6f7758773d3d",
        "isResultLater": false,
        "testList": [
          {
            "testCode": "010TPTTBM      ",
            "testName": "* TPT tế bào máu bằng máy đếm Laser",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "012WBC         ",
            "testName": "        WBC",
            "result": "7.47",
            "normalRange": "4.5 - 10.5                          ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "013NEU%        ",
            "testName": "        NEU %",
            "result": "74.3",
            "normalRange": "43.0 - 72.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "014LYM%        ",
            "testName": "        LYM%",
            "result": "15.9",
            "normalRange": "18.0 - 43.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "017MONO%       ",
            "testName": "        MONO%",
            "result": "5.8",
            "normalRange": "4.0 - 12.0                          ",
            "unit": "%              "
          },
          {
            "testCode": "018EOS%        ",
            "testName": "        EOS%",
            "result": "3.6",
            "normalRange": "0.0 - 8.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "019BASO%       ",
            "testName": "        BASO%",
            "result": "0.4",
            "normalRange": "0.0 - 2.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "020NEU         ",
            "testName": "        NEU",
            "result": "5.55",
            "normalRange": "1.8 - 7.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "021LYM         ",
            "testName": "        LYM",
            "result": "1.19",
            "normalRange": "1.0 - 4.8                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "024MON         ",
            "testName": "        MONO",
            "result": "0.43",
            "normalRange": "0.2 - 0.9                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "025EOS         ",
            "testName": "        EOS",
            "result": "0.27",
            "normalRange": "0.0 - 0.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "026BASO        ",
            "testName": "        BASO",
            "result": "0.03",
            "normalRange": "0.0 - 0.4                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "027RBC         ",
            "testName": "        RBC",
            "result": "4.7",
            "normalRange": "4.0 - 5.4                           ",
            "unit": "T/mm3          "
          },
          {
            "testCode": "028HGB         ",
            "testName": "        HGB",
            "result": "14.5",
            "normalRange": "11.0 - 15.5                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "029HCT         ",
            "testName": "        HCT",
            "result": "40.8",
            "normalRange": "34.4 - 48.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "030MCV         ",
            "testName": "        MCV",
            "result": "86.8",
            "normalRange": "80.0 - 97.0                         ",
            "unit": "um3            "
          },
          {
            "testCode": "031MCH         ",
            "testName": "        MCH",
            "result": "30.9",
            "normalRange": "27.0 - 33.0                         ",
            "unit": "pg             "
          },
          {
            "testCode": "032MCHC        ",
            "testName": "        MCHC",
            "result": "35.5",
            "normalRange": "31.0 - 36.0                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "033RDW         ",
            "testName": "        RDW",
            "result": "12.8",
            "normalRange": "11.0 - 14.5                         ",
            "unit": "%              "
          },
          {
            "testCode": "034PLT         ",
            "testName": "        PLT",
            "result": "264.0",
            "normalRange": "150.0 - 440.0                       ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "035MPV         ",
            "testName": "        MPV",
            "result": "10.3",
            "normalRange": "6.0 - 11.0                          ",
            "unit": "um3            "
          },
          {
            "testCode": "129GLU         ",
            "testName": "Glucose",
            "result": " 5.44",
            "normalRange": "4.1 - 6.6                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "140URE         ",
            "testName": "Urea",
            "result": " 6.27",
            "normalRange": "1.7 - 8.3                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "141CRE         ",
            "testName": "Creatinine",
            "result": " 87.84",
            "normalRange": "62.0 - 115.0                        ",
            "unit": "µmol/L         "
          },
          {
            "testCode": "143CHO         ",
            "testName": "Cholesterol Total",
            "result": " 3.81",
            "normalRange": "<5.2                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "144TRI         ",
            "testName": "Triglycerides",
            "result": " 0.90",
            "normalRange": "<2.3                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "145HDL         ",
            "testName": "HDL  Cholesterol",
            "result": " 1.20",
            "normalRange": ">1.0                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "146LDL         ",
            "testName": "LDL Cholesterol",
            "result": " 2.20",
            "normalRange": "<3.9                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "155AST         ",
            "testName": "AST (SGOT)",
            "result": " 16.69",
            "normalRange": "<37.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "156ALT         ",
            "testName": "ALT (SGPT)",
            "result": " 29.67",
            "normalRange": "<40.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "208Cyfra21-1   ",
            "testName": "Cyfra 21-1",
            "result": " 1.67",
            "normalRange": "<3.30                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "211H.P         ",
            "testName": "H.Pylory ( Rapid test)",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "361CEA         ",
            "testName": "CEA",
            "result": " 2.11",
            "normalRange": "< 5.0                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "364CA19-9      ",
            "testName": "CA 19 - 9",
            "result": " 15.39",
            "normalRange": "< 33.0                              ",
            "unit": "U/mL           "
          },
          {
            "testCode": "430PSAtotal    ",
            "testName": "PSA total",
            "result": " 0.471",
            "normalRange": "< 4.0                               ",
            "unit": "ng/mL          "
          },
          {
            "testCode": "501PTNT        ",
            "testName": "* Nước tiểu 10 thông số",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "502            ",
            "testName": "COLOR",
            "result": "Yellow",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502A           ",
            "testName": "CLARITY",
            "result": "Clear",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502BLO         ",
            "testName": "Blood",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Blo/µl         "
          },
          {
            "testCode": "503UURO        ",
            "testName": "Urobilinogen",
            "result": "0.19",
            "normalRange": "0.0 - 1.0                           ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "504UBIL        ",
            "testName": "Bilirubin",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "505UNIT        ",
            "testName": "Nitrite",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "506UKET        ",
            "testName": "Ketones",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "507UGLU        ",
            "testName": "Glucose",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "508UPH         ",
            "testName": "pH",
            "result": "8.5",
            "normalRange": "5.5 - 7.0                           ",
            "unit": null
          },
          {
            "testCode": "509USG         ",
            "testName": "S.G(tỷ trọng)",
            "result": "1.020",
            "normalRange": "1.010 - 1.025                       ",
            "unit": null
          },
          {
            "testCode": "510ULEU        ",
            "testName": "Leukocytes",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Leu/µl         "
          },
          {
            "testCode": "514UPRO        ",
            "testName": "Protein",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          }
        ]
      }
    },
    {
      "id": 3086526,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446421,
      "itemId": 359446421,
      "mobileId": "5d771199b7d4821ba21d467b",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 11:07:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 11:06:35",
      "orderStatus": "4",
      "accessionId": "LAB201909100883",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN Tổng phân tích tế bào máu bằng máy đếm laser",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "LAB",
      "deleted": "0",
      "result": {
        "resultCode": "100919-1321",
        "dateIn": "2019-09-10 10:20:00",
        "dateGet": null,
        "comment": null,
        "doctorOrder": null,
        "placeOrder": "PHÒNG KHÁM",
        "placeObject": "PK DR.OH",
        "reportUrl": "/api/report/lab/4953647341776b595848633d615a626165664a462f77557843434d4a452f746662673d3d",
        "isResultLater": false,
        "testList": [
          {
            "testCode": "010TPTTBM      ",
            "testName": "* TPT tế bào máu bằng máy đếm Laser",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "012WBC         ",
            "testName": "        WBC",
            "result": "7.47",
            "normalRange": "4.5 - 10.5                          ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "013NEU%        ",
            "testName": "        NEU %",
            "result": "74.3",
            "normalRange": "43.0 - 72.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "014LYM%        ",
            "testName": "        LYM%",
            "result": "15.9",
            "normalRange": "18.0 - 43.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "017MONO%       ",
            "testName": "        MONO%",
            "result": "5.8",
            "normalRange": "4.0 - 12.0                          ",
            "unit": "%              "
          },
          {
            "testCode": "018EOS%        ",
            "testName": "        EOS%",
            "result": "3.6",
            "normalRange": "0.0 - 8.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "019BASO%       ",
            "testName": "        BASO%",
            "result": "0.4",
            "normalRange": "0.0 - 2.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "020NEU         ",
            "testName": "        NEU",
            "result": "5.55",
            "normalRange": "1.8 - 7.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "021LYM         ",
            "testName": "        LYM",
            "result": "1.19",
            "normalRange": "1.0 - 4.8                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "024MON         ",
            "testName": "        MONO",
            "result": "0.43",
            "normalRange": "0.2 - 0.9                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "025EOS         ",
            "testName": "        EOS",
            "result": "0.27",
            "normalRange": "0.0 - 0.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "026BASO        ",
            "testName": "        BASO",
            "result": "0.03",
            "normalRange": "0.0 - 0.4                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "027RBC         ",
            "testName": "        RBC",
            "result": "4.7",
            "normalRange": "4.0 - 5.4                           ",
            "unit": "T/mm3          "
          },
          {
            "testCode": "028HGB         ",
            "testName": "        HGB",
            "result": "14.5",
            "normalRange": "11.0 - 15.5                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "029HCT         ",
            "testName": "        HCT",
            "result": "40.8",
            "normalRange": "34.4 - 48.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "030MCV         ",
            "testName": "        MCV",
            "result": "86.8",
            "normalRange": "80.0 - 97.0                         ",
            "unit": "um3            "
          },
          {
            "testCode": "031MCH         ",
            "testName": "        MCH",
            "result": "30.9",
            "normalRange": "27.0 - 33.0                         ",
            "unit": "pg             "
          },
          {
            "testCode": "032MCHC        ",
            "testName": "        MCHC",
            "result": "35.5",
            "normalRange": "31.0 - 36.0                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "033RDW         ",
            "testName": "        RDW",
            "result": "12.8",
            "normalRange": "11.0 - 14.5                         ",
            "unit": "%              "
          },
          {
            "testCode": "034PLT         ",
            "testName": "        PLT",
            "result": "264.0",
            "normalRange": "150.0 - 440.0                       ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "035MPV         ",
            "testName": "        MPV",
            "result": "10.3",
            "normalRange": "6.0 - 11.0                          ",
            "unit": "um3            "
          },
          {
            "testCode": "129GLU         ",
            "testName": "Glucose",
            "result": " 5.44",
            "normalRange": "4.1 - 6.6                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "140URE         ",
            "testName": "Urea",
            "result": " 6.27",
            "normalRange": "1.7 - 8.3                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "141CRE         ",
            "testName": "Creatinine",
            "result": " 87.84",
            "normalRange": "62.0 - 115.0                        ",
            "unit": "µmol/L         "
          },
          {
            "testCode": "143CHO         ",
            "testName": "Cholesterol Total",
            "result": " 3.81",
            "normalRange": "<5.2                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "144TRI         ",
            "testName": "Triglycerides",
            "result": " 0.90",
            "normalRange": "<2.3                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "145HDL         ",
            "testName": "HDL  Cholesterol",
            "result": " 1.20",
            "normalRange": ">1.0                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "146LDL         ",
            "testName": "LDL Cholesterol",
            "result": " 2.20",
            "normalRange": "<3.9                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "155AST         ",
            "testName": "AST (SGOT)",
            "result": " 16.69",
            "normalRange": "<37.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "156ALT         ",
            "testName": "ALT (SGPT)",
            "result": " 29.67",
            "normalRange": "<40.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "208Cyfra21-1   ",
            "testName": "Cyfra 21-1",
            "result": " 1.67",
            "normalRange": "<3.30                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "211H.P         ",
            "testName": "H.Pylory ( Rapid test)",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "361CEA         ",
            "testName": "CEA",
            "result": " 2.11",
            "normalRange": "< 5.0                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "364CA19-9      ",
            "testName": "CA 19 - 9",
            "result": " 15.39",
            "normalRange": "< 33.0                              ",
            "unit": "U/mL           "
          },
          {
            "testCode": "430PSAtotal    ",
            "testName": "PSA total",
            "result": " 0.471",
            "normalRange": "< 4.0                               ",
            "unit": "ng/mL          "
          },
          {
            "testCode": "501PTNT        ",
            "testName": "* Nước tiểu 10 thông số",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "502            ",
            "testName": "COLOR",
            "result": "Yellow",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502A           ",
            "testName": "CLARITY",
            "result": "Clear",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502BLO         ",
            "testName": "Blood",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Blo/µl         "
          },
          {
            "testCode": "503UURO        ",
            "testName": "Urobilinogen",
            "result": "0.19",
            "normalRange": "0.0 - 1.0                           ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "504UBIL        ",
            "testName": "Bilirubin",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "505UNIT        ",
            "testName": "Nitrite",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "506UKET        ",
            "testName": "Ketones",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "507UGLU        ",
            "testName": "Glucose",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "508UPH         ",
            "testName": "pH",
            "result": "8.5",
            "normalRange": "5.5 - 7.0                           ",
            "unit": null
          },
          {
            "testCode": "509USG         ",
            "testName": "S.G(tỷ trọng)",
            "result": "1.020",
            "normalRange": "1.010 - 1.025                       ",
            "unit": null
          },
          {
            "testCode": "510ULEU        ",
            "testName": "Leukocytes",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Leu/µl         "
          },
          {
            "testCode": "514UPRO        ",
            "testName": "Protein",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          }
        ]
      }
    },
    {
      "id": 3086527,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446423,
      "itemId": 359446423,
      "mobileId": "5d771199b7d4821ba21d467f",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 11:07:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 11:06:35",
      "orderStatus": "4",
      "accessionId": "LAB201909100884",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN CA 19-9",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "LAB",
      "deleted": "0",
      "result": {
        "resultCode": "100919-1321",
        "dateIn": "2019-09-10 10:20:00",
        "dateGet": null,
        "comment": null,
        "doctorOrder": null,
        "placeOrder": "PHÒNG KHÁM",
        "placeObject": "PK DR.OH",
        "reportUrl": "/api/report/lab/424f506647455875546e633d4c4d46557a624a704d396151656442777532687177773d3d",
        "isResultLater": false,
        "testList": [
          {
            "testCode": "010TPTTBM      ",
            "testName": "* TPT tế bào máu bằng máy đếm Laser",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "012WBC         ",
            "testName": "        WBC",
            "result": "7.47",
            "normalRange": "4.5 - 10.5                          ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "013NEU%        ",
            "testName": "        NEU %",
            "result": "74.3",
            "normalRange": "43.0 - 72.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "014LYM%        ",
            "testName": "        LYM%",
            "result": "15.9",
            "normalRange": "18.0 - 43.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "017MONO%       ",
            "testName": "        MONO%",
            "result": "5.8",
            "normalRange": "4.0 - 12.0                          ",
            "unit": "%              "
          },
          {
            "testCode": "018EOS%        ",
            "testName": "        EOS%",
            "result": "3.6",
            "normalRange": "0.0 - 8.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "019BASO%       ",
            "testName": "        BASO%",
            "result": "0.4",
            "normalRange": "0.0 - 2.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "020NEU         ",
            "testName": "        NEU",
            "result": "5.55",
            "normalRange": "1.8 - 7.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "021LYM         ",
            "testName": "        LYM",
            "result": "1.19",
            "normalRange": "1.0 - 4.8                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "024MON         ",
            "testName": "        MONO",
            "result": "0.43",
            "normalRange": "0.2 - 0.9                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "025EOS         ",
            "testName": "        EOS",
            "result": "0.27",
            "normalRange": "0.0 - 0.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "026BASO        ",
            "testName": "        BASO",
            "result": "0.03",
            "normalRange": "0.0 - 0.4                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "027RBC         ",
            "testName": "        RBC",
            "result": "4.7",
            "normalRange": "4.0 - 5.4                           ",
            "unit": "T/mm3          "
          },
          {
            "testCode": "028HGB         ",
            "testName": "        HGB",
            "result": "14.5",
            "normalRange": "11.0 - 15.5                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "029HCT         ",
            "testName": "        HCT",
            "result": "40.8",
            "normalRange": "34.4 - 48.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "030MCV         ",
            "testName": "        MCV",
            "result": "86.8",
            "normalRange": "80.0 - 97.0                         ",
            "unit": "um3            "
          },
          {
            "testCode": "031MCH         ",
            "testName": "        MCH",
            "result": "30.9",
            "normalRange": "27.0 - 33.0                         ",
            "unit": "pg             "
          },
          {
            "testCode": "032MCHC        ",
            "testName": "        MCHC",
            "result": "35.5",
            "normalRange": "31.0 - 36.0                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "033RDW         ",
            "testName": "        RDW",
            "result": "12.8",
            "normalRange": "11.0 - 14.5                         ",
            "unit": "%              "
          },
          {
            "testCode": "034PLT         ",
            "testName": "        PLT",
            "result": "264.0",
            "normalRange": "150.0 - 440.0                       ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "035MPV         ",
            "testName": "        MPV",
            "result": "10.3",
            "normalRange": "6.0 - 11.0                          ",
            "unit": "um3            "
          },
          {
            "testCode": "129GLU         ",
            "testName": "Glucose",
            "result": " 5.44",
            "normalRange": "4.1 - 6.6                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "140URE         ",
            "testName": "Urea",
            "result": " 6.27",
            "normalRange": "1.7 - 8.3                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "141CRE         ",
            "testName": "Creatinine",
            "result": " 87.84",
            "normalRange": "62.0 - 115.0                        ",
            "unit": "µmol/L         "
          },
          {
            "testCode": "143CHO         ",
            "testName": "Cholesterol Total",
            "result": " 3.81",
            "normalRange": "<5.2                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "144TRI         ",
            "testName": "Triglycerides",
            "result": " 0.90",
            "normalRange": "<2.3                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "145HDL         ",
            "testName": "HDL  Cholesterol",
            "result": " 1.20",
            "normalRange": ">1.0                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "146LDL         ",
            "testName": "LDL Cholesterol",
            "result": " 2.20",
            "normalRange": "<3.9                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "155AST         ",
            "testName": "AST (SGOT)",
            "result": " 16.69",
            "normalRange": "<37.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "156ALT         ",
            "testName": "ALT (SGPT)",
            "result": " 29.67",
            "normalRange": "<40.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "208Cyfra21-1   ",
            "testName": "Cyfra 21-1",
            "result": " 1.67",
            "normalRange": "<3.30                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "211H.P         ",
            "testName": "H.Pylory ( Rapid test)",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "361CEA         ",
            "testName": "CEA",
            "result": " 2.11",
            "normalRange": "< 5.0                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "364CA19-9      ",
            "testName": "CA 19 - 9",
            "result": " 15.39",
            "normalRange": "< 33.0                              ",
            "unit": "U/mL           "
          },
          {
            "testCode": "430PSAtotal    ",
            "testName": "PSA total",
            "result": " 0.471",
            "normalRange": "< 4.0                               ",
            "unit": "ng/mL          "
          },
          {
            "testCode": "501PTNT        ",
            "testName": "* Nước tiểu 10 thông số",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "502            ",
            "testName": "COLOR",
            "result": "Yellow",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502A           ",
            "testName": "CLARITY",
            "result": "Clear",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502BLO         ",
            "testName": "Blood",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Blo/µl         "
          },
          {
            "testCode": "503UURO        ",
            "testName": "Urobilinogen",
            "result": "0.19",
            "normalRange": "0.0 - 1.0                           ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "504UBIL        ",
            "testName": "Bilirubin",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "505UNIT        ",
            "testName": "Nitrite",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "506UKET        ",
            "testName": "Ketones",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "507UGLU        ",
            "testName": "Glucose",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "508UPH         ",
            "testName": "pH",
            "result": "8.5",
            "normalRange": "5.5 - 7.0                           ",
            "unit": null
          },
          {
            "testCode": "509USG         ",
            "testName": "S.G(tỷ trọng)",
            "result": "1.020",
            "normalRange": "1.010 - 1.025                       ",
            "unit": null
          },
          {
            "testCode": "510ULEU        ",
            "testName": "Leukocytes",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Leu/µl         "
          },
          {
            "testCode": "514UPRO        ",
            "testName": "Protein",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          }
        ]
      }
    },
    {
      "id": 3086528,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446424,
      "itemId": 359446424,
      "mobileId": "5d771199b7d4821ba21d4681",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 10:40:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 10:39:13",
      "orderStatus": "4",
      "accessionId": "US201909100124",
      "notes": null,
      "diagnosis": null,
      "serviceName": "SA bụng tổng quát",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "US",
      "deleted": "0",
      "result": {
        "resultCode": "US201909100127",
        "performedDate": "2019-09-10 10:39:13",
        "conclusion": "- Gan nhiễm mỡ.\n- Polype túi mật.\n- Cặn vôi 2 thận.",
        "description": "*GAN : Không to, cấu trúc giảm âm phần sâu, bờ đều, không thấy tổn thương khu trú.\n*MẬT : \n- Túi mật không căng, thành không dày, có Polype d# 4mm.\n- Đường mật trong và ngoài gan không dãn, không sỏi.\n*TỤY : Không to, cấu trúc đồng nhất, ống tụy chính không dãn.\t\n*LÁCH : Không to, đồng nhất\n*02 THẬN:\n- THẬN (P) : Có cặn vôi, không ứ nước, giới hạn vỏ tủy rõ.\n- THẬN (T) : Có cặn vôi, không ứ nước, giới hạn vỏ tủy rõ.\n*BÀNG QUANG : Thành không dày, không sỏi.\n*TIỀN LIỆT TUYẾN : Không to, cấu trúc đồng nhất.\n*KHÁC:\n- Không thấy dịch màng phổi 2 bên.\n- Không thấy dịch tự do ổ bụng.\n- Động mạch chủ bụng không phình, không bóc tách.",
        "descriptionJSON": null,
        "comments": null,
        "machine": "PHILIPS HD7",
        "placePerformedName": "HĐ III CĐHA",
        "performedName": "BS CKI Trần Nguyễn Ngọc Thanh Thanh",
        "reportUrl": "/api/report/ris/4e674e595243317148586f3d54634872412f616b4768383d",
        "images": [
          "/api/image/ris/4f47462b674b4d4f4774633d6f48304846455763573232754f50346d6a6266344d773d3d",
          "/api/image/ris/492f34367946436e4c34733d345758447a3331594b79616d38416e76436678706a513d3d",
          "/api/image/ris/7741654b4e366143674f303d6e65676a59306e76796c464b726456396474765a57673d3d",
          "/api/image/ris/58452b4f666d626d4f4c593d4f6a33706951585356536b4a61386b4a7263343054773d3d"
        ]
      }
    },
    {
      "id": 3086529,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446425,
      "itemId": 359446425,
      "mobileId": "5d771199b7d4821ba21d4683",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 11:07:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 11:06:35",
      "orderStatus": "4",
      "accessionId": "LAB201909100885",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN H.Pylory máu",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "LAB",
      "deleted": "0",
      "result": {
        "resultCode": "100919-1321",
        "dateIn": "2019-09-10 10:20:00",
        "dateGet": null,
        "comment": null,
        "doctorOrder": null,
        "placeOrder": "PHÒNG KHÁM",
        "placeObject": "PK DR.OH",
        "reportUrl": "/api/report/lab/58513838426642514678383d4932747254436341336e6e554c7677624c546b5070413d3d",
        "isResultLater": false,
        "testList": [
          {
            "testCode": "010TPTTBM      ",
            "testName": "* TPT tế bào máu bằng máy đếm Laser",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "012WBC         ",
            "testName": "        WBC",
            "result": "7.47",
            "normalRange": "4.5 - 10.5                          ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "013NEU%        ",
            "testName": "        NEU %",
            "result": "74.3",
            "normalRange": "43.0 - 72.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "014LYM%        ",
            "testName": "        LYM%",
            "result": "15.9",
            "normalRange": "18.0 - 43.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "017MONO%       ",
            "testName": "        MONO%",
            "result": "5.8",
            "normalRange": "4.0 - 12.0                          ",
            "unit": "%              "
          },
          {
            "testCode": "018EOS%        ",
            "testName": "        EOS%",
            "result": "3.6",
            "normalRange": "0.0 - 8.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "019BASO%       ",
            "testName": "        BASO%",
            "result": "0.4",
            "normalRange": "0.0 - 2.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "020NEU         ",
            "testName": "        NEU",
            "result": "5.55",
            "normalRange": "1.8 - 7.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "021LYM         ",
            "testName": "        LYM",
            "result": "1.19",
            "normalRange": "1.0 - 4.8                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "024MON         ",
            "testName": "        MONO",
            "result": "0.43",
            "normalRange": "0.2 - 0.9                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "025EOS         ",
            "testName": "        EOS",
            "result": "0.27",
            "normalRange": "0.0 - 0.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "026BASO        ",
            "testName": "        BASO",
            "result": "0.03",
            "normalRange": "0.0 - 0.4                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "027RBC         ",
            "testName": "        RBC",
            "result": "4.7",
            "normalRange": "4.0 - 5.4                           ",
            "unit": "T/mm3          "
          },
          {
            "testCode": "028HGB         ",
            "testName": "        HGB",
            "result": "14.5",
            "normalRange": "11.0 - 15.5                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "029HCT         ",
            "testName": "        HCT",
            "result": "40.8",
            "normalRange": "34.4 - 48.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "030MCV         ",
            "testName": "        MCV",
            "result": "86.8",
            "normalRange": "80.0 - 97.0                         ",
            "unit": "um3            "
          },
          {
            "testCode": "031MCH         ",
            "testName": "        MCH",
            "result": "30.9",
            "normalRange": "27.0 - 33.0                         ",
            "unit": "pg             "
          },
          {
            "testCode": "032MCHC        ",
            "testName": "        MCHC",
            "result": "35.5",
            "normalRange": "31.0 - 36.0                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "033RDW         ",
            "testName": "        RDW",
            "result": "12.8",
            "normalRange": "11.0 - 14.5                         ",
            "unit": "%              "
          },
          {
            "testCode": "034PLT         ",
            "testName": "        PLT",
            "result": "264.0",
            "normalRange": "150.0 - 440.0                       ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "035MPV         ",
            "testName": "        MPV",
            "result": "10.3",
            "normalRange": "6.0 - 11.0                          ",
            "unit": "um3            "
          },
          {
            "testCode": "129GLU         ",
            "testName": "Glucose",
            "result": " 5.44",
            "normalRange": "4.1 - 6.6                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "140URE         ",
            "testName": "Urea",
            "result": " 6.27",
            "normalRange": "1.7 - 8.3                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "141CRE         ",
            "testName": "Creatinine",
            "result": " 87.84",
            "normalRange": "62.0 - 115.0                        ",
            "unit": "µmol/L         "
          },
          {
            "testCode": "143CHO         ",
            "testName": "Cholesterol Total",
            "result": " 3.81",
            "normalRange": "<5.2                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "144TRI         ",
            "testName": "Triglycerides",
            "result": " 0.90",
            "normalRange": "<2.3                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "145HDL         ",
            "testName": "HDL  Cholesterol",
            "result": " 1.20",
            "normalRange": ">1.0                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "146LDL         ",
            "testName": "LDL Cholesterol",
            "result": " 2.20",
            "normalRange": "<3.9                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "155AST         ",
            "testName": "AST (SGOT)",
            "result": " 16.69",
            "normalRange": "<37.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "156ALT         ",
            "testName": "ALT (SGPT)",
            "result": " 29.67",
            "normalRange": "<40.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "208Cyfra21-1   ",
            "testName": "Cyfra 21-1",
            "result": " 1.67",
            "normalRange": "<3.30                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "211H.P         ",
            "testName": "H.Pylory ( Rapid test)",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "361CEA         ",
            "testName": "CEA",
            "result": " 2.11",
            "normalRange": "< 5.0                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "364CA19-9      ",
            "testName": "CA 19 - 9",
            "result": " 15.39",
            "normalRange": "< 33.0                              ",
            "unit": "U/mL           "
          },
          {
            "testCode": "430PSAtotal    ",
            "testName": "PSA total",
            "result": " 0.471",
            "normalRange": "< 4.0                               ",
            "unit": "ng/mL          "
          },
          {
            "testCode": "501PTNT        ",
            "testName": "* Nước tiểu 10 thông số",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "502            ",
            "testName": "COLOR",
            "result": "Yellow",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502A           ",
            "testName": "CLARITY",
            "result": "Clear",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502BLO         ",
            "testName": "Blood",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Blo/µl         "
          },
          {
            "testCode": "503UURO        ",
            "testName": "Urobilinogen",
            "result": "0.19",
            "normalRange": "0.0 - 1.0                           ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "504UBIL        ",
            "testName": "Bilirubin",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "505UNIT        ",
            "testName": "Nitrite",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "506UKET        ",
            "testName": "Ketones",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "507UGLU        ",
            "testName": "Glucose",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "508UPH         ",
            "testName": "pH",
            "result": "8.5",
            "normalRange": "5.5 - 7.0                           ",
            "unit": null
          },
          {
            "testCode": "509USG         ",
            "testName": "S.G(tỷ trọng)",
            "result": "1.020",
            "normalRange": "1.010 - 1.025                       ",
            "unit": null
          },
          {
            "testCode": "510ULEU        ",
            "testName": "Leukocytes",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Leu/µl         "
          },
          {
            "testCode": "514UPRO        ",
            "testName": "Protein",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          }
        ]
      }
    },
    {
      "id": 3086530,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446426,
      "itemId": 359446426,
      "mobileId": "5d771199b7d4821ba21d4685",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 11:07:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 11:06:35",
      "orderStatus": "4",
      "accessionId": "LAB201909100886",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN Total PSA",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "LAB",
      "deleted": "0",
      "result": {
        "resultCode": "100919-1321",
        "dateIn": "2019-09-10 10:20:00",
        "dateGet": null,
        "comment": null,
        "doctorOrder": null,
        "placeOrder": "PHÒNG KHÁM",
        "placeObject": "PK DR.OH",
        "reportUrl": "/api/report/lab/46354a324d5375495366493d436e6a556a504f645a6a7a7453696d674175396351773d3d",
        "isResultLater": false,
        "testList": [
          {
            "testCode": "010TPTTBM      ",
            "testName": "* TPT tế bào máu bằng máy đếm Laser",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "012WBC         ",
            "testName": "        WBC",
            "result": "7.47",
            "normalRange": "4.5 - 10.5                          ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "013NEU%        ",
            "testName": "        NEU %",
            "result": "74.3",
            "normalRange": "43.0 - 72.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "014LYM%        ",
            "testName": "        LYM%",
            "result": "15.9",
            "normalRange": "18.0 - 43.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "017MONO%       ",
            "testName": "        MONO%",
            "result": "5.8",
            "normalRange": "4.0 - 12.0                          ",
            "unit": "%              "
          },
          {
            "testCode": "018EOS%        ",
            "testName": "        EOS%",
            "result": "3.6",
            "normalRange": "0.0 - 8.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "019BASO%       ",
            "testName": "        BASO%",
            "result": "0.4",
            "normalRange": "0.0 - 2.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "020NEU         ",
            "testName": "        NEU",
            "result": "5.55",
            "normalRange": "1.8 - 7.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "021LYM         ",
            "testName": "        LYM",
            "result": "1.19",
            "normalRange": "1.0 - 4.8                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "024MON         ",
            "testName": "        MONO",
            "result": "0.43",
            "normalRange": "0.2 - 0.9                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "025EOS         ",
            "testName": "        EOS",
            "result": "0.27",
            "normalRange": "0.0 - 0.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "026BASO        ",
            "testName": "        BASO",
            "result": "0.03",
            "normalRange": "0.0 - 0.4                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "027RBC         ",
            "testName": "        RBC",
            "result": "4.7",
            "normalRange": "4.0 - 5.4                           ",
            "unit": "T/mm3          "
          },
          {
            "testCode": "028HGB         ",
            "testName": "        HGB",
            "result": "14.5",
            "normalRange": "11.0 - 15.5                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "029HCT         ",
            "testName": "        HCT",
            "result": "40.8",
            "normalRange": "34.4 - 48.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "030MCV         ",
            "testName": "        MCV",
            "result": "86.8",
            "normalRange": "80.0 - 97.0                         ",
            "unit": "um3            "
          },
          {
            "testCode": "031MCH         ",
            "testName": "        MCH",
            "result": "30.9",
            "normalRange": "27.0 - 33.0                         ",
            "unit": "pg             "
          },
          {
            "testCode": "032MCHC        ",
            "testName": "        MCHC",
            "result": "35.5",
            "normalRange": "31.0 - 36.0                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "033RDW         ",
            "testName": "        RDW",
            "result": "12.8",
            "normalRange": "11.0 - 14.5                         ",
            "unit": "%              "
          },
          {
            "testCode": "034PLT         ",
            "testName": "        PLT",
            "result": "264.0",
            "normalRange": "150.0 - 440.0                       ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "035MPV         ",
            "testName": "        MPV",
            "result": "10.3",
            "normalRange": "6.0 - 11.0                          ",
            "unit": "um3            "
          },
          {
            "testCode": "129GLU         ",
            "testName": "Glucose",
            "result": " 5.44",
            "normalRange": "4.1 - 6.6                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "140URE         ",
            "testName": "Urea",
            "result": " 6.27",
            "normalRange": "1.7 - 8.3                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "141CRE         ",
            "testName": "Creatinine",
            "result": " 87.84",
            "normalRange": "62.0 - 115.0                        ",
            "unit": "µmol/L         "
          },
          {
            "testCode": "143CHO         ",
            "testName": "Cholesterol Total",
            "result": " 3.81",
            "normalRange": "<5.2                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "144TRI         ",
            "testName": "Triglycerides",
            "result": " 0.90",
            "normalRange": "<2.3                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "145HDL         ",
            "testName": "HDL  Cholesterol",
            "result": " 1.20",
            "normalRange": ">1.0                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "146LDL         ",
            "testName": "LDL Cholesterol",
            "result": " 2.20",
            "normalRange": "<3.9                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "155AST         ",
            "testName": "AST (SGOT)",
            "result": " 16.69",
            "normalRange": "<37.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "156ALT         ",
            "testName": "ALT (SGPT)",
            "result": " 29.67",
            "normalRange": "<40.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "208Cyfra21-1   ",
            "testName": "Cyfra 21-1",
            "result": " 1.67",
            "normalRange": "<3.30                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "211H.P         ",
            "testName": "H.Pylory ( Rapid test)",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "361CEA         ",
            "testName": "CEA",
            "result": " 2.11",
            "normalRange": "< 5.0                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "364CA19-9      ",
            "testName": "CA 19 - 9",
            "result": " 15.39",
            "normalRange": "< 33.0                              ",
            "unit": "U/mL           "
          },
          {
            "testCode": "430PSAtotal    ",
            "testName": "PSA total",
            "result": " 0.471",
            "normalRange": "< 4.0                               ",
            "unit": "ng/mL          "
          },
          {
            "testCode": "501PTNT        ",
            "testName": "* Nước tiểu 10 thông số",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "502            ",
            "testName": "COLOR",
            "result": "Yellow",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502A           ",
            "testName": "CLARITY",
            "result": "Clear",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502BLO         ",
            "testName": "Blood",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Blo/µl         "
          },
          {
            "testCode": "503UURO        ",
            "testName": "Urobilinogen",
            "result": "0.19",
            "normalRange": "0.0 - 1.0                           ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "504UBIL        ",
            "testName": "Bilirubin",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "505UNIT        ",
            "testName": "Nitrite",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "506UKET        ",
            "testName": "Ketones",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "507UGLU        ",
            "testName": "Glucose",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "508UPH         ",
            "testName": "pH",
            "result": "8.5",
            "normalRange": "5.5 - 7.0                           ",
            "unit": null
          },
          {
            "testCode": "509USG         ",
            "testName": "S.G(tỷ trọng)",
            "result": "1.020",
            "normalRange": "1.010 - 1.025                       ",
            "unit": null
          },
          {
            "testCode": "510ULEU        ",
            "testName": "Leukocytes",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Leu/µl         "
          },
          {
            "testCode": "514UPRO        ",
            "testName": "Protein",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          }
        ]
      }
    },
    {
      "id": 3086531,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446428,
      "itemId": 359446428,
      "mobileId": "5d771199b7d4821ba21d4689",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 11:07:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 11:06:35",
      "orderStatus": "4",
      "accessionId": "LAB201909100887",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN GLUCOSE (ĐO ĐƯỜNG HUYẾT)",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "LAB",
      "deleted": "0",
      "result": {
        "resultCode": "100919-1321",
        "dateIn": "2019-09-10 10:20:00",
        "dateGet": null,
        "comment": null,
        "doctorOrder": null,
        "placeOrder": "PHÒNG KHÁM",
        "placeObject": "PK DR.OH",
        "reportUrl": "/api/report/lab/3670796c732f42384c64453d4b644d3755637a69746a472f6c704769575772416c413d3d",
        "isResultLater": false,
        "testList": [
          {
            "testCode": "010TPTTBM      ",
            "testName": "* TPT tế bào máu bằng máy đếm Laser",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "012WBC         ",
            "testName": "        WBC",
            "result": "7.47",
            "normalRange": "4.5 - 10.5                          ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "013NEU%        ",
            "testName": "        NEU %",
            "result": "74.3",
            "normalRange": "43.0 - 72.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "014LYM%        ",
            "testName": "        LYM%",
            "result": "15.9",
            "normalRange": "18.0 - 43.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "017MONO%       ",
            "testName": "        MONO%",
            "result": "5.8",
            "normalRange": "4.0 - 12.0                          ",
            "unit": "%              "
          },
          {
            "testCode": "018EOS%        ",
            "testName": "        EOS%",
            "result": "3.6",
            "normalRange": "0.0 - 8.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "019BASO%       ",
            "testName": "        BASO%",
            "result": "0.4",
            "normalRange": "0.0 - 2.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "020NEU         ",
            "testName": "        NEU",
            "result": "5.55",
            "normalRange": "1.8 - 7.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "021LYM         ",
            "testName": "        LYM",
            "result": "1.19",
            "normalRange": "1.0 - 4.8                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "024MON         ",
            "testName": "        MONO",
            "result": "0.43",
            "normalRange": "0.2 - 0.9                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "025EOS         ",
            "testName": "        EOS",
            "result": "0.27",
            "normalRange": "0.0 - 0.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "026BASO        ",
            "testName": "        BASO",
            "result": "0.03",
            "normalRange": "0.0 - 0.4                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "027RBC         ",
            "testName": "        RBC",
            "result": "4.7",
            "normalRange": "4.0 - 5.4                           ",
            "unit": "T/mm3          "
          },
          {
            "testCode": "028HGB         ",
            "testName": "        HGB",
            "result": "14.5",
            "normalRange": "11.0 - 15.5                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "029HCT         ",
            "testName": "        HCT",
            "result": "40.8",
            "normalRange": "34.4 - 48.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "030MCV         ",
            "testName": "        MCV",
            "result": "86.8",
            "normalRange": "80.0 - 97.0                         ",
            "unit": "um3            "
          },
          {
            "testCode": "031MCH         ",
            "testName": "        MCH",
            "result": "30.9",
            "normalRange": "27.0 - 33.0                         ",
            "unit": "pg             "
          },
          {
            "testCode": "032MCHC        ",
            "testName": "        MCHC",
            "result": "35.5",
            "normalRange": "31.0 - 36.0                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "033RDW         ",
            "testName": "        RDW",
            "result": "12.8",
            "normalRange": "11.0 - 14.5                         ",
            "unit": "%              "
          },
          {
            "testCode": "034PLT         ",
            "testName": "        PLT",
            "result": "264.0",
            "normalRange": "150.0 - 440.0                       ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "035MPV         ",
            "testName": "        MPV",
            "result": "10.3",
            "normalRange": "6.0 - 11.0                          ",
            "unit": "um3            "
          },
          {
            "testCode": "129GLU         ",
            "testName": "Glucose",
            "result": " 5.44",
            "normalRange": "4.1 - 6.6                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "140URE         ",
            "testName": "Urea",
            "result": " 6.27",
            "normalRange": "1.7 - 8.3                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "141CRE         ",
            "testName": "Creatinine",
            "result": " 87.84",
            "normalRange": "62.0 - 115.0                        ",
            "unit": "µmol/L         "
          },
          {
            "testCode": "143CHO         ",
            "testName": "Cholesterol Total",
            "result": " 3.81",
            "normalRange": "<5.2                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "144TRI         ",
            "testName": "Triglycerides",
            "result": " 0.90",
            "normalRange": "<2.3                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "145HDL         ",
            "testName": "HDL  Cholesterol",
            "result": " 1.20",
            "normalRange": ">1.0                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "146LDL         ",
            "testName": "LDL Cholesterol",
            "result": " 2.20",
            "normalRange": "<3.9                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "155AST         ",
            "testName": "AST (SGOT)",
            "result": " 16.69",
            "normalRange": "<37.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "156ALT         ",
            "testName": "ALT (SGPT)",
            "result": " 29.67",
            "normalRange": "<40.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "208Cyfra21-1   ",
            "testName": "Cyfra 21-1",
            "result": " 1.67",
            "normalRange": "<3.30                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "211H.P         ",
            "testName": "H.Pylory ( Rapid test)",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "361CEA         ",
            "testName": "CEA",
            "result": " 2.11",
            "normalRange": "< 5.0                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "364CA19-9      ",
            "testName": "CA 19 - 9",
            "result": " 15.39",
            "normalRange": "< 33.0                              ",
            "unit": "U/mL           "
          },
          {
            "testCode": "430PSAtotal    ",
            "testName": "PSA total",
            "result": " 0.471",
            "normalRange": "< 4.0                               ",
            "unit": "ng/mL          "
          },
          {
            "testCode": "501PTNT        ",
            "testName": "* Nước tiểu 10 thông số",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "502            ",
            "testName": "COLOR",
            "result": "Yellow",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502A           ",
            "testName": "CLARITY",
            "result": "Clear",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502BLO         ",
            "testName": "Blood",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Blo/µl         "
          },
          {
            "testCode": "503UURO        ",
            "testName": "Urobilinogen",
            "result": "0.19",
            "normalRange": "0.0 - 1.0                           ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "504UBIL        ",
            "testName": "Bilirubin",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "505UNIT        ",
            "testName": "Nitrite",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "506UKET        ",
            "testName": "Ketones",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "507UGLU        ",
            "testName": "Glucose",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "508UPH         ",
            "testName": "pH",
            "result": "8.5",
            "normalRange": "5.5 - 7.0                           ",
            "unit": null
          },
          {
            "testCode": "509USG         ",
            "testName": "S.G(tỷ trọng)",
            "result": "1.020",
            "normalRange": "1.010 - 1.025                       ",
            "unit": null
          },
          {
            "testCode": "510ULEU        ",
            "testName": "Leukocytes",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Leu/µl         "
          },
          {
            "testCode": "514UPRO        ",
            "testName": "Protein",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          }
        ]
      }
    },
    {
      "id": 3086532,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446430,
      "itemId": 359446430,
      "mobileId": "5d77119ab7d4821ba21d468d",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 11:07:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 11:06:35",
      "orderStatus": "4",
      "accessionId": "LAB201909100888",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN CREATININE máu",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "LAB",
      "deleted": "0",
      "result": {
        "resultCode": "100919-1321",
        "dateIn": "2019-09-10 10:20:00",
        "dateGet": null,
        "comment": null,
        "doctorOrder": null,
        "placeOrder": "PHÒNG KHÁM",
        "placeObject": "PK DR.OH",
        "reportUrl": "/api/report/lab/63505a55716a4a456639383d4a66697973576576414c784f47326551342b694166413d3d",
        "isResultLater": false,
        "testList": [
          {
            "testCode": "010TPTTBM      ",
            "testName": "* TPT tế bào máu bằng máy đếm Laser",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "012WBC         ",
            "testName": "        WBC",
            "result": "7.47",
            "normalRange": "4.5 - 10.5                          ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "013NEU%        ",
            "testName": "        NEU %",
            "result": "74.3",
            "normalRange": "43.0 - 72.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "014LYM%        ",
            "testName": "        LYM%",
            "result": "15.9",
            "normalRange": "18.0 - 43.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "017MONO%       ",
            "testName": "        MONO%",
            "result": "5.8",
            "normalRange": "4.0 - 12.0                          ",
            "unit": "%              "
          },
          {
            "testCode": "018EOS%        ",
            "testName": "        EOS%",
            "result": "3.6",
            "normalRange": "0.0 - 8.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "019BASO%       ",
            "testName": "        BASO%",
            "result": "0.4",
            "normalRange": "0.0 - 2.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "020NEU         ",
            "testName": "        NEU",
            "result": "5.55",
            "normalRange": "1.8 - 7.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "021LYM         ",
            "testName": "        LYM",
            "result": "1.19",
            "normalRange": "1.0 - 4.8                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "024MON         ",
            "testName": "        MONO",
            "result": "0.43",
            "normalRange": "0.2 - 0.9                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "025EOS         ",
            "testName": "        EOS",
            "result": "0.27",
            "normalRange": "0.0 - 0.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "026BASO        ",
            "testName": "        BASO",
            "result": "0.03",
            "normalRange": "0.0 - 0.4                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "027RBC         ",
            "testName": "        RBC",
            "result": "4.7",
            "normalRange": "4.0 - 5.4                           ",
            "unit": "T/mm3          "
          },
          {
            "testCode": "028HGB         ",
            "testName": "        HGB",
            "result": "14.5",
            "normalRange": "11.0 - 15.5                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "029HCT         ",
            "testName": "        HCT",
            "result": "40.8",
            "normalRange": "34.4 - 48.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "030MCV         ",
            "testName": "        MCV",
            "result": "86.8",
            "normalRange": "80.0 - 97.0                         ",
            "unit": "um3            "
          },
          {
            "testCode": "031MCH         ",
            "testName": "        MCH",
            "result": "30.9",
            "normalRange": "27.0 - 33.0                         ",
            "unit": "pg             "
          },
          {
            "testCode": "032MCHC        ",
            "testName": "        MCHC",
            "result": "35.5",
            "normalRange": "31.0 - 36.0                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "033RDW         ",
            "testName": "        RDW",
            "result": "12.8",
            "normalRange": "11.0 - 14.5                         ",
            "unit": "%              "
          },
          {
            "testCode": "034PLT         ",
            "testName": "        PLT",
            "result": "264.0",
            "normalRange": "150.0 - 440.0                       ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "035MPV         ",
            "testName": "        MPV",
            "result": "10.3",
            "normalRange": "6.0 - 11.0                          ",
            "unit": "um3            "
          },
          {
            "testCode": "129GLU         ",
            "testName": "Glucose",
            "result": " 5.44",
            "normalRange": "4.1 - 6.6                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "140URE         ",
            "testName": "Urea",
            "result": " 6.27",
            "normalRange": "1.7 - 8.3                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "141CRE         ",
            "testName": "Creatinine",
            "result": " 87.84",
            "normalRange": "62.0 - 115.0                        ",
            "unit": "µmol/L         "
          },
          {
            "testCode": "143CHO         ",
            "testName": "Cholesterol Total",
            "result": " 3.81",
            "normalRange": "<5.2                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "144TRI         ",
            "testName": "Triglycerides",
            "result": " 0.90",
            "normalRange": "<2.3                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "145HDL         ",
            "testName": "HDL  Cholesterol",
            "result": " 1.20",
            "normalRange": ">1.0                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "146LDL         ",
            "testName": "LDL Cholesterol",
            "result": " 2.20",
            "normalRange": "<3.9                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "155AST         ",
            "testName": "AST (SGOT)",
            "result": " 16.69",
            "normalRange": "<37.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "156ALT         ",
            "testName": "ALT (SGPT)",
            "result": " 29.67",
            "normalRange": "<40.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "208Cyfra21-1   ",
            "testName": "Cyfra 21-1",
            "result": " 1.67",
            "normalRange": "<3.30                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "211H.P         ",
            "testName": "H.Pylory ( Rapid test)",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "361CEA         ",
            "testName": "CEA",
            "result": " 2.11",
            "normalRange": "< 5.0                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "364CA19-9      ",
            "testName": "CA 19 - 9",
            "result": " 15.39",
            "normalRange": "< 33.0                              ",
            "unit": "U/mL           "
          },
          {
            "testCode": "430PSAtotal    ",
            "testName": "PSA total",
            "result": " 0.471",
            "normalRange": "< 4.0                               ",
            "unit": "ng/mL          "
          },
          {
            "testCode": "501PTNT        ",
            "testName": "* Nước tiểu 10 thông số",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "502            ",
            "testName": "COLOR",
            "result": "Yellow",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502A           ",
            "testName": "CLARITY",
            "result": "Clear",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502BLO         ",
            "testName": "Blood",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Blo/µl         "
          },
          {
            "testCode": "503UURO        ",
            "testName": "Urobilinogen",
            "result": "0.19",
            "normalRange": "0.0 - 1.0                           ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "504UBIL        ",
            "testName": "Bilirubin",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "505UNIT        ",
            "testName": "Nitrite",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "506UKET        ",
            "testName": "Ketones",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "507UGLU        ",
            "testName": "Glucose",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "508UPH         ",
            "testName": "pH",
            "result": "8.5",
            "normalRange": "5.5 - 7.0                           ",
            "unit": null
          },
          {
            "testCode": "509USG         ",
            "testName": "S.G(tỷ trọng)",
            "result": "1.020",
            "normalRange": "1.010 - 1.025                       ",
            "unit": null
          },
          {
            "testCode": "510ULEU        ",
            "testName": "Leukocytes",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Leu/µl         "
          },
          {
            "testCode": "514UPRO        ",
            "testName": "Protein",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          }
        ]
      }
    },
    {
      "id": 3086533,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446431,
      "itemId": 359446431,
      "mobileId": "5d77119ab7d4821ba21d468f",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 11:07:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 11:06:35",
      "orderStatus": "4",
      "accessionId": "LAB201909100889",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN Tổng phân tích nước tiểu (10 thông số)",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "LAB",
      "deleted": "0",
      "result": {
        "resultCode": "100919-1321",
        "dateIn": "2019-09-10 10:20:00",
        "dateGet": null,
        "comment": null,
        "doctorOrder": null,
        "placeOrder": "PHÒNG KHÁM",
        "placeObject": "PK DR.OH",
        "reportUrl": "/api/report/lab/586f38473174482b346e593d4a687a6b7344307465724a335757367931324a6749513d3d",
        "isResultLater": false,
        "testList": [
          {
            "testCode": "010TPTTBM      ",
            "testName": "* TPT tế bào máu bằng máy đếm Laser",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "012WBC         ",
            "testName": "        WBC",
            "result": "7.47",
            "normalRange": "4.5 - 10.5                          ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "013NEU%        ",
            "testName": "        NEU %",
            "result": "74.3",
            "normalRange": "43.0 - 72.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "014LYM%        ",
            "testName": "        LYM%",
            "result": "15.9",
            "normalRange": "18.0 - 43.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "017MONO%       ",
            "testName": "        MONO%",
            "result": "5.8",
            "normalRange": "4.0 - 12.0                          ",
            "unit": "%              "
          },
          {
            "testCode": "018EOS%        ",
            "testName": "        EOS%",
            "result": "3.6",
            "normalRange": "0.0 - 8.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "019BASO%       ",
            "testName": "        BASO%",
            "result": "0.4",
            "normalRange": "0.0 - 2.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "020NEU         ",
            "testName": "        NEU",
            "result": "5.55",
            "normalRange": "1.8 - 7.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "021LYM         ",
            "testName": "        LYM",
            "result": "1.19",
            "normalRange": "1.0 - 4.8                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "024MON         ",
            "testName": "        MONO",
            "result": "0.43",
            "normalRange": "0.2 - 0.9                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "025EOS         ",
            "testName": "        EOS",
            "result": "0.27",
            "normalRange": "0.0 - 0.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "026BASO        ",
            "testName": "        BASO",
            "result": "0.03",
            "normalRange": "0.0 - 0.4                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "027RBC         ",
            "testName": "        RBC",
            "result": "4.7",
            "normalRange": "4.0 - 5.4                           ",
            "unit": "T/mm3          "
          },
          {
            "testCode": "028HGB         ",
            "testName": "        HGB",
            "result": "14.5",
            "normalRange": "11.0 - 15.5                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "029HCT         ",
            "testName": "        HCT",
            "result": "40.8",
            "normalRange": "34.4 - 48.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "030MCV         ",
            "testName": "        MCV",
            "result": "86.8",
            "normalRange": "80.0 - 97.0                         ",
            "unit": "um3            "
          },
          {
            "testCode": "031MCH         ",
            "testName": "        MCH",
            "result": "30.9",
            "normalRange": "27.0 - 33.0                         ",
            "unit": "pg             "
          },
          {
            "testCode": "032MCHC        ",
            "testName": "        MCHC",
            "result": "35.5",
            "normalRange": "31.0 - 36.0                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "033RDW         ",
            "testName": "        RDW",
            "result": "12.8",
            "normalRange": "11.0 - 14.5                         ",
            "unit": "%              "
          },
          {
            "testCode": "034PLT         ",
            "testName": "        PLT",
            "result": "264.0",
            "normalRange": "150.0 - 440.0                       ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "035MPV         ",
            "testName": "        MPV",
            "result": "10.3",
            "normalRange": "6.0 - 11.0                          ",
            "unit": "um3            "
          },
          {
            "testCode": "129GLU         ",
            "testName": "Glucose",
            "result": " 5.44",
            "normalRange": "4.1 - 6.6                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "140URE         ",
            "testName": "Urea",
            "result": " 6.27",
            "normalRange": "1.7 - 8.3                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "141CRE         ",
            "testName": "Creatinine",
            "result": " 87.84",
            "normalRange": "62.0 - 115.0                        ",
            "unit": "µmol/L         "
          },
          {
            "testCode": "143CHO         ",
            "testName": "Cholesterol Total",
            "result": " 3.81",
            "normalRange": "<5.2                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "144TRI         ",
            "testName": "Triglycerides",
            "result": " 0.90",
            "normalRange": "<2.3                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "145HDL         ",
            "testName": "HDL  Cholesterol",
            "result": " 1.20",
            "normalRange": ">1.0                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "146LDL         ",
            "testName": "LDL Cholesterol",
            "result": " 2.20",
            "normalRange": "<3.9                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "155AST         ",
            "testName": "AST (SGOT)",
            "result": " 16.69",
            "normalRange": "<37.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "156ALT         ",
            "testName": "ALT (SGPT)",
            "result": " 29.67",
            "normalRange": "<40.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "208Cyfra21-1   ",
            "testName": "Cyfra 21-1",
            "result": " 1.67",
            "normalRange": "<3.30                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "211H.P         ",
            "testName": "H.Pylory ( Rapid test)",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "361CEA         ",
            "testName": "CEA",
            "result": " 2.11",
            "normalRange": "< 5.0                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "364CA19-9      ",
            "testName": "CA 19 - 9",
            "result": " 15.39",
            "normalRange": "< 33.0                              ",
            "unit": "U/mL           "
          },
          {
            "testCode": "430PSAtotal    ",
            "testName": "PSA total",
            "result": " 0.471",
            "normalRange": "< 4.0                               ",
            "unit": "ng/mL          "
          },
          {
            "testCode": "501PTNT        ",
            "testName": "* Nước tiểu 10 thông số",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "502            ",
            "testName": "COLOR",
            "result": "Yellow",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502A           ",
            "testName": "CLARITY",
            "result": "Clear",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502BLO         ",
            "testName": "Blood",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Blo/µl         "
          },
          {
            "testCode": "503UURO        ",
            "testName": "Urobilinogen",
            "result": "0.19",
            "normalRange": "0.0 - 1.0                           ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "504UBIL        ",
            "testName": "Bilirubin",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "505UNIT        ",
            "testName": "Nitrite",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "506UKET        ",
            "testName": "Ketones",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "507UGLU        ",
            "testName": "Glucose",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "508UPH         ",
            "testName": "pH",
            "result": "8.5",
            "normalRange": "5.5 - 7.0                           ",
            "unit": null
          },
          {
            "testCode": "509USG         ",
            "testName": "S.G(tỷ trọng)",
            "result": "1.020",
            "normalRange": "1.010 - 1.025                       ",
            "unit": null
          },
          {
            "testCode": "510ULEU        ",
            "testName": "Leukocytes",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Leu/µl         "
          },
          {
            "testCode": "514UPRO        ",
            "testName": "Protein",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          }
        ]
      }
    },
    {
      "id": 3086534,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446432,
      "itemId": 359446432,
      "mobileId": "5d77119ab7d4821ba21d4691",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 11:07:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 11:06:35",
      "orderStatus": "4",
      "accessionId": "LAB201909100890",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN UREA máu",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "LAB",
      "deleted": "0",
      "result": {
        "resultCode": "100919-1321",
        "dateIn": "2019-09-10 10:20:00",
        "dateGet": null,
        "comment": null,
        "doctorOrder": null,
        "placeOrder": "PHÒNG KHÁM",
        "placeObject": "PK DR.OH",
        "reportUrl": "/api/report/lab/7173416f3837314c3337343d6661796772785a534d346179644e513852624f3749513d3d",
        "isResultLater": false,
        "testList": [
          {
            "testCode": "010TPTTBM      ",
            "testName": "* TPT tế bào máu bằng máy đếm Laser",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "012WBC         ",
            "testName": "        WBC",
            "result": "7.47",
            "normalRange": "4.5 - 10.5                          ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "013NEU%        ",
            "testName": "        NEU %",
            "result": "74.3",
            "normalRange": "43.0 - 72.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "014LYM%        ",
            "testName": "        LYM%",
            "result": "15.9",
            "normalRange": "18.0 - 43.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "017MONO%       ",
            "testName": "        MONO%",
            "result": "5.8",
            "normalRange": "4.0 - 12.0                          ",
            "unit": "%              "
          },
          {
            "testCode": "018EOS%        ",
            "testName": "        EOS%",
            "result": "3.6",
            "normalRange": "0.0 - 8.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "019BASO%       ",
            "testName": "        BASO%",
            "result": "0.4",
            "normalRange": "0.0 - 2.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "020NEU         ",
            "testName": "        NEU",
            "result": "5.55",
            "normalRange": "1.8 - 7.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "021LYM         ",
            "testName": "        LYM",
            "result": "1.19",
            "normalRange": "1.0 - 4.8                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "024MON         ",
            "testName": "        MONO",
            "result": "0.43",
            "normalRange": "0.2 - 0.9                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "025EOS         ",
            "testName": "        EOS",
            "result": "0.27",
            "normalRange": "0.0 - 0.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "026BASO        ",
            "testName": "        BASO",
            "result": "0.03",
            "normalRange": "0.0 - 0.4                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "027RBC         ",
            "testName": "        RBC",
            "result": "4.7",
            "normalRange": "4.0 - 5.4                           ",
            "unit": "T/mm3          "
          },
          {
            "testCode": "028HGB         ",
            "testName": "        HGB",
            "result": "14.5",
            "normalRange": "11.0 - 15.5                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "029HCT         ",
            "testName": "        HCT",
            "result": "40.8",
            "normalRange": "34.4 - 48.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "030MCV         ",
            "testName": "        MCV",
            "result": "86.8",
            "normalRange": "80.0 - 97.0                         ",
            "unit": "um3            "
          },
          {
            "testCode": "031MCH         ",
            "testName": "        MCH",
            "result": "30.9",
            "normalRange": "27.0 - 33.0                         ",
            "unit": "pg             "
          },
          {
            "testCode": "032MCHC        ",
            "testName": "        MCHC",
            "result": "35.5",
            "normalRange": "31.0 - 36.0                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "033RDW         ",
            "testName": "        RDW",
            "result": "12.8",
            "normalRange": "11.0 - 14.5                         ",
            "unit": "%              "
          },
          {
            "testCode": "034PLT         ",
            "testName": "        PLT",
            "result": "264.0",
            "normalRange": "150.0 - 440.0                       ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "035MPV         ",
            "testName": "        MPV",
            "result": "10.3",
            "normalRange": "6.0 - 11.0                          ",
            "unit": "um3            "
          },
          {
            "testCode": "129GLU         ",
            "testName": "Glucose",
            "result": " 5.44",
            "normalRange": "4.1 - 6.6                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "140URE         ",
            "testName": "Urea",
            "result": " 6.27",
            "normalRange": "1.7 - 8.3                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "141CRE         ",
            "testName": "Creatinine",
            "result": " 87.84",
            "normalRange": "62.0 - 115.0                        ",
            "unit": "µmol/L         "
          },
          {
            "testCode": "143CHO         ",
            "testName": "Cholesterol Total",
            "result": " 3.81",
            "normalRange": "<5.2                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "144TRI         ",
            "testName": "Triglycerides",
            "result": " 0.90",
            "normalRange": "<2.3                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "145HDL         ",
            "testName": "HDL  Cholesterol",
            "result": " 1.20",
            "normalRange": ">1.0                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "146LDL         ",
            "testName": "LDL Cholesterol",
            "result": " 2.20",
            "normalRange": "<3.9                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "155AST         ",
            "testName": "AST (SGOT)",
            "result": " 16.69",
            "normalRange": "<37.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "156ALT         ",
            "testName": "ALT (SGPT)",
            "result": " 29.67",
            "normalRange": "<40.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "208Cyfra21-1   ",
            "testName": "Cyfra 21-1",
            "result": " 1.67",
            "normalRange": "<3.30                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "211H.P         ",
            "testName": "H.Pylory ( Rapid test)",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "361CEA         ",
            "testName": "CEA",
            "result": " 2.11",
            "normalRange": "< 5.0                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "364CA19-9      ",
            "testName": "CA 19 - 9",
            "result": " 15.39",
            "normalRange": "< 33.0                              ",
            "unit": "U/mL           "
          },
          {
            "testCode": "430PSAtotal    ",
            "testName": "PSA total",
            "result": " 0.471",
            "normalRange": "< 4.0                               ",
            "unit": "ng/mL          "
          },
          {
            "testCode": "501PTNT        ",
            "testName": "* Nước tiểu 10 thông số",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "502            ",
            "testName": "COLOR",
            "result": "Yellow",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502A           ",
            "testName": "CLARITY",
            "result": "Clear",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502BLO         ",
            "testName": "Blood",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Blo/µl         "
          },
          {
            "testCode": "503UURO        ",
            "testName": "Urobilinogen",
            "result": "0.19",
            "normalRange": "0.0 - 1.0                           ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "504UBIL        ",
            "testName": "Bilirubin",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "505UNIT        ",
            "testName": "Nitrite",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "506UKET        ",
            "testName": "Ketones",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "507UGLU        ",
            "testName": "Glucose",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "508UPH         ",
            "testName": "pH",
            "result": "8.5",
            "normalRange": "5.5 - 7.0                           ",
            "unit": null
          },
          {
            "testCode": "509USG         ",
            "testName": "S.G(tỷ trọng)",
            "result": "1.020",
            "normalRange": "1.010 - 1.025                       ",
            "unit": null
          },
          {
            "testCode": "510ULEU        ",
            "testName": "Leukocytes",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Leu/µl         "
          },
          {
            "testCode": "514UPRO        ",
            "testName": "Protein",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          }
        ]
      }
    },
    {
      "id": 3086535,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446434,
      "itemId": 359446434,
      "mobileId": "5d77119ab7d4821ba21d4695",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 11:07:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 11:06:35",
      "orderStatus": "4",
      "accessionId": "LAB201909100891",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN CHOLESTEROL",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "LAB",
      "deleted": "0",
      "result": {
        "resultCode": "100919-1321",
        "dateIn": "2019-09-10 10:20:00",
        "dateGet": null,
        "comment": null,
        "doctorOrder": null,
        "placeOrder": "PHÒNG KHÁM",
        "placeObject": "PK DR.OH",
        "reportUrl": "/api/report/lab/354b436272516b54645a303d5730454c793256554f54756762335366336c484d46673d3d",
        "isResultLater": false,
        "testList": [
          {
            "testCode": "010TPTTBM      ",
            "testName": "* TPT tế bào máu bằng máy đếm Laser",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "012WBC         ",
            "testName": "        WBC",
            "result": "7.47",
            "normalRange": "4.5 - 10.5                          ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "013NEU%        ",
            "testName": "        NEU %",
            "result": "74.3",
            "normalRange": "43.0 - 72.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "014LYM%        ",
            "testName": "        LYM%",
            "result": "15.9",
            "normalRange": "18.0 - 43.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "017MONO%       ",
            "testName": "        MONO%",
            "result": "5.8",
            "normalRange": "4.0 - 12.0                          ",
            "unit": "%              "
          },
          {
            "testCode": "018EOS%        ",
            "testName": "        EOS%",
            "result": "3.6",
            "normalRange": "0.0 - 8.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "019BASO%       ",
            "testName": "        BASO%",
            "result": "0.4",
            "normalRange": "0.0 - 2.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "020NEU         ",
            "testName": "        NEU",
            "result": "5.55",
            "normalRange": "1.8 - 7.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "021LYM         ",
            "testName": "        LYM",
            "result": "1.19",
            "normalRange": "1.0 - 4.8                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "024MON         ",
            "testName": "        MONO",
            "result": "0.43",
            "normalRange": "0.2 - 0.9                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "025EOS         ",
            "testName": "        EOS",
            "result": "0.27",
            "normalRange": "0.0 - 0.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "026BASO        ",
            "testName": "        BASO",
            "result": "0.03",
            "normalRange": "0.0 - 0.4                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "027RBC         ",
            "testName": "        RBC",
            "result": "4.7",
            "normalRange": "4.0 - 5.4                           ",
            "unit": "T/mm3          "
          },
          {
            "testCode": "028HGB         ",
            "testName": "        HGB",
            "result": "14.5",
            "normalRange": "11.0 - 15.5                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "029HCT         ",
            "testName": "        HCT",
            "result": "40.8",
            "normalRange": "34.4 - 48.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "030MCV         ",
            "testName": "        MCV",
            "result": "86.8",
            "normalRange": "80.0 - 97.0                         ",
            "unit": "um3            "
          },
          {
            "testCode": "031MCH         ",
            "testName": "        MCH",
            "result": "30.9",
            "normalRange": "27.0 - 33.0                         ",
            "unit": "pg             "
          },
          {
            "testCode": "032MCHC        ",
            "testName": "        MCHC",
            "result": "35.5",
            "normalRange": "31.0 - 36.0                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "033RDW         ",
            "testName": "        RDW",
            "result": "12.8",
            "normalRange": "11.0 - 14.5                         ",
            "unit": "%              "
          },
          {
            "testCode": "034PLT         ",
            "testName": "        PLT",
            "result": "264.0",
            "normalRange": "150.0 - 440.0                       ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "035MPV         ",
            "testName": "        MPV",
            "result": "10.3",
            "normalRange": "6.0 - 11.0                          ",
            "unit": "um3            "
          },
          {
            "testCode": "129GLU         ",
            "testName": "Glucose",
            "result": " 5.44",
            "normalRange": "4.1 - 6.6                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "140URE         ",
            "testName": "Urea",
            "result": " 6.27",
            "normalRange": "1.7 - 8.3                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "141CRE         ",
            "testName": "Creatinine",
            "result": " 87.84",
            "normalRange": "62.0 - 115.0                        ",
            "unit": "µmol/L         "
          },
          {
            "testCode": "143CHO         ",
            "testName": "Cholesterol Total",
            "result": " 3.81",
            "normalRange": "<5.2                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "144TRI         ",
            "testName": "Triglycerides",
            "result": " 0.90",
            "normalRange": "<2.3                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "145HDL         ",
            "testName": "HDL  Cholesterol",
            "result": " 1.20",
            "normalRange": ">1.0                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "146LDL         ",
            "testName": "LDL Cholesterol",
            "result": " 2.20",
            "normalRange": "<3.9                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "155AST         ",
            "testName": "AST (SGOT)",
            "result": " 16.69",
            "normalRange": "<37.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "156ALT         ",
            "testName": "ALT (SGPT)",
            "result": " 29.67",
            "normalRange": "<40.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "208Cyfra21-1   ",
            "testName": "Cyfra 21-1",
            "result": " 1.67",
            "normalRange": "<3.30                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "211H.P         ",
            "testName": "H.Pylory ( Rapid test)",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "361CEA         ",
            "testName": "CEA",
            "result": " 2.11",
            "normalRange": "< 5.0                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "364CA19-9      ",
            "testName": "CA 19 - 9",
            "result": " 15.39",
            "normalRange": "< 33.0                              ",
            "unit": "U/mL           "
          },
          {
            "testCode": "430PSAtotal    ",
            "testName": "PSA total",
            "result": " 0.471",
            "normalRange": "< 4.0                               ",
            "unit": "ng/mL          "
          },
          {
            "testCode": "501PTNT        ",
            "testName": "* Nước tiểu 10 thông số",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "502            ",
            "testName": "COLOR",
            "result": "Yellow",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502A           ",
            "testName": "CLARITY",
            "result": "Clear",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502BLO         ",
            "testName": "Blood",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Blo/µl         "
          },
          {
            "testCode": "503UURO        ",
            "testName": "Urobilinogen",
            "result": "0.19",
            "normalRange": "0.0 - 1.0                           ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "504UBIL        ",
            "testName": "Bilirubin",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "505UNIT        ",
            "testName": "Nitrite",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "506UKET        ",
            "testName": "Ketones",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "507UGLU        ",
            "testName": "Glucose",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "508UPH         ",
            "testName": "pH",
            "result": "8.5",
            "normalRange": "5.5 - 7.0                           ",
            "unit": null
          },
          {
            "testCode": "509USG         ",
            "testName": "S.G(tỷ trọng)",
            "result": "1.020",
            "normalRange": "1.010 - 1.025                       ",
            "unit": null
          },
          {
            "testCode": "510ULEU        ",
            "testName": "Leukocytes",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Leu/µl         "
          },
          {
            "testCode": "514UPRO        ",
            "testName": "Protein",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          }
        ]
      }
    },
    {
      "id": 3086536,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446435,
      "itemId": 359446435,
      "mobileId": "5d77119ab7d4821ba21d4697",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 11:07:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 11:06:35",
      "orderStatus": "4",
      "accessionId": "LAB201909100892",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN LDL-C",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "LAB",
      "deleted": "0",
      "result": {
        "resultCode": "100919-1321",
        "dateIn": "2019-09-10 10:20:00",
        "dateGet": null,
        "comment": null,
        "doctorOrder": null,
        "placeOrder": "PHÒNG KHÁM",
        "placeObject": "PK DR.OH",
        "reportUrl": "/api/report/lab/7250644f526b5a684b61773d446f53364e5151665a4a6d58326f61347566444d37673d3d",
        "isResultLater": false,
        "testList": [
          {
            "testCode": "010TPTTBM      ",
            "testName": "* TPT tế bào máu bằng máy đếm Laser",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "012WBC         ",
            "testName": "        WBC",
            "result": "7.47",
            "normalRange": "4.5 - 10.5                          ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "013NEU%        ",
            "testName": "        NEU %",
            "result": "74.3",
            "normalRange": "43.0 - 72.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "014LYM%        ",
            "testName": "        LYM%",
            "result": "15.9",
            "normalRange": "18.0 - 43.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "017MONO%       ",
            "testName": "        MONO%",
            "result": "5.8",
            "normalRange": "4.0 - 12.0                          ",
            "unit": "%              "
          },
          {
            "testCode": "018EOS%        ",
            "testName": "        EOS%",
            "result": "3.6",
            "normalRange": "0.0 - 8.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "019BASO%       ",
            "testName": "        BASO%",
            "result": "0.4",
            "normalRange": "0.0 - 2.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "020NEU         ",
            "testName": "        NEU",
            "result": "5.55",
            "normalRange": "1.8 - 7.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "021LYM         ",
            "testName": "        LYM",
            "result": "1.19",
            "normalRange": "1.0 - 4.8                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "024MON         ",
            "testName": "        MONO",
            "result": "0.43",
            "normalRange": "0.2 - 0.9                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "025EOS         ",
            "testName": "        EOS",
            "result": "0.27",
            "normalRange": "0.0 - 0.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "026BASO        ",
            "testName": "        BASO",
            "result": "0.03",
            "normalRange": "0.0 - 0.4                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "027RBC         ",
            "testName": "        RBC",
            "result": "4.7",
            "normalRange": "4.0 - 5.4                           ",
            "unit": "T/mm3          "
          },
          {
            "testCode": "028HGB         ",
            "testName": "        HGB",
            "result": "14.5",
            "normalRange": "11.0 - 15.5                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "029HCT         ",
            "testName": "        HCT",
            "result": "40.8",
            "normalRange": "34.4 - 48.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "030MCV         ",
            "testName": "        MCV",
            "result": "86.8",
            "normalRange": "80.0 - 97.0                         ",
            "unit": "um3            "
          },
          {
            "testCode": "031MCH         ",
            "testName": "        MCH",
            "result": "30.9",
            "normalRange": "27.0 - 33.0                         ",
            "unit": "pg             "
          },
          {
            "testCode": "032MCHC        ",
            "testName": "        MCHC",
            "result": "35.5",
            "normalRange": "31.0 - 36.0                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "033RDW         ",
            "testName": "        RDW",
            "result": "12.8",
            "normalRange": "11.0 - 14.5                         ",
            "unit": "%              "
          },
          {
            "testCode": "034PLT         ",
            "testName": "        PLT",
            "result": "264.0",
            "normalRange": "150.0 - 440.0                       ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "035MPV         ",
            "testName": "        MPV",
            "result": "10.3",
            "normalRange": "6.0 - 11.0                          ",
            "unit": "um3            "
          },
          {
            "testCode": "129GLU         ",
            "testName": "Glucose",
            "result": " 5.44",
            "normalRange": "4.1 - 6.6                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "140URE         ",
            "testName": "Urea",
            "result": " 6.27",
            "normalRange": "1.7 - 8.3                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "141CRE         ",
            "testName": "Creatinine",
            "result": " 87.84",
            "normalRange": "62.0 - 115.0                        ",
            "unit": "µmol/L         "
          },
          {
            "testCode": "143CHO         ",
            "testName": "Cholesterol Total",
            "result": " 3.81",
            "normalRange": "<5.2                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "144TRI         ",
            "testName": "Triglycerides",
            "result": " 0.90",
            "normalRange": "<2.3                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "145HDL         ",
            "testName": "HDL  Cholesterol",
            "result": " 1.20",
            "normalRange": ">1.0                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "146LDL         ",
            "testName": "LDL Cholesterol",
            "result": " 2.20",
            "normalRange": "<3.9                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "155AST         ",
            "testName": "AST (SGOT)",
            "result": " 16.69",
            "normalRange": "<37.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "156ALT         ",
            "testName": "ALT (SGPT)",
            "result": " 29.67",
            "normalRange": "<40.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "208Cyfra21-1   ",
            "testName": "Cyfra 21-1",
            "result": " 1.67",
            "normalRange": "<3.30                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "211H.P         ",
            "testName": "H.Pylory ( Rapid test)",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "361CEA         ",
            "testName": "CEA",
            "result": " 2.11",
            "normalRange": "< 5.0                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "364CA19-9      ",
            "testName": "CA 19 - 9",
            "result": " 15.39",
            "normalRange": "< 33.0                              ",
            "unit": "U/mL           "
          },
          {
            "testCode": "430PSAtotal    ",
            "testName": "PSA total",
            "result": " 0.471",
            "normalRange": "< 4.0                               ",
            "unit": "ng/mL          "
          },
          {
            "testCode": "501PTNT        ",
            "testName": "* Nước tiểu 10 thông số",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "502            ",
            "testName": "COLOR",
            "result": "Yellow",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502A           ",
            "testName": "CLARITY",
            "result": "Clear",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502BLO         ",
            "testName": "Blood",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Blo/µl         "
          },
          {
            "testCode": "503UURO        ",
            "testName": "Urobilinogen",
            "result": "0.19",
            "normalRange": "0.0 - 1.0                           ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "504UBIL        ",
            "testName": "Bilirubin",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "505UNIT        ",
            "testName": "Nitrite",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "506UKET        ",
            "testName": "Ketones",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "507UGLU        ",
            "testName": "Glucose",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "508UPH         ",
            "testName": "pH",
            "result": "8.5",
            "normalRange": "5.5 - 7.0                           ",
            "unit": null
          },
          {
            "testCode": "509USG         ",
            "testName": "S.G(tỷ trọng)",
            "result": "1.020",
            "normalRange": "1.010 - 1.025                       ",
            "unit": null
          },
          {
            "testCode": "510ULEU        ",
            "testName": "Leukocytes",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Leu/µl         "
          },
          {
            "testCode": "514UPRO        ",
            "testName": "Protein",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          }
        ]
      }
    },
    {
      "id": 3086537,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446436,
      "itemId": 359446436,
      "mobileId": "5d77119ab7d4821ba21d4699",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 11:07:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 11:06:35",
      "orderStatus": "4",
      "accessionId": "LAB201909100893",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN HDL-C",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "LAB",
      "deleted": "0",
      "result": {
        "resultCode": "100919-1321",
        "dateIn": "2019-09-10 10:20:00",
        "dateGet": null,
        "comment": null,
        "doctorOrder": null,
        "placeOrder": "PHÒNG KHÁM",
        "placeObject": "PK DR.OH",
        "reportUrl": "/api/report/lab/4d717242447a6b56314b383d6145616371767831655954624641596d7847466132413d3d",
        "isResultLater": false,
        "testList": [
          {
            "testCode": "010TPTTBM      ",
            "testName": "* TPT tế bào máu bằng máy đếm Laser",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "012WBC         ",
            "testName": "        WBC",
            "result": "7.47",
            "normalRange": "4.5 - 10.5                          ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "013NEU%        ",
            "testName": "        NEU %",
            "result": "74.3",
            "normalRange": "43.0 - 72.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "014LYM%        ",
            "testName": "        LYM%",
            "result": "15.9",
            "normalRange": "18.0 - 43.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "017MONO%       ",
            "testName": "        MONO%",
            "result": "5.8",
            "normalRange": "4.0 - 12.0                          ",
            "unit": "%              "
          },
          {
            "testCode": "018EOS%        ",
            "testName": "        EOS%",
            "result": "3.6",
            "normalRange": "0.0 - 8.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "019BASO%       ",
            "testName": "        BASO%",
            "result": "0.4",
            "normalRange": "0.0 - 2.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "020NEU         ",
            "testName": "        NEU",
            "result": "5.55",
            "normalRange": "1.8 - 7.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "021LYM         ",
            "testName": "        LYM",
            "result": "1.19",
            "normalRange": "1.0 - 4.8                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "024MON         ",
            "testName": "        MONO",
            "result": "0.43",
            "normalRange": "0.2 - 0.9                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "025EOS         ",
            "testName": "        EOS",
            "result": "0.27",
            "normalRange": "0.0 - 0.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "026BASO        ",
            "testName": "        BASO",
            "result": "0.03",
            "normalRange": "0.0 - 0.4                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "027RBC         ",
            "testName": "        RBC",
            "result": "4.7",
            "normalRange": "4.0 - 5.4                           ",
            "unit": "T/mm3          "
          },
          {
            "testCode": "028HGB         ",
            "testName": "        HGB",
            "result": "14.5",
            "normalRange": "11.0 - 15.5                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "029HCT         ",
            "testName": "        HCT",
            "result": "40.8",
            "normalRange": "34.4 - 48.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "030MCV         ",
            "testName": "        MCV",
            "result": "86.8",
            "normalRange": "80.0 - 97.0                         ",
            "unit": "um3            "
          },
          {
            "testCode": "031MCH         ",
            "testName": "        MCH",
            "result": "30.9",
            "normalRange": "27.0 - 33.0                         ",
            "unit": "pg             "
          },
          {
            "testCode": "032MCHC        ",
            "testName": "        MCHC",
            "result": "35.5",
            "normalRange": "31.0 - 36.0                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "033RDW         ",
            "testName": "        RDW",
            "result": "12.8",
            "normalRange": "11.0 - 14.5                         ",
            "unit": "%              "
          },
          {
            "testCode": "034PLT         ",
            "testName": "        PLT",
            "result": "264.0",
            "normalRange": "150.0 - 440.0                       ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "035MPV         ",
            "testName": "        MPV",
            "result": "10.3",
            "normalRange": "6.0 - 11.0                          ",
            "unit": "um3            "
          },
          {
            "testCode": "129GLU         ",
            "testName": "Glucose",
            "result": " 5.44",
            "normalRange": "4.1 - 6.6                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "140URE         ",
            "testName": "Urea",
            "result": " 6.27",
            "normalRange": "1.7 - 8.3                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "141CRE         ",
            "testName": "Creatinine",
            "result": " 87.84",
            "normalRange": "62.0 - 115.0                        ",
            "unit": "µmol/L         "
          },
          {
            "testCode": "143CHO         ",
            "testName": "Cholesterol Total",
            "result": " 3.81",
            "normalRange": "<5.2                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "144TRI         ",
            "testName": "Triglycerides",
            "result": " 0.90",
            "normalRange": "<2.3                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "145HDL         ",
            "testName": "HDL  Cholesterol",
            "result": " 1.20",
            "normalRange": ">1.0                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "146LDL         ",
            "testName": "LDL Cholesterol",
            "result": " 2.20",
            "normalRange": "<3.9                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "155AST         ",
            "testName": "AST (SGOT)",
            "result": " 16.69",
            "normalRange": "<37.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "156ALT         ",
            "testName": "ALT (SGPT)",
            "result": " 29.67",
            "normalRange": "<40.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "208Cyfra21-1   ",
            "testName": "Cyfra 21-1",
            "result": " 1.67",
            "normalRange": "<3.30                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "211H.P         ",
            "testName": "H.Pylory ( Rapid test)",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "361CEA         ",
            "testName": "CEA",
            "result": " 2.11",
            "normalRange": "< 5.0                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "364CA19-9      ",
            "testName": "CA 19 - 9",
            "result": " 15.39",
            "normalRange": "< 33.0                              ",
            "unit": "U/mL           "
          },
          {
            "testCode": "430PSAtotal    ",
            "testName": "PSA total",
            "result": " 0.471",
            "normalRange": "< 4.0                               ",
            "unit": "ng/mL          "
          },
          {
            "testCode": "501PTNT        ",
            "testName": "* Nước tiểu 10 thông số",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "502            ",
            "testName": "COLOR",
            "result": "Yellow",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502A           ",
            "testName": "CLARITY",
            "result": "Clear",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502BLO         ",
            "testName": "Blood",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Blo/µl         "
          },
          {
            "testCode": "503UURO        ",
            "testName": "Urobilinogen",
            "result": "0.19",
            "normalRange": "0.0 - 1.0                           ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "504UBIL        ",
            "testName": "Bilirubin",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "505UNIT        ",
            "testName": "Nitrite",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "506UKET        ",
            "testName": "Ketones",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "507UGLU        ",
            "testName": "Glucose",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "508UPH         ",
            "testName": "pH",
            "result": "8.5",
            "normalRange": "5.5 - 7.0                           ",
            "unit": null
          },
          {
            "testCode": "509USG         ",
            "testName": "S.G(tỷ trọng)",
            "result": "1.020",
            "normalRange": "1.010 - 1.025                       ",
            "unit": null
          },
          {
            "testCode": "510ULEU        ",
            "testName": "Leukocytes",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Leu/µl         "
          },
          {
            "testCode": "514UPRO        ",
            "testName": "Protein",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          }
        ]
      }
    },
    {
      "id": 3086538,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446437,
      "itemId": 359446437,
      "mobileId": "5d77119ab7d4821ba21d469b",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 11:07:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 11:06:35",
      "orderStatus": "4",
      "accessionId": "LAB201909100894",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN TRIGLYCERIDES",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "LAB",
      "deleted": "0",
      "result": {
        "resultCode": "100919-1321",
        "dateIn": "2019-09-10 10:20:00",
        "dateGet": null,
        "comment": null,
        "doctorOrder": null,
        "placeOrder": "PHÒNG KHÁM",
        "placeObject": "PK DR.OH",
        "reportUrl": "/api/report/lab/4b382f796f67455744646b3d422f4877486f694f5a67316d6f463256647542306b673d3d",
        "isResultLater": false,
        "testList": [
          {
            "testCode": "010TPTTBM      ",
            "testName": "* TPT tế bào máu bằng máy đếm Laser",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "012WBC         ",
            "testName": "        WBC",
            "result": "7.47",
            "normalRange": "4.5 - 10.5                          ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "013NEU%        ",
            "testName": "        NEU %",
            "result": "74.3",
            "normalRange": "43.0 - 72.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "014LYM%        ",
            "testName": "        LYM%",
            "result": "15.9",
            "normalRange": "18.0 - 43.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "017MONO%       ",
            "testName": "        MONO%",
            "result": "5.8",
            "normalRange": "4.0 - 12.0                          ",
            "unit": "%              "
          },
          {
            "testCode": "018EOS%        ",
            "testName": "        EOS%",
            "result": "3.6",
            "normalRange": "0.0 - 8.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "019BASO%       ",
            "testName": "        BASO%",
            "result": "0.4",
            "normalRange": "0.0 - 2.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "020NEU         ",
            "testName": "        NEU",
            "result": "5.55",
            "normalRange": "1.8 - 7.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "021LYM         ",
            "testName": "        LYM",
            "result": "1.19",
            "normalRange": "1.0 - 4.8                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "024MON         ",
            "testName": "        MONO",
            "result": "0.43",
            "normalRange": "0.2 - 0.9                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "025EOS         ",
            "testName": "        EOS",
            "result": "0.27",
            "normalRange": "0.0 - 0.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "026BASO        ",
            "testName": "        BASO",
            "result": "0.03",
            "normalRange": "0.0 - 0.4                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "027RBC         ",
            "testName": "        RBC",
            "result": "4.7",
            "normalRange": "4.0 - 5.4                           ",
            "unit": "T/mm3          "
          },
          {
            "testCode": "028HGB         ",
            "testName": "        HGB",
            "result": "14.5",
            "normalRange": "11.0 - 15.5                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "029HCT         ",
            "testName": "        HCT",
            "result": "40.8",
            "normalRange": "34.4 - 48.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "030MCV         ",
            "testName": "        MCV",
            "result": "86.8",
            "normalRange": "80.0 - 97.0                         ",
            "unit": "um3            "
          },
          {
            "testCode": "031MCH         ",
            "testName": "        MCH",
            "result": "30.9",
            "normalRange": "27.0 - 33.0                         ",
            "unit": "pg             "
          },
          {
            "testCode": "032MCHC        ",
            "testName": "        MCHC",
            "result": "35.5",
            "normalRange": "31.0 - 36.0                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "033RDW         ",
            "testName": "        RDW",
            "result": "12.8",
            "normalRange": "11.0 - 14.5                         ",
            "unit": "%              "
          },
          {
            "testCode": "034PLT         ",
            "testName": "        PLT",
            "result": "264.0",
            "normalRange": "150.0 - 440.0                       ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "035MPV         ",
            "testName": "        MPV",
            "result": "10.3",
            "normalRange": "6.0 - 11.0                          ",
            "unit": "um3            "
          },
          {
            "testCode": "129GLU         ",
            "testName": "Glucose",
            "result": " 5.44",
            "normalRange": "4.1 - 6.6                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "140URE         ",
            "testName": "Urea",
            "result": " 6.27",
            "normalRange": "1.7 - 8.3                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "141CRE         ",
            "testName": "Creatinine",
            "result": " 87.84",
            "normalRange": "62.0 - 115.0                        ",
            "unit": "µmol/L         "
          },
          {
            "testCode": "143CHO         ",
            "testName": "Cholesterol Total",
            "result": " 3.81",
            "normalRange": "<5.2                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "144TRI         ",
            "testName": "Triglycerides",
            "result": " 0.90",
            "normalRange": "<2.3                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "145HDL         ",
            "testName": "HDL  Cholesterol",
            "result": " 1.20",
            "normalRange": ">1.0                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "146LDL         ",
            "testName": "LDL Cholesterol",
            "result": " 2.20",
            "normalRange": "<3.9                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "155AST         ",
            "testName": "AST (SGOT)",
            "result": " 16.69",
            "normalRange": "<37.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "156ALT         ",
            "testName": "ALT (SGPT)",
            "result": " 29.67",
            "normalRange": "<40.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "208Cyfra21-1   ",
            "testName": "Cyfra 21-1",
            "result": " 1.67",
            "normalRange": "<3.30                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "211H.P         ",
            "testName": "H.Pylory ( Rapid test)",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "361CEA         ",
            "testName": "CEA",
            "result": " 2.11",
            "normalRange": "< 5.0                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "364CA19-9      ",
            "testName": "CA 19 - 9",
            "result": " 15.39",
            "normalRange": "< 33.0                              ",
            "unit": "U/mL           "
          },
          {
            "testCode": "430PSAtotal    ",
            "testName": "PSA total",
            "result": " 0.471",
            "normalRange": "< 4.0                               ",
            "unit": "ng/mL          "
          },
          {
            "testCode": "501PTNT        ",
            "testName": "* Nước tiểu 10 thông số",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "502            ",
            "testName": "COLOR",
            "result": "Yellow",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502A           ",
            "testName": "CLARITY",
            "result": "Clear",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502BLO         ",
            "testName": "Blood",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Blo/µl         "
          },
          {
            "testCode": "503UURO        ",
            "testName": "Urobilinogen",
            "result": "0.19",
            "normalRange": "0.0 - 1.0                           ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "504UBIL        ",
            "testName": "Bilirubin",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "505UNIT        ",
            "testName": "Nitrite",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "506UKET        ",
            "testName": "Ketones",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "507UGLU        ",
            "testName": "Glucose",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "508UPH         ",
            "testName": "pH",
            "result": "8.5",
            "normalRange": "5.5 - 7.0                           ",
            "unit": null
          },
          {
            "testCode": "509USG         ",
            "testName": "S.G(tỷ trọng)",
            "result": "1.020",
            "normalRange": "1.010 - 1.025                       ",
            "unit": null
          },
          {
            "testCode": "510ULEU        ",
            "testName": "Leukocytes",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Leu/µl         "
          },
          {
            "testCode": "514UPRO        ",
            "testName": "Protein",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          }
        ]
      }
    },
    {
      "id": 3086539,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446438,
      "itemId": 359446438,
      "mobileId": "5d77119ab7d4821ba21d469d",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 11:07:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 11:06:35",
      "orderStatus": "4",
      "accessionId": "LAB201909100895",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN SGPT",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "LAB",
      "deleted": "0",
      "result": {
        "resultCode": "100919-1321",
        "dateIn": "2019-09-10 10:20:00",
        "dateGet": null,
        "comment": null,
        "doctorOrder": null,
        "placeOrder": "PHÒNG KHÁM",
        "placeObject": "PK DR.OH",
        "reportUrl": "/api/report/lab/47506f4a675a326a3132773d484546714a45374f72324e4a664b44567566374856673d3d",
        "isResultLater": false,
        "testList": [
          {
            "testCode": "010TPTTBM      ",
            "testName": "* TPT tế bào máu bằng máy đếm Laser",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "012WBC         ",
            "testName": "        WBC",
            "result": "7.47",
            "normalRange": "4.5 - 10.5                          ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "013NEU%        ",
            "testName": "        NEU %",
            "result": "74.3",
            "normalRange": "43.0 - 72.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "014LYM%        ",
            "testName": "        LYM%",
            "result": "15.9",
            "normalRange": "18.0 - 43.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "017MONO%       ",
            "testName": "        MONO%",
            "result": "5.8",
            "normalRange": "4.0 - 12.0                          ",
            "unit": "%              "
          },
          {
            "testCode": "018EOS%        ",
            "testName": "        EOS%",
            "result": "3.6",
            "normalRange": "0.0 - 8.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "019BASO%       ",
            "testName": "        BASO%",
            "result": "0.4",
            "normalRange": "0.0 - 2.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "020NEU         ",
            "testName": "        NEU",
            "result": "5.55",
            "normalRange": "1.8 - 7.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "021LYM         ",
            "testName": "        LYM",
            "result": "1.19",
            "normalRange": "1.0 - 4.8                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "024MON         ",
            "testName": "        MONO",
            "result": "0.43",
            "normalRange": "0.2 - 0.9                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "025EOS         ",
            "testName": "        EOS",
            "result": "0.27",
            "normalRange": "0.0 - 0.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "026BASO        ",
            "testName": "        BASO",
            "result": "0.03",
            "normalRange": "0.0 - 0.4                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "027RBC         ",
            "testName": "        RBC",
            "result": "4.7",
            "normalRange": "4.0 - 5.4                           ",
            "unit": "T/mm3          "
          },
          {
            "testCode": "028HGB         ",
            "testName": "        HGB",
            "result": "14.5",
            "normalRange": "11.0 - 15.5                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "029HCT         ",
            "testName": "        HCT",
            "result": "40.8",
            "normalRange": "34.4 - 48.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "030MCV         ",
            "testName": "        MCV",
            "result": "86.8",
            "normalRange": "80.0 - 97.0                         ",
            "unit": "um3            "
          },
          {
            "testCode": "031MCH         ",
            "testName": "        MCH",
            "result": "30.9",
            "normalRange": "27.0 - 33.0                         ",
            "unit": "pg             "
          },
          {
            "testCode": "032MCHC        ",
            "testName": "        MCHC",
            "result": "35.5",
            "normalRange": "31.0 - 36.0                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "033RDW         ",
            "testName": "        RDW",
            "result": "12.8",
            "normalRange": "11.0 - 14.5                         ",
            "unit": "%              "
          },
          {
            "testCode": "034PLT         ",
            "testName": "        PLT",
            "result": "264.0",
            "normalRange": "150.0 - 440.0                       ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "035MPV         ",
            "testName": "        MPV",
            "result": "10.3",
            "normalRange": "6.0 - 11.0                          ",
            "unit": "um3            "
          },
          {
            "testCode": "129GLU         ",
            "testName": "Glucose",
            "result": " 5.44",
            "normalRange": "4.1 - 6.6                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "140URE         ",
            "testName": "Urea",
            "result": " 6.27",
            "normalRange": "1.7 - 8.3                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "141CRE         ",
            "testName": "Creatinine",
            "result": " 87.84",
            "normalRange": "62.0 - 115.0                        ",
            "unit": "µmol/L         "
          },
          {
            "testCode": "143CHO         ",
            "testName": "Cholesterol Total",
            "result": " 3.81",
            "normalRange": "<5.2                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "144TRI         ",
            "testName": "Triglycerides",
            "result": " 0.90",
            "normalRange": "<2.3                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "145HDL         ",
            "testName": "HDL  Cholesterol",
            "result": " 1.20",
            "normalRange": ">1.0                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "146LDL         ",
            "testName": "LDL Cholesterol",
            "result": " 2.20",
            "normalRange": "<3.9                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "155AST         ",
            "testName": "AST (SGOT)",
            "result": " 16.69",
            "normalRange": "<37.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "156ALT         ",
            "testName": "ALT (SGPT)",
            "result": " 29.67",
            "normalRange": "<40.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "208Cyfra21-1   ",
            "testName": "Cyfra 21-1",
            "result": " 1.67",
            "normalRange": "<3.30                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "211H.P         ",
            "testName": "H.Pylory ( Rapid test)",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "361CEA         ",
            "testName": "CEA",
            "result": " 2.11",
            "normalRange": "< 5.0                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "364CA19-9      ",
            "testName": "CA 19 - 9",
            "result": " 15.39",
            "normalRange": "< 33.0                              ",
            "unit": "U/mL           "
          },
          {
            "testCode": "430PSAtotal    ",
            "testName": "PSA total",
            "result": " 0.471",
            "normalRange": "< 4.0                               ",
            "unit": "ng/mL          "
          },
          {
            "testCode": "501PTNT        ",
            "testName": "* Nước tiểu 10 thông số",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "502            ",
            "testName": "COLOR",
            "result": "Yellow",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502A           ",
            "testName": "CLARITY",
            "result": "Clear",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502BLO         ",
            "testName": "Blood",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Blo/µl         "
          },
          {
            "testCode": "503UURO        ",
            "testName": "Urobilinogen",
            "result": "0.19",
            "normalRange": "0.0 - 1.0                           ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "504UBIL        ",
            "testName": "Bilirubin",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "505UNIT        ",
            "testName": "Nitrite",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "506UKET        ",
            "testName": "Ketones",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "507UGLU        ",
            "testName": "Glucose",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "508UPH         ",
            "testName": "pH",
            "result": "8.5",
            "normalRange": "5.5 - 7.0                           ",
            "unit": null
          },
          {
            "testCode": "509USG         ",
            "testName": "S.G(tỷ trọng)",
            "result": "1.020",
            "normalRange": "1.010 - 1.025                       ",
            "unit": null
          },
          {
            "testCode": "510ULEU        ",
            "testName": "Leukocytes",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Leu/µl         "
          },
          {
            "testCode": "514UPRO        ",
            "testName": "Protein",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          }
        ]
      }
    },
    {
      "id": 3086540,
      "patientId": 257173,
      "ticketId": 59450279,
      "ticketItemId": 59446439,
      "itemId": 359446439,
      "mobileId": "5d77119ab7d4821ba21d469f",
      "mobileCode": "SV40020745",
      "mobileDate": "2019-09-10 11:07:05",
      "orderDate": "2019-09-10 10:01:19",
      "updateDate": "2019-09-10 11:06:35",
      "orderStatus": "4",
      "accessionId": "LAB201909100896",
      "notes": null,
      "diagnosis": null,
      "serviceName": "XN SGOT",
      "departmentName": "HĐ III Phòng Khám",
      "providerName": null,
      "modality": "LAB",
      "deleted": "0",
      "result": {
        "resultCode": "100919-1321",
        "dateIn": "2019-09-10 10:20:00",
        "dateGet": null,
        "comment": null,
        "doctorOrder": null,
        "placeOrder": "PHÒNG KHÁM",
        "placeObject": "PK DR.OH",
        "reportUrl": "/api/report/lab/772f35304656397758454d3d61534f342b6f503652527268654875394847666c6e513d3d",
        "isResultLater": false,
        "testList": [
          {
            "testCode": "010TPTTBM      ",
            "testName": "* TPT tế bào máu bằng máy đếm Laser",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "012WBC         ",
            "testName": "        WBC",
            "result": "7.47",
            "normalRange": "4.5 - 10.5                          ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "013NEU%        ",
            "testName": "        NEU %",
            "result": "74.3",
            "normalRange": "43.0 - 72.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "014LYM%        ",
            "testName": "        LYM%",
            "result": "15.9",
            "normalRange": "18.0 - 43.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "017MONO%       ",
            "testName": "        MONO%",
            "result": "5.8",
            "normalRange": "4.0 - 12.0                          ",
            "unit": "%              "
          },
          {
            "testCode": "018EOS%        ",
            "testName": "        EOS%",
            "result": "3.6",
            "normalRange": "0.0 - 8.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "019BASO%       ",
            "testName": "        BASO%",
            "result": "0.4",
            "normalRange": "0.0 - 2.0                           ",
            "unit": "%              "
          },
          {
            "testCode": "020NEU         ",
            "testName": "        NEU",
            "result": "5.55",
            "normalRange": "1.8 - 7.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "021LYM         ",
            "testName": "        LYM",
            "result": "1.19",
            "normalRange": "1.0 - 4.8                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "024MON         ",
            "testName": "        MONO",
            "result": "0.43",
            "normalRange": "0.2 - 0.9                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "025EOS         ",
            "testName": "        EOS",
            "result": "0.27",
            "normalRange": "0.0 - 0.7                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "026BASO        ",
            "testName": "        BASO",
            "result": "0.03",
            "normalRange": "0.0 - 0.4                           ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "027RBC         ",
            "testName": "        RBC",
            "result": "4.7",
            "normalRange": "4.0 - 5.4                           ",
            "unit": "T/mm3          "
          },
          {
            "testCode": "028HGB         ",
            "testName": "        HGB",
            "result": "14.5",
            "normalRange": "11.0 - 15.5                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "029HCT         ",
            "testName": "        HCT",
            "result": "40.8",
            "normalRange": "34.4 - 48.0                         ",
            "unit": "%              "
          },
          {
            "testCode": "030MCV         ",
            "testName": "        MCV",
            "result": "86.8",
            "normalRange": "80.0 - 97.0                         ",
            "unit": "um3            "
          },
          {
            "testCode": "031MCH         ",
            "testName": "        MCH",
            "result": "30.9",
            "normalRange": "27.0 - 33.0                         ",
            "unit": "pg             "
          },
          {
            "testCode": "032MCHC        ",
            "testName": "        MCHC",
            "result": "35.5",
            "normalRange": "31.0 - 36.0                         ",
            "unit": "g/dl           "
          },
          {
            "testCode": "033RDW         ",
            "testName": "        RDW",
            "result": "12.8",
            "normalRange": "11.0 - 14.5                         ",
            "unit": "%              "
          },
          {
            "testCode": "034PLT         ",
            "testName": "        PLT",
            "result": "264.0",
            "normalRange": "150.0 - 440.0                       ",
            "unit": "K/mm3          "
          },
          {
            "testCode": "035MPV         ",
            "testName": "        MPV",
            "result": "10.3",
            "normalRange": "6.0 - 11.0                          ",
            "unit": "um3            "
          },
          {
            "testCode": "129GLU         ",
            "testName": "Glucose",
            "result": " 5.44",
            "normalRange": "4.1 - 6.6                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "140URE         ",
            "testName": "Urea",
            "result": " 6.27",
            "normalRange": "1.7 - 8.3                           ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "141CRE         ",
            "testName": "Creatinine",
            "result": " 87.84",
            "normalRange": "62.0 - 115.0                        ",
            "unit": "µmol/L         "
          },
          {
            "testCode": "143CHO         ",
            "testName": "Cholesterol Total",
            "result": " 3.81",
            "normalRange": "<5.2                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "144TRI         ",
            "testName": "Triglycerides",
            "result": " 0.90",
            "normalRange": "<2.3                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "145HDL         ",
            "testName": "HDL  Cholesterol",
            "result": " 1.20",
            "normalRange": ">1.0                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "146LDL         ",
            "testName": "LDL Cholesterol",
            "result": " 2.20",
            "normalRange": "<3.9                                ",
            "unit": "mmol/L         "
          },
          {
            "testCode": "155AST         ",
            "testName": "AST (SGOT)",
            "result": " 16.69",
            "normalRange": "<37.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "156ALT         ",
            "testName": "ALT (SGPT)",
            "result": " 29.67",
            "normalRange": "<40.0                               ",
            "unit": "U/L            "
          },
          {
            "testCode": "208Cyfra21-1   ",
            "testName": "Cyfra 21-1",
            "result": " 1.67",
            "normalRange": "<3.30                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "211H.P         ",
            "testName": "H.Pylory ( Rapid test)",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "361CEA         ",
            "testName": "CEA",
            "result": " 2.11",
            "normalRange": "< 5.0                               ",
            "unit": "ng/ml          "
          },
          {
            "testCode": "364CA19-9      ",
            "testName": "CA 19 - 9",
            "result": " 15.39",
            "normalRange": "< 33.0                              ",
            "unit": "U/mL           "
          },
          {
            "testCode": "430PSAtotal    ",
            "testName": "PSA total",
            "result": " 0.471",
            "normalRange": "< 4.0                               ",
            "unit": "ng/mL          "
          },
          {
            "testCode": "501PTNT        ",
            "testName": "* Nước tiểu 10 thông số",
            "result": ".",
            "normalRange": null,
            "unit": null
          },
          {
            "testCode": "502            ",
            "testName": "COLOR",
            "result": "Yellow",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502A           ",
            "testName": "CLARITY",
            "result": "Clear",
            "normalRange": "                                    ",
            "unit": "               "
          },
          {
            "testCode": "502BLO         ",
            "testName": "Blood",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Blo/µl         "
          },
          {
            "testCode": "503UURO        ",
            "testName": "Urobilinogen",
            "result": "0.19",
            "normalRange": "0.0 - 1.0                           ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "504UBIL        ",
            "testName": "Bilirubin",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "505UNIT        ",
            "testName": "Nitrite",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": null
          },
          {
            "testCode": "506UKET        ",
            "testName": "Ketones",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "507UGLU        ",
            "testName": "Glucose",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          },
          {
            "testCode": "508UPH         ",
            "testName": "pH",
            "result": "8.5",
            "normalRange": "5.5 - 7.0                           ",
            "unit": null
          },
          {
            "testCode": "509USG         ",
            "testName": "S.G(tỷ trọng)",
            "result": "1.020",
            "normalRange": "1.010 - 1.025                       ",
            "unit": null
          },
          {
            "testCode": "510ULEU        ",
            "testName": "Leukocytes",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "Leu/µl         "
          },
          {
            "testCode": "514UPRO        ",
            "testName": "Protein",
            "result": "Negative",
            "normalRange": "Negative                            ",
            "unit": "mg/dL          "
          }
        ]
      }
    }
  ]
}
}