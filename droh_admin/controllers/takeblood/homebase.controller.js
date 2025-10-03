'use strict'
const Helper         = require('../../helper/helper');
const Config         = require('../../config/config.json')
const moment         = require('moment');
const formatCurrency = require("format-currency");
const Constant       = require('../../constant');
const ErrUtil        = require('../../error_code');
const limit          = Config.paging_option.limit || 25;
const LogDebug       = require('../../helper/log_debug');
const CustomError    = require('../../helper/custom_error');
const request        = require("request");
const cosntApp       = require("../../constant");

//Model
const OrderModel     = require("../../models/order");
const UserModel      = require("../../models/user");
const profileModel   = require("../../models/profile");
const InvoiceModel   = require("../../models/invoice");
const BatchModel     = require("../../models/locus_batch");
const PlanModel      = require("../../models/locus_plan");
const TourModel      = require("../../models/locus_tour");
const TeamModel      = require("../../models/locus_team");
const HomebaseModel  = require("../../models/locus_homebase");
const VehicleModel   = require("../../models/locus_vehicle");
//Service
const LocusService   = require("../../service/locus");

module.exports = {
   Create: async (req, res) => {
      try{
        let data = req.body.one_health_msg;
        if(!data.name || !data.address || !data.lat || !data.lng){
            throw new CustomError('InvalidFormat', 'vi');
        }

        let team = await TeamModel.Model.findById(data.team);
        if(!team){
          throw new CustomError('ProblemData', 'vi', 'Team không tồn tại');
        }

        let create = {
            name: data.name,
            address: data.address,
            lat: data.lat,
            lng: data.lng,
            status: data.status,
            team: team._id
        }
        let homebase = await HomebaseModel.Model.create(create);
        let locus_result = await LocusService.Homebase.Create(homebase);

        await HomebaseModel.Model.updateOne({_id: homebase._id}, {locus_meta: locus_result});
        return Helper.successHandler(res, true, 200, homebase);
      }catch(ex){
        LogDebug.error(ex);
        Helper.exceptionHandler(res, ex);
      }
   },
   Edit: async (req, res) => {
      try{
        let id = req.params.id;
        let data = req.body.one_health_msg;
        if(!data.name || !data.address || !data.lat || !data.lng){
            throw new CustomError('InvalidFormat', 'vi');
        }

        let homebase = await HomebaseModel.Model.findById(id);
        if(!homebase){
          throw new CustomError('ProblemData', 'vi', 'Homebase không tồn tại');
        }

        homebase.name    = data.name;
        homebase.address = data.address;
        homebase.lat     = data.lat;
        homebase.lng     = data.lng;
        homebase.status  = data.status;

        let locus_result = await LocusService.Homebase.Create(homebase);
        homebase.locus_meta = locus_result;

        await HomebaseModel.Model.updateOne({_id: homebase._id}, homebase);
        return Helper.successHandler(res, true, 200, homebase);
      }catch(ex){
        LogDebug.error(ex);
        Helper.exceptionHandler(res, ex);
      }
   },
   GetList: async (req, res) => {
      try{
        let fields = {
            _id:1,
            name:1,
            address:1,
            status:1,
            'team.name':1,
            'team._id':1
          };

        let conditions = [
          {$match: {"locus_meta.id": {$ne: null}}},
          { $lookup: {from: "locus_team", localField: "team", foreignField: "_id", as: "team"}},
          { $unwind:{ path: "$team", preserveNullAndEmptyArrays: true}},
          { $project: fields}
        ];
        let list_homebase = await HomebaseModel.Model.aggregate(conditions);

        return Helper.successHandler(res, true, 200, list_homebase);
      }catch(ex){
        LogDebug.error(ex);
        Helper.exceptionHandler(res, ex);
      }
   },
   GetDetail: async (req, res) => {
      try{
        let params = req.params;
         if(!params.id){
            throw new CustomError("InvalidFormat", 'vi');
         }
         let homebase = await HomebaseModel.Model.findById(params.id);
         if(!homebase){
            throw new CustomError("ProblemData", "vi", "Không tìm thấy Homebase");
         }

         let team = await TeamModel.Model.findById(homebase.team);

        return Helper.successHandler(res, true, 200, {homebase, team});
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




