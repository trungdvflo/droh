'use strict'
const Helper             = require('../../helper/helper');
const Error = require('../../helper/error');
const Config             = require('../../config/config.json')
const moment             = require('moment');
const formatCurrency     = require("format-currency");
const Constant           = require('../../constant');
const ErrUtil            = require('../../error_code');
const limit              = Config.paging_option.limit || 25;
const LogDebug           = require('../../helper/log_debug');
const CustomError        = require('../../helper/custom_error');
const request            = require("request");
const cosntApp           = require("../../constant");

//Model
const OrderModel         = require("../../models/order");
const UserModel          = require("../../models/user");
const profileModel       = require("../../models/profile");
const InvoiceModel       = require("../../models/invoice");
const BatchModel         = require("../../models/locus_batch");
const PlanModel          = require("../../models/locus_plan");
const TourModel          = require("../../models/locus_tour");
const TeamModel          = require("../../models/locus_team");
const HomebaseModel      = require("../../models/locus_homebase");
const VehicleModel       = require("../../models/locus_vehicle");
const HealthServiceModel = require("../../models/health_service");
const HealthService = require("../../service/healthService");
const GroupHealthServiceModel = require("../../models/group_health_service");
const ImageModel         = require("../../models/image");
//Service
const LocusService   = require("../../service/locus");

