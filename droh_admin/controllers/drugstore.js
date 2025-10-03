/*
 * controllers/DrugStoreController
 */

var Helper = require("../helper/helper");
var GoogleMap = require("../helper/google-map");
var Error = require("../helper/error");
var DrugstoreModel = require("../models/drug_stores");
var ProvinceModel = require("../models/province");
var DistrictModel = require("../models/district");
var nconf = require("nconf");

nconf.argv().env().file({ file: appRoot + "/config/config.json" });

var logger = require("../helper/logger");
var logController = { funcName: "", fileName: "drugstore", type: "Controller" };
var Validator = require("../helper/validator");
var logObj = "";
var DrugstoreController = {
  GetList : async (req, res) => {
    logController.funcName = "GetAll";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call GetAll!!!", logObj);
    Helper.ConsoleLog("GetAll - DrugStore Controller", req.headers, req.body);
    try {
      let options = DrugstoreController.getOptions(req);
      let result = await DrugstoreModel.GetList(options);
      
      Helper.ResponseFormat(res, true, result);
    } catch (ex) {
      Helper.ResponseFormat(res, false, {}, Error.GetError("003"));
      logger.error(ex, logObj);
      Helper.ConsoleLog(ex);
    }
  },
  GetPageCount : async (req, res) => {
    logController.funcName = "GetPageCount";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call GetPageCount!!!", logObj);
    Helper.ConsoleLog("GetPageCount - DrugStore Controller", req.headers, req.body);
    try {
      let options = DrugstoreController.getOptions(req);
      let result = await DrugstoreModel.GetPageCount(options);
      
      Helper.ResponseFormat(res, true, result);
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError("003"));
    }
  },
  FindOneByID: async (req, res) => {
    logController.funcName = "FindOneByID";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call FindOneByID!!!", logObj);
    Helper.ConsoleLog("FindOneByID - DrugStore Controller", req.headers, req.body);
    try {
      var id = req.param("id");
      if (!Validator.isMongoID(id)) { return Helper.ResponseFormat(res, false, {}, Error.GetError("004")); }

      let result = await DrugstoreModel.FindOneByID(id);

      if (result) { return Helper.ResponseFormat(res, true, result); }

      Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
    } catch (ex) {
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError("003"));
    }
  },
  Create: async (req, res) => {
    logController.funcName = "Create";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call Create!!!", logObj);
    Helper.ConsoleLog("Create - Drugstore Controller", req.headers, req.body);
    try {
      let body = Helper.RequestFormatBody(req);
      let drugstoreData = body.one_health_msg.drugstore;
      let username = req.user.username || "";
      //Valid data
      let valid = Validator.ValidDrugStoreCreate(drugstoreData);
      if (!valid.status) { return Helper.ResponseFormat(res, false, {}, valid.error); }

      let checkProvince = await ProvinceModel.FindOneByIdWithPromise(drugstoreData.province.province_id);
      let checkDistrict = await DistrictModel.FindOneByIdWithPromise(drugstoreData.district.district_id);
      if (!checkProvince || checkProvince.length === 0) { return Helper.ResponseFormat(res, false, {}, Error.GetError("002", "Province not found")); }
      if (!checkDistrict || checkDistrict.length === 0) { return Helper.ResponseFormat(res, false, {}, Error.GetError("002", "District not found")); }

      let address_full = drugstoreData.address;
      if (drugstoreData.ward.vi_name) {
        address_full += ", " + drugstoreData.ward.vi_name;
      }
      if (drugstoreData.district.vi_name) {
        address_full += ", " + drugstoreData.district.vi_name;
      }
      if (drugstoreData.province.vi_name) {
        address_full += ", " + drugstoreData.province.vi_name;
      }
      
      let geoPosition = await GoogleMap.ConvertAdressToLongAndLat(address_full);
      let coordinates = [];

      if (geoPosition && geoPosition.lat && geoPosition.long) { coordinates.push(geoPosition.long, geoPosition.lat); }

      let drugstore = {
        name: drugstoreData.name,
        active: drugstoreData.active.value,
        code_pha: drugstoreData.code_pha,
        modified_user: username,
        location: {
          lat: geoPosition && geoPosition.lat ? geoPosition.lat : 0,
          long: geoPosition && geoPosition.long ? geoPosition.long : 0,
          province: drugstoreData.province,
          district: drugstoreData.district,
          ward: drugstoreData.ward,
          address: drugstoreData.address,
          address_full: address_full
        },
        loc: { type: 'Point', coordinates: coordinates }
      }

      let result = await DrugstoreModel.Create(drugstore);

      if (result) { return Helper.ResponseFormat(res, true, result); }

      Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError("003"));
    }
  },
  UpdateByID: async (req, res) => {
    logController.funcName = "UpdateByID";
    logObj = Helper.NewObjLogType(logController);
    logger.info("call UpdateByID!!!", logObj);
    Helper.ConsoleLog("UpdateByID - Drugstore Controller", req.headers, req.body);
    try {
      let body = Helper.RequestFormatBody(req);
      let drugstoreId = req.param("id");
      let drugstoreData = body.one_health_msg.drugstore;
      let username = req.user.username || "";
      //Valid data
      let valid = Validator.ValidDrugStoreCreate(drugstoreData);
      if (!valid.status) { return Helper.ResponseFormat(res, false, {}, valid.error); }

      let checkProvince = await ProvinceModel.FindOneByIdWithPromise(drugstoreData.province.province_id);
      let checkDistrict = await DistrictModel.FindOneByIdWithPromise(drugstoreData.district.district_id);
      if (!checkProvince || checkProvince.length === 0) { return Helper.ResponseFormat(res, false, {}, Error.GetError("002", "Province not found")); }
      if (!checkDistrict || checkDistrict.length === 0) { return Helper.ResponseFormat(res, false, {}, Error.GetError("002", "District not found")); }

      let address_full = drugstoreData.district.vi_name + ", " + drugstoreData.province.vi_name + ", " + drugstoreData.address;
      let geoPosition = await GoogleMap.ConvertAdressToLongAndLat(address_full);
      let coordinates = [];

      if (geoPosition && geoPosition.lat && geoPosition.long) { coordinates.push(geoPosition.long, geoPosition.lat); }

      let drugstore = {
        $set: {
          name: drugstoreData.name,
          active: drugstoreData.active.value,
          code_pha: drugstoreData.code_pha,
          modified_user: username,
          location: {
            lat: geoPosition && geoPosition.lat ? geoPosition.lat : 0,
            long: geoPosition && geoPosition.long ? geoPosition.long : 0,
            province: drugstoreData.province,
            district: drugstoreData.district,
            ward: drugstoreData.ward,
            address: drugstoreData.address,
            address_full: address_full
          },
          loc: { type: 'Point', coordinates: coordinates }
        }
      }

      let result = await DrugstoreModel.UpdateByID(drugstoreId, drugstore);

      if (result) { return Helper.ResponseFormat(res, true, result); }

      Helper.ResponseFormat(res, false, {}, Error.GetError("002", "problem with data"));
    } catch (ex) {
      Helper.ConsoleLog(ex);
      logger.error(ex, logObj);
      Helper.ResponseFormat(res, false, {}, Error.GetError("003"));
    }
  },
  getOptions(request) {
    var queryInfo = request.query;
    var options = {};
    if (queryInfo.page) options.page = queryInfo.page;
    if (queryInfo.from) options.from = new Date(queryInfo.from);
    if (queryInfo.to) options.to = new Date(queryInfo.to);
    if (queryInfo.sortFeild) options.sortFeild = queryInfo.sortFeild;
    if (queryInfo.sortType) options.sortType = queryInfo.sortType;
    if (queryInfo.search) options.search = queryInfo.search;
    return options;
  },
};

module.exports = DrugstoreController;
