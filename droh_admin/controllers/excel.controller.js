'use strict'
const profileModel      = require('../models/profile');
const Helper            = require('../helper/helper');
const Config            = require('../config/config.json');
const moment            = require('moment');
const Constant          = require('../constant');
const ErrUtil           = require('../error_code');
const UserModel         = require('../models/user');
const ConvertPhone      = require('../helper/convert_phone');
const provinceModel     = require("../models/province");
const districtModel     = require("../models/district");
const wardModel         = require("../models/ward");
const regHisRoute       = "/profiles/:id/patient_code";
const OrderModel        = require("../models/order");
const InvoiceModel      = require("../models/invoice");
const InvoiceItemModel  = require("../models/invoice_item");
const ProfileController = require('../controllers/profile');
const TokenSecurity     = require('../helper/token_security');
const AccountModel      = require('../models/account');
const ProfileModel      = require('../models/profile');
const LogDebug          = require('../helper/log_debug');
const logger            = require('../helper/logger');
const CustomerError     = require('../helper/custom_error');
function Excel() {
    this.INDEX = async (req, res) => {
        try {           
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: "Problem with data" })
        }
    };

    this.DETAIL = (req, res) => {};
    this.CREATE = (req, res) => {};    
    this.UPDATE = (req, res) => {}; 
    this.DELETE = (req, res) => {}; 

    /** 
      * Filter Data before import
      **/

    this.FilterProfile = async (req, res) => {
        try{
            let profile = req.body;
            if(profile.length == 0){
                Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: "Problem with data" })
            }

            let result = {};
                result['success'] = [];
                result['error']   = [];

            //----------------- Check field in each profile ---------------
            //Check Sex
            //Check Birthday
            //Check Relation
            //Check Phone
            //Check Province
            //Check District
            //Check Ward 
            //-------------------------------------------------------------
            for (var i = 0; i < profile.length; i++) {
                if(!profile[i].Phone || profile[i].Phone == "" || !profile[i].Name || profile[i].Name == "") continue;
                let real = {};
                real['user_id']  = await getUserId(profile[i].Phone);
                real['Province'] = await getProvince(profile[i].Province);
                real['District'] = await getDistrict(profile[i].District, real['Province']);
                real['Ward']     = await getWard(profile[i].Ward, real['District']);
                real['Phone']    = await getPhone(profile[i].Phone);
                real['Birthday'] = await getBirthday(profile[i].Birthday);
                real['Sex']      = await getSex(profile[i].Sex);
                //real['Relation'] = await getRelation(profile[i].Relationship);
                real['Relation'] = 'owner';

                profile[i]['real'] = real;

                //Array error
                if(!real['Province']
                    || !real['District']
                    || !real['Ward']
                    || !real['Phone']['status']
                    || !real['Birthday']['status']
                    || !real['Sex']['status']
                ){
                    result['error'].push(profile[i]);
                }else{ //Array Success
                    result['success'].push(profile[i]);
                }
            }

            return Helper.responseJson(res, true, result, 200);
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: "Problem with data" });
            //Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData','vi','Filter dữ liệu import bị lỗi.'))
        }
    }    

    /** 
      * Filter Data before import
      * For Import Service Only
      **/

    this.FilterProfileForImportService = async (req, res) => {
        try{
            let profile = req.body;
            if(profile.length == 0){
                Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: "Problem with data" })
            }

            let result = {};
                result['success']     = [];
                result['profiles_new'] = [];
                result['error']       = [];

            //----------------- Check field in each profile ---------------
            //Check Sex
            //Check Birthday
            //Check Relation
            //Check Phone
            //Check Province
            //Check District
            //Check Ward 
            //-------------------------------------------------------------
            for (var i = 0; i < profile.length; i++) {
                if(!profile[i].Phone || profile[i].Phone == "" || !profile[i].Name || profile[i].Name == "") continue;
                let real = {};
                real['user_id']  = await getUserId(profile[i].Phone);
                real['Province'] = await getProvince(profile[i].Province);
                real['District'] = await getDistrict(profile[i].District, real['Province']);
                real['Ward']     = await getWard(profile[i].Ward, real['District']);
                real['Phone']    = await getPhone(profile[i].Phone);
                real['Birthday'] = await getBirthday(profile[i].Birthday);
                real['Sex']      = await getSex(profile[i].Sex);
                //real['Relation'] = await getRelation(profile[i].Relationship);
                real['Relation'] = 'owner';

                profile[i]['real'] = real;

                //Array error
                if(!real['user_id'] && real['Phone']['status'])
                {
                    result['profiles_new'].push(profile[i]);
                }else if(!real['Province']
                    || !real['District']
                    || !real['Ward']
                    || !real['Phone']['status']
                    || !real['Birthday']['status']
                    || !real['Sex']['status']
                ) {
                    result['error'].push(profile[i]);
                }else{ //Array Success
                    result['success'].push(profile[i]);
                }
            }

            return Helper.responseJson(res, true, result, 200);
        }catch(ex){
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: "Problem with data" });
            //Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData','vi','Filter dữ liệu import bị lỗi.'))
        }
    }    


    /**
      *Create Order By Excel
      *@find user & profle
      *@create order
      **/
    this.CreateOrder = async (req, res, next) => {

        let oh_token = req.headers.oh_token;
        try{
            let data = req.body.one_health_msg;
            if(data.length == 0){
                throw new CustomerError('ProblemData', 'vi', 'Dữ liệu gửi lên không hợp lệ');
            }

            //------------- GET USER && USER PROFILE ----------//nopa
            let cond = {
              
            }

            if (data.profile.user){
                cond._id =  data.profile.user
            }else{
                cond.username = data.profile.username
            }

            let user = await UserModel.Model.findOne(cond);
            if(!user){
                throw new CustomerError('ProblemData', 'vi', 'Tài khoản chưa đăng ký');
            }

            //Get Profile
            let condition = { 
                active: true, 
                deleted: { $ne: true },
                user:user._id,
                relationship : "owner"
            }

            let profile = await profileModel.Model.findOne(condition);
            //-------------------------------------------------//

            //------------ Register HIS patien code -----------//
            if (profile 
                &&  (!profile.his_profile 
                     ||!profile.his_profile.patient_code 
                     || profile.his_profile.patient_code == ""
                    )) {
                console.log("Reg HIS there");
                let updatedProfile = await Helper.RequestPromise({
                    url: Config.url_server + regHisRoute.replace(":id", profile.id),
                    method: "POST",
                    body: {one_health_msg: { profile: profile }},
                    qs: { source: "hongduc" },
                    json: true,
                    headers: {oh_token: oh_token}
                });

                console.log("reg HIS ", updatedProfile);
              }
            //-------------------------------------------------//

            //------------ CREATE ORDER -----------------------//
            let orderData = {};
                orderData['user']         = user._id;
                orderData['service']      = data.service;
                orderData['payment_type'] = 1;
                orderData['profile']      = profile._id;
                orderData['services_reg'] = data.services_reg;
                orderData['serial_exam']  = data.serial_exam;

            var createOrder = await Helper.RequestPromise({
                url: Config.droh_api + '/order',
                method: "POST",
                body: {one_health_msg: orderData},
                headers: {oh_token: user.token},
                json: true
            });
            //-------------------------------------------------//

            console.log("======== CREATE ORDER =========", createOrder);

            if (!createOrder || createOrder.result == "false"){
                throw new CustomerError('ProblemData', 'vi', createOrder.error.message);
            }

            return Helper.successHandler(res, true, 200, createOrder.one_health_msg);
        }catch(ex){
            LogDebug.error(ex);
            Helper.exceptionHandler(res, ex);
            //Helper.successHandler(res, false, 500, {}, { name: "ProblemData", status: 200, message: "Problem with data" });
            //Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData','vi','Filter dữ liệu import bị lỗi.'))
        }
    }

    /** 
      * Tmp Delete Order
      *@Delete User
      *@Delete Order
      *@Delete Invoice
      **/

    this.TmpDeleteOrder = async (req, res) => {
        try{
            if(!Config.env || Config.env != "dev"){
                return Helper.successHandler(
                    res, false, 500, {}, 
                    { name: "ProblemData", status: 200, message: 'Problem with data'}
                );
            }
            let order_id = req.params.id;
            if(!order_id){
                Helper.successHandler(
                    res, 
                    false, 
                    500, 
                    {}, 
                    ErrUtil.GetERR('ProblemData','vi','Tính năng chỉ hỗ trợ cho môi trường DEV.')
                )
            }

            //Find order
            OrderModel.Model.findById(order_id, (err, order) => {
                if(err || !order){
                    return Helper.successHandler(
                        res, false, 500, {}, 
                        { name: "ProblemData", status: 200, message: 'Problem with data'}
                    );
                }

                if(order.invoice){
                    //Find and Remove invoice
                     InvoiceModel.Model.remove({_id: order.invoice}).then(() => {});
                    
                    
                    //Find and invoice item
                    InvoiceItemModel.Model.remove({invoice:order.invoice}).then(() => {});
                }
                
                /* if(order.user){
                    //Remove user
                    UserModel.Model.remove({_id:order.user}).then(() => {});
                    
                    //Remove profile
                    profileModel.Model.remove({user:order.user}).then(() => {});
                }*/

                //Remove order
                OrderModel.Model.remove({_id: order_id}, {justOne: true}).then(() => {});

                return Helper.responseJson(res, true, order, 200);
            });
            
        }catch(ex){
            console.error(ex);
            Helper.successHandler(
                res, false, 500, {}, 
                { name: "ProblemData", status: 200, message: ex.message  }
            );
            //Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData','vi','Filter dữ liệu import bị lỗi.'))
        }
    }    

    this.TmpDeleteUserByPhone = async (req, res) => {
        if(!Config.env || Config.env != "dev"){
            return Helper.successHandler(
                res, false, 500, {}, 
                { name: "ProblemData", status: 200, message: 'Tính năng chỉ hỗ trợ cho môi trường DEV'}
            );
        }
        try{
            let phone = req.params.phone;
            if(!phone){
                Helper.successHandler(
                    res, 
                    false, 
                    500, 
                    {}, 
                    ErrUtil.GetERR('ProblemData','vi','Dữ liệu gửi lên không hợp lệ.')
                )
            }

            let user = await UserModel.Model.findOne({username: phone});
            if(!user){
                Helper.successHandler(
                    res, 
                    false, 
                    500, 
                    {}, 
                    ErrUtil.GetERR('ProblemData','vi','Tài khoản không tồn tại trong hệ thống.')
                )
            }


            //Find order
            OrderModel.Model.find({user: user._id}, (err, orders) => {
                if(err || orders.length == 0) return false;

                orders.forEach((order) => {
                    if(order.invoice){
                        //Find and Remove invoice
                        InvoiceModel.Model.remove({_id: order.invoice}).then(() => {});
                        
                        console.log("order ========",order._id);
                        //Find and invoice item
                        InvoiceItemModel.Model.remove({invoice:order.invoice}).then(() => {});
                    }

                    //Remove order
                    OrderModel.Model.remove({_id: order._id}, {justOne: true}).then(() => {});

                });

            });

            //Remove user
            UserModel.Model.remove({_id:user._id}).then(() => {});
            
            //Remove profile
            profileModel.Model.remove({user:user._id}).then(() => {});
            return Helper.responseJson(res, true, user, 200);
            
        }catch(ex){
            console.error(ex);
            Helper.successHandler(
                res, false, 500, {}, 
                { name: "ProblemData", status: 200, message: ex.message  }
            );
            //Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData','vi','Filter dữ liệu import bị lỗi.'))
        }
    }    

    this.CreateUserNoPassword = async function (req, res, next) {
        try {
            var data  = req.body.one_health_msg;
            var user  = req.user;
            var query = req.query;
            if (!data || !data.username)
                return Helper.successHandler(res, false, 403, {})

            data.type = 3 // Patient
            data.wait_regis = true;

            var newphone = ConvertPhone.ChangeNewNumber(data.username);
            var cond = {
                username: data.username
            }

            if (newphone != data.username)
                cond = {
                    $or : [
                        { username : data.username },
                        { username : newphone }
                    ]
                }

            var existed = await UserModel.Model.findOne(cond);

            if (existed)
                return Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ExistUser', 'en'));

            if (data.name) {
                var info        = ProfileController.ConvertNameToLastFrist(data.name);
                data.last_name  = info.last_name.trim();
                data.first_name = info.first_name.trim();
            }

            data.username2 = newphone;
            var createUser = await UserModel.Model.create(data)
            if (!createUser)
                Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProblemData', 'en'));

            //Generatoken
            var secret = createUser._id + (new Date).getTime() + createUser.password;
            var token = TokenSecurity.GeneraToken(secret, createUser._id);
            var updated = await UserModel.Model.update({ _id: createUser._id }, {
                secret: secret,
                token: token
            });

            //Create Account
            var account = await AccountModel.Model.create({
                user: createUser._id,
                balance: 0,
                pendingPayments: []
            })

            //Create Profile
            let newProfile = {};
                newProfile['user']                 = createUser._id;
                newProfile['first_name']           = data.first_name;
                newProfile['last_name']            = data.last_name;
                newProfile['birthday']             = createUser.birthday;
                newProfile['phone']                = createUser.username;
                newProfile['phones']               = [createUser.username];
                newProfile['sex']                  = data.sex == 1 ? 'male' : 'female';
                newProfile['relationship']         = 'owner';
                newProfile['location']             = {};
                newProfile['location']['province'] = data.province;
                newProfile['location']['district'] = data.district;
                newProfile['location']['ward']     = data.ward;
                newProfile['location']['address']  = data.address;


            var created = await ProfileModel.Model.create(newProfile);
            console.log('create profile == ', created);

            //Create Owner
            if (!query.no_profile) {
                var url = '/users/:id'
                var server = Config.droh_api;
                var user = {
                    first_name: createUser.first_name,
                    last_name: createUser.last_name,
                    birthday: createUser.birthday,
                    province: createUser.province.province_id,
                    district: createUser.district.district_id,
                    ward: createUser.ward.ward_id,
                    address: createUser.address,
                    sex: createUser.sex
                }


                var createOwner =  Helper.RequestPromise({
                    url: server + url.replace(':id', createUser._id),
                    method: 'PUT',
                    headers: {
                        oh_token: token
                    },
                    body: {
                        one_health_msg: {
                            user: user
                        }
                    },
                    json: true
                })
            }


            Helper.successHandler(res, true, 200, createUser);
        } catch (ex) {
            console.error(ex);
            Helper.successHandler(res, false, 500, {}, ErrUtil.GetERR('ProfileData', 'en'))
        }
    }
            
    return this;
}

