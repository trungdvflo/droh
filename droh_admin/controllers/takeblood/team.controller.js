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
        if(!data.name || !data.status){
            throw new CustomError('InvalidFormat', 'vi');
        }

        let create = {
            name: data.name,
            status:data.status
        }
        let team = await TeamModel.Model.create(create);
        let locus_result = await LocusService.Team.Create(team);

        await TeamModel.Model.updateOne({_id: team._id}, {locus_meta: locus_result});
        return Helper.successHandler(res, true, 200, team);
      }catch(ex){
        LogDebug.error(ex);
        Helper.exceptionHandler(res, ex);
      }
   },
   Edit: async (req, res) => {
      try{
        let id = req.params.id;
        let data = req.body.one_health_msg;
        if(!data.name || !data.status){
            throw new CustomError('InvalidFormat', 'vi');
        }

        let team = await TeamModel.Model.findById(id);
        if(!team){
          throw new CustomError('ProblemData', 'vi', 'Team không tồn tại');
        }

        team.name    = data.name;
        team.status  = data.status;

        let locus_result = await LocusService.Team.Create(team);
        team.locus_meta = locus_result;

        await TeamModel.Model.updateOne({_id: team._id}, team);
        return Helper.successHandler(res, true, 200, team);
      }catch(ex){
        LogDebug.error(ex);
        Helper.exceptionHandler(res, ex);
      }
   },
   GetList: async (req, res) => {
      try{
        let {status} = req.params;
        let conditions = {'locus_meta.teamId':{$ne: null}};
        if(status){
            conditions.status = status;
        }
        let list = await TeamModel.Model.find(conditions)
        return Helper.successHandler(res, true, 200, list);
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
         let team = await TeamModel.Model.findById(params.id);
         if(!team){
            throw new CustomError("ProblemData", "vi", "Không tìm thấy team");
         }


        return Helper.successHandler(res, true, 200, team);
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