module.exports = {
    GetTakebloodServiceById: async (req, res) => {
      try{
        let {id} = req.params;
        if(!id){
          throw new CustomError('ProblemData', 'vi', 'Invalid Format');
        }
        let url_server = Config.image.url ? Config.image.url : 'http://localhost';
        let service = await HealthServiceModel.Model.findById(id);
        if(!service){
          return Helper.successHandler(res, true, 200, {
            service: {}, 
            banner: {}, 
            image: {}, 
            url_server:''
          });
        }
        let banner  = await ImageModel.Model.findById(service.banner);
        let image   = await ImageModel.Model.findById(service.service_img);

        return Helper.successHandler(res, true, 200, {service, banner, image, url_server});
      }catch(ex){
        LogDebug.error(ex);
        Helper.exceptionHandler(res, ex);
      }
    },

    GetListSkill: async (req, res) => {
      try{
        var user = req.user;
        if(!user){
          throw new CustomError('ProblemData', 'vi', 'Invalid Format');
        }
        var result = await Helper.RequestPromise({
            url: Config.droh_api + '/take_blood/locus/shipper/list-skill',
            method: "GET",
            body: {},
            json: true,
            headers: {
                oh_token: user.token
            }
        });

        if(!result.result || result.result == "false"){
            throw new CustomError("ProblemData", "vi", result.error.message);
        }

        return Helper.successHandler(res, true, 200, result.one_health_msg);
      }catch(ex){
          LogDebug.error(ex);
          Helper.exceptionHandler(res, ex);
      }
    },

    EditTakebloodService: async (req, res) => {
      try{
        let data = req.body.one_health_msg;
        if(!data._id){
          return CreateTakebloodService(req, res);
        }

        let service = await HealthServiceModel.Model.findById(data._id);
        if(!service){
          throw new CustomError('ProblemData', 'vi', 'Dịch vụ không tồn tại');
        }

        let group = await GroupHealthServiceModel.Model.findById(data.group);

        if(!group){
          throw new CustomError('ProblemData', 'vi', 'Nhóm dịch vụ không tồn tại');
        }

        let update = {
          title : data.title ? data.title : service.title,
          group : group._id,
          price : data.price ? data.price : service.price,
          provider : data.provider ? data.provider : service.provider,
          categoryType : data.categoryType ? data.categoryType : service.categoryType,
          status : data.status ? data.status : service.status,
          type : data.type ? data.type : service.type,
          area: data.area ? data.area : service.area,
          originPrice : data.originPrice ? data.originPrice : service.originPrice,
          services: [],
          only:data.only ? data.only : service.only,
          payment_only: data.payment_only ? data.payment_only : service.payment_only,
          show_type: data.show_type ? data.show_type : service.show_type,
          description: data.description ? data.description: ''
        }

        if(data.html){
            update.html = data.html;
            update.content = '<html><head>'
                +'<meta name="viewport" content="width=device-width, initial-scale=1">'
                +'<meta charset="UTF-8" />'
                +'<link rel="stylesheet" href="https://mobile.onehealth.vn/bower_components/bootstrap/dist/css/bootstrap.css" type="text/css" />'
                +'<script src="https://mobile.onehealth.vn/bower_components/jquery/dist/jquery.js"></script>'
                +'<script src="https://mobile.onehealth.vn/bower_components/bootstrap/dist/js/bootstrap.js"></script>'
                +'<script src="https://mobile.onehealth.vn/bower_components/angular/angular.js"></script>'
                +'</head><body class="container">'+data.html+'</body>'
                +'<script> window.onload = onLoadPage();function onLoadPage(){var list = document.getElementsByTagName("img");if( list && list.length > 0){for(var i =0; i < list.length;i++){list[i].className  = "img-responsive";}}}</script> </html>'
        }

        await HealthServiceModel.Model.updateOne({_id : service._id}, update);

        return Helper.successHandler(res, true, 200, data);

      }catch(ex){
        LogDebug.error(ex);
        Helper.exceptionHandler(res, ex);
      }
    },

    GetDetail: async (req, res) => {
      try{
        let list_homebase = await HomebaseModel
                                .Model
                                .find({status:"ENABLE", "locus_meta.id": {$ne: false}})
                                .select({_id:1, name:1, address:1, default: 1});

        let list_team     = await TeamModel
                                .Model
                                .find({status:"ACTIVE", "locus_meta.teamId": {$ne: false}})
                                .select({_id:1, name: 1, default:1});

        let list_vehicle  = await VehicleModel
                                .Model
                                .find({"locus_meta.id": {$ne: false}})
                                .select({_id: 1, vehicle_name:1, high_thresh:1, vehicle_type: 1, default: 1});

        let default_homebase = await HomebaseModel.Model.findOne({default: true, status:"ENABLE"});
        let default_team     = await TeamModel.Model.findOne({default: true, status:"ACTIVE"});
        let default_vehicle  = await VehicleModel.Model.findOne({default: true});

        let client_id     = Constant.LOCUS_CONSTANT.clientId;
        let setting = {
            list_homebase,
            list_team,
            list_vehicle,
            client_id,
            default_homebase,
            default_team,
            default_vehicle
        }
        return Helper.successHandler(res, true, 200, setting);
      }catch(ex){
        LogDebug.error(ex);
        Helper.exceptionHandler(res, ex);
      }
    },
    Update: async (req, res) => {
      try{

      }catch(ex){
        LogDebug.error(ex);
        Helper.exceptionHandler(res, ex);
      }
    }
}