// Exports
module.exports = new Excel();



//====================================================//
/** Service function help
  *@check phone
  *@check sex
  *@check province
  **/
//====================================================//

//Check Phone && get User ID
let getUserId = async (phone) => {

    if(phone =='' || !phone) return false;
    phone = phone.toString();

    phone = phone.replace('(+84)', '0');
    phone = phone.replace('+84', '0');
    if(phone.match(/^\d{9}/) && phone[0] != 0){
        phone = '0' + phone;
    }

    if(phone.match(/^\d{11}/) && phone[0] == 8 && phone[1] == 4){
        phone = phone.splice(2);
    }


    if(!phone.match(/^\d{10}/)) return false;

    try{
        let newphone = ConvertPhone.ChangeNewNumber(phone);
        console.log("======== New phone", newphone);
        let cond = {
            username: phone
        }
        let feilds = {  _id: 1, username: 1 }

        if (newphone != phone)
            cond = {
                $or : [
                    { username : phone },
                    { username : newphone }
                ]
            }

        var user = await UserModel.Model.findOne(cond, feilds );
        console.log("====== USER ======", user);
        if (!user) return false;
        return JSON.parse(JSON.stringify(user._id));

    }catch(ex){
        LogDebug.error(ex)
        return false;
    }
}

//check Province && get correct Province
let getProvince = async (province) => {
    try{
        let provinces =  await provinceModel.SearchByPromise(province);
        console.log('======= Provinces ========', provinces);
        return provinces.length > 0 ? provinces[0] : false;
    }catch (ex){
        LogDebug.error(ex)
        return false;
    }
}

