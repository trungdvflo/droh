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
        if(!data.vehicle_name || !data.vehicle_type || !data.high_thresh){
            throw new CustomError('InvalidFormat', 'vi');
        }

        let create = {
            vehicle_name: data.vehicle_name,
            vehicle_type: data.vehicle_type,
            high_thresh: data.high_thresh
        }
        let vehicle = await VehicleModel.Model.create(create);
        let locus_result = await LocusService.Vehicle.Create(vehicle);

        await VehicleModel.Model.updateOne({_id: vehicle._id}, {locus_meta: locus_result});
        return Helper.successHandler(res, true, 200, vehicle);
      }catch(ex){
        LogDebug.error(ex);
        Helper.exceptionHandler(res, ex);
      }
   },
   Edit: async (req, res) => {
      try{
        let id = req.params.id;
        let data = req.body.one_health_msg;
        if(!data.vehicle_name || !data.vehicle_type || !data.high_thresh){
            throw new CustomError('InvalidFormat', 'vi');
        }

        let vehicle = await VehicleModel.Model.findById(id);
        if(!vehicle){
          throw new CustomError('ProblemData', 'vi', 'vehicle không tồn tại');
        }
        
        vehicle.vehicle_name  = data.vehicle_name;
        vehicle.vehicle_type  = data.vehicle_type;
        vehicle.high_thresh  = data.high_thresh;

        let locus_result = await LocusService.Vehicle.Create(vehicle);
        vehicle.locus_meta = locus_result;

        await VehicleModel.Model.updateOne({_id: vehicle._id}, vehicle);
        return Helper.successHandler(res, true, 200, vehicle);
      }catch(ex){
        LogDebug.error(ex);
        Helper.exceptionHandler(res, ex);
      }
   },
   GetList: async (req, res) => {
      try{
        let list = await VehicleModel.Model.find();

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
         let vehicle = await VehicleModel.Model.findById(params.id);
         if(!vehicle){
            throw new CustomError("ProblemData", "vi", "Không tìm thấy phương tiện");
         }


        return Helper.successHandler(res, true, 200, vehicle);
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




