'use strict'
const Helper         = require('../../helper/helper');
const Config         = require('../../config/config.json')
const moment         = require('moment');
const formatCurrency = require("format-currency");
const Constant       = require('../../constant');
const ErrUtil        = require('../../error_code');
const limit          = Config.paging_option.limit || 25;
const LogDebug       = require('../../helper/log_debug');
const CustomError  = require('../../helper/custom_error');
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
const VehicleModel   = require("../../models/locus_vehicle");
//Service
const LocusService   = require("../../service/locus");

module.exports = {
   GetListAvailable: async (req, res) => {
      try{
        let params = req.params;
        let query = req.query;
        if(!query.batch_date){
          throw new CustomError('ProblemData', 'vi', 'Thiếu thông tin ngày lấy máu');
        }

        let day_of_week_text = Helper.GetDateOfWeekText(query.batch_date);
        console.log("DATE_OF_WEEK ===", day_of_week_text);
        let team = await TeamModel.GetCurrent();
        let list = await UserModel.Model
                         .find({
                            staff_type: "SHIPPER", 
                            status: 2, 
                            'shipper_info.locus_status':'AVAILABLE', 
                            'shipper_info.locus_user_id': {$ne: null},
                            //'shipper_info.date_of_week': day_of_week_text
                          })
                         .select({
                            'username': 1,
                            'first_name': 1,
                            'last_name': 1,
                            'status':1,
                            'shipper_info':1
                         });
        return Helper.successHandler(res, true, 200, list);
      }catch(ex){
         LogDebug.error(ex);
         Helper.exceptionHandler(res, ex);
      }
   }
}