//check District && get correct District
let getDistrict = async (search, province) => {
    let province_id = province ? province.province_id : false;
    let options = {'province_id': province_id, 'search':search};
    try{
        let districts =  await districtModel.SearchByPromise(options);
        console.log('======= Districts ========', districts);
        return districts.length > 0 ? districts[0] : false;
    }catch (ex){
        LogDebug.error(ex)
        return false;
    }
}

//check Ward && get correct Ward
let getWard = async (search, district) => {
    let district_id = district ? district.district_id : false;
    let options = {'district_id': district_id, 'search':search};
    try{
        let wards =  await wardModel.SearchByPromise(options);
        console.log('======= Wards ========', wards);
        return wards.length > 0 ? wards[0] : false;
    }catch (ex){
        LogDebug.error(ex)
        return false;
    }
}

//get Valid Phone by origin
let getPhone  = (phone) => {
    if(phone =='' || !phone) return {data:phone, status:false};
    phone = phone.toString();
    phone = phone.replace('(+84)', '0');
    phone = phone.replace('+84', '0');
    if(phone.match(/^\d{9}/) && phone[0] != 0){
        phone = '0' + phone;
    }

    if(phone.match(/^\d{11}/) && phone[0] == 8 && phone[1] == 4){
        phone = phone.splice(2);
    }

    if(!phone.match(/^\d{10}/)) return {data:phone, status:false};

    if(phone.length < 9 || phone.length > 10) return {data:phone, status:false};
    return {data:phone, status:true};
}