async function CreateTakebloodService(req, res){
  let data = req.body.one_health_msg;
  try{
    if(!data || !data.group ){
      throw new CustomError('ProblemData', 'vi', 'Nhóm dịch vụ không hợp lệ');
    }

    if(!data.title){
      throw new CustomError('ProblemData', 'vi', 'Tiêu đề không được bỏ trống');
    }

    if(!data.price){
      throw new CustomError('ProblemData', 'vi', 'Gía dịch vụ không đúng');
    }

    if(!data.type || !data.provider || !data.area){
      throw new CustomError('ProblemData', 'vi', 'Dữ liệu gửi lên không hợp lệ');
    }

    let exists = await HealthServiceModel.Model.findOne({categoryType: 'take_blood'});
    if(exists){
       //throw new CustomError('ProblemData', 'vi', 'Dịch vụ lấy máu đã tồn tại');
    }

    let group = await GroupHealthServiceModel.Model.findById(data.group);

    if(!group){
      throw new CustomError('ProblemData', 'vi', 'Nhóm dịch vụ không tồn tại');
    }

    var currentDate = Helper.GetCurrentDate();

    let create = {
      title : data.title,
      group : group._id,
      price : data.price,
      provider : data.provider,
      created_time : currentDate,
      modified_time : currentDate,
      categoryType : data.categoryType,
      status : data.status,
      type : data.type,
      area: data.area,
      originPrice : data.originPrice || 0,
      services: [],
      only:data.only,
      payment_only: data.payment_only,
      show_type: data.show_type,
      status: data.status
    }

    if(data.html){
        create.html = data.html;
    }

    if (data.content){
        create.content = '<html><head>'
            +'<meta name="viewport" content="width=device-width, initial-scale=1">'
            +'<meta charset="UTF-8" />'
            +'<link rel="stylesheet" href="https://mobile.onehealth.vn/bower_components/bootstrap/dist/css/bootstrap.css" type="text/css" />'
            +'<script src="https://mobile.onehealth.vn/bower_components/jquery/dist/jquery.js"></script>'
            +'<script src="https://mobile.onehealth.vn/bower_components/bootstrap/dist/js/bootstrap.js"></script>'
            +'<script src="https://mobile.onehealth.vn/bower_components/angular/angular.js"></script>'
            +'</head><body class="container">'+data.html+'</body>'
            +'<script> window.onload = onLoadPage();function onLoadPage(){var list = document.getElementsByTagName("img");if( list && list.length > 0){for(var i =0; i < list.length;i++){list[i].className  = "img-responsive";}}}</script> </html>'
    }


    HealthService.Create("health_service","DV",create,function (err,result) {
        if(err){
          LogDebug.error(err);
            Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
            return;
        }

        Helper.ResponseFormat(res,true, result)
    })

  }catch(ex){
    LogDebug.error(ex);
    Helper.exceptionHandler(res, ex);
  }
}

// collection: health_service
// {
//   "_id" : ObjectId("5d2556ffc3668d55fbc5a4d5"),
//   "title" : "Lấy máu tại nhà",
//   "group" : ObjectId("59c7618785e41690d99d9ef3"),
//   "price" : 500000,
//   "created_time" : ISODate("2019-07-10T10:09:51.059+07:00"),
//   "modified_time" : ISODate("2019-07-10T10:09:54.165+07:00"),
//   "status" : 1,
//   "type" : 1,
//   "originPrice" : 0,
//   "html" : "Dịch vụ đi lấy máu tại nhà.&nbsp;",
//   "content" : "<html><head><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><meta charset=\"UTF-8\" /><link rel=\"stylesheet\" href=\"https://mobile.onehealth.vn/bower_components/bootstrap/dist/css/bootstrap.css\" type=\"text/css\" /><script src=\"https://mobile.onehealth.vn/bower_components/jquery/dist/jquery.js\"></script><script src=\"https://mobile.onehealth.vn/bower_components/bootstrap/dist/js/bootstrap.js\"></script><script src=\"https://mobile.onehealth.vn/bower_components/angular/angular.js\"></script></head><body class=\"container\">Dịch vụ đi lấy máu tại nhà.&nbsp;</body><script> window.onload = onLoadPage();function onLoadPage(){var list = document.getElementsByTagName(\"img\");if( list && list.length > 0){for(var i =0; i < list.length;i++){list[i].className  = \"img-responsive\";}}}</script> </html>",
//   "area" : "Hồ Chí Minh",
//   "seq" : 161,
//   "code" : "DV000161",
//   "his_service_pack" : false,
//   "diagnose" : "",
//   "phones" : [ ],
//   "show_type" : "group_user",
//   "action_req" : "none",
//   "only" : "all",
//   "payment_only" : "all",
//   "services" : [ ],
//   "categoryType" : "take_blood",
//   "provider" : {
//     "address" : "32/2 Thống Nhất, Phường 10, Gò Vấp, Tp Hồ Chí Minh",
//     "name" : "Bệnh viện hồng đức"
//   },
//   "__v" : 0,
//   "banner" : ObjectId("5d255701c3668d55fbc5a4d6"),
//   "service_img" : ObjectId("5d2557019ef6d755fa79fa25")
// }