//Get Valid birthday 
let getBirthday = (birthday) => {
    var year = moment(birthday, 'DD/MM/YYYY').format('YYYY');
    var currentYear=  moment().format('YYYY');
    console.log(year);

    //alert(year);
    if (!year || parseInt(year) < 1900 ||  parseInt(year) > parseInt(currentYear) || year.length != 4) {
        return {data:birthday, status:false};
    }

    let birth = moment(birthday, 'DD/MM/YYYY');
    
    if(!birth.isValid()){
        return {data:birthday, status:false};
    }

    //Check year
    let split = birthday.split('/');
    
    if(split && split[2].length !=4){
        return {data:birthday, status:false};
    }

    return {data:birthday, status:true};
}

//Get Valid Sex
let getSex = (sex) => {
    if(!sex || sex == ""){
        return {data:'NA', status:false};
    }

    sex = sex.toLowerCase();
    if(sex == "male" || sex == "nam"){
        return {data:'Nam', status:true};
    }

    if(sex == "female" || sex == "nu" || sex == "nữ" || sex == ""){
        return {data:'Nữ', status:true};
    }

    return {data:sex, status:false};
}

//Get Relation
let getRelation = (relation) => {
    let relationModel =[
            {
                key: 'Chọn mối quan hệ',
                value: ''
            },
            {
                key: "Chủ tài khoản",
                value: 'owner'
            },
            {
                key: "Chồng",
                value: 'husband'
            },
            {
                key: "Vợ",
                value: 'wife',
            },
            {
                key: "Mẹ",
                value: "mother"
            },
            {
                key: "Ba",
                value: "father"
            },
            {
                key: "Con trai",
                value: "son"
            },
            {
                key: "Con gái",
                value: "daughter"
            },
            {
                key: "Chị gái",
                value: "sister"
            },
            {
                key: "Em gái",
                value: "younger_sister"
            },
            {
                key: "Anh trai",
                value: "brother"
            },
            {
                key: "Em trai",
                value: "younger_brother"
            },
            {
                key: "Ông bà ngoại",
                value: 'grandmother'
            },
            {
                key: "Ông bà nội",
                value: "grandfather"
            },
            {
                key: "Chú",
                value: "uncle"
            },
            {
                key: "Cô",
                value: "aunt"
            }
        ];

    var item = relationModel.find(item => item.key === relation);
    return item ? item.value: false;
}













