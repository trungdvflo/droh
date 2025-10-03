const Helper = require('../../helper/helper');
const Error = require('../../helper/error');
const request = require('request');
const banthuocConfig = require('../../config/ban_thuoc_qua_toa.js');
const GET_DRUG_LIST_URL = `${banthuocConfig.queryURL}/drugstores/list-products`;

const TempDrugModel = require('../../models/drug_temp');

const RequestPromise = (url, config) => {
  return new Promise((resolve, reject) => {
    return request(url, config, (err, res, body) => {
      if (err) {
        return reject(err);
      }
      // console.log("====> res", res);
      // console.log("====> body", body);
      return resolve(body);
    });
  });
};

const fetchDrugList = async (drug_store_list, searchKey, isDroh = false) => {
  let result = [];
  try {
    const requestConfig = {
      method: 'POST',
      headers: banthuocConfig.headers,
      body: {
        drug_store_list,
        product_name: searchKey
      },
      json: true
    };
    if (isDroh) {
      requestConfig['body']['drug_store_list'] = [248];
      requestConfig['body']['type'] = 1;
    }
    console.log('requestConfig', requestConfig);
    let fetchData = await RequestPromise(GET_DRUG_LIST_URL, requestConfig);
    if (typeof fetchData === 'string') {
      fetchData = JSON.parse(fetchData);
    }
    if (fetchData.success == true && fetchData['data']) {
      result = [...fetchData['data']];
    } else {
      console.log('[fetchDrugList] data', JSON.stringify(fetchData, null, 2));
    }
  } catch (error) {
    console.error('[getDrugListFromDrOH]', error);
  }
  return result;
};

const filterBySoLuongTon = list =>
  (list || []).filter(item => item && item.so_luong_ton && parseInt(item.so_luong_ton) > 0);

const filterByPrice = list => (list || []).filter(item => item && item.gia_ban && parseFloat(item.gia_ban) > 0);

module.exports = {
  GetDrugList: async function(req, res, next) {
    try {
      // const DROH_DRUG_ID = 248;
      const clientData = req.body.one_health_msg;
      // console.log('====> clientData', clientData);
      let drugStoreIDs = [...clientData.drug_store_ids] || null;
      let searchKey = clientData.search_key || null;
      searchKey = searchKey.trim();
      if (!drugStoreIDs || drugStoreIDs === '' || !searchKey || searchKey === '') {
        return Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Invalid data !'));
      }
      // if (drugStoreIDs instanceof Array && drugStoreIDs.length === 1) {
      //   let drugList;
      //   if (drugStoreIDs.includes(DROH_DRUG_ID)) {
      //     drugList = await fetchDrugList([], searchKey, true);
      //   } else {
      //     drugList = await fetchDrugList(drugStoreIDs, searchKey, false);
      //   }
      //   return Helper.ResponseFormat(res, true, { data: filterByPrice(drugList) }, null, true);
      // }
      // let indexOfDrOH = drugStoreIDs.indexOf(DROH_DRUG_ID);
      // if (indexOfDrOH >= 0) {
      //   drugStoreIDs.splice(indexOfDrOH, 1);
      // }
      // const promiseArr = [];
      // const drugFromOtherPromise = fetchDrugList(drugStoreIDs, searchKey, false);
      // const drugFromDrOHPromise = fetchDrugList([], searchKey, true);
      // promiseArr.push(drugFromOtherPromise);
      // promiseArr.push(drugFromDrOHPromise);
      // let [otherList, drohList] = await Promise.all(promiseArr);
      // otherList = filterBySoLuongTon(otherList);
      // const drugList = otherList.concat(drohList);
      // console.log("drugList", JSON.stringify(drugList, null, 2));
      // không check số lượng tồn kho nhà đối với nhà thuốc Dr.OH
      // const finalResult = {
      //   data: (drugList || []).filter(item => item && item.so_luong_ton && parseInt(item.so_luong_ton) > 0)
      // };
      // return Helper.ResponseFormat(res, true, { data: filterByPrice(drugList) }, null, true);

      // ----------------- UPDATE AT 12/12/2019 (remove type = 1 for DrOH)
      const fetchDrugs = await fetchDrugList(drugStoreIDs, searchKey, false);
      const drugList = filterBySoLuongTon(fetchDrugs);
      return Helper.ResponseFormat(res, true, { data: filterByPrice(drugList) }, null, true);
    } catch (ex) {
      console.log(ex);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  GetNearestDrugStore: async function(req, res, next) {
    try {
      const LIMIT_STORE = req.query.limit ? parseInt(req.query.limit) : null;
      const DrugStoreModel = require('../../models/drug_stores').Model;
      const query = req.query;
      if (!query || !query.long || query.long === '' || !query.lat || query.lat === '') {
        return Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Invalid data !'));
      }
      let { long, lat } = query;
      long = parseFloat(long);
      lat = parseFloat(lat);
      const queryCond = { active: true, $or: [{ delete: false }, { delete: { $exists: false } }] };
      if (typeof query.drug_store_id === 'string' && query.drug_store_id !== '') {
        queryCond['code_pha'] = query.drug_store_id;
      }
      const geoNearCond = {
        spherical: true,
        distanceMultiplier: 0.001,
        near: { type: 'Point', coordinates: [long, lat] },
        distanceField: 'loc.calculated',
        includeLocs: 'loc.coordinates',
        query: queryCond
      };
      if (LIMIT_STORE && typeof LIMIT_STORE === 'number') {
        geoNearCond['num'] = LIMIT_STORE;
      }
      const aggregateCond = [
        {
          $geoNear: geoNearCond
        }
      ];
      const drugStores = await DrugStoreModel.aggregate(aggregateCond);
      return Helper.ResponseFormat(res, true, drugStores);
    } catch (ex) {
      console.log(ex);
      return Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  SaveDrugToTemp: async function(req, res, next) {
    try {
      const clientData = req.body.one_health_msg;
      if (!clientData.presID || !clientData.rowDatas) {
        return Helper.ResponseFormat(res, false, {}, 'Invalid data !');
      }
      const saveStatus = await TempDrugModel.Model.findOneAndUpdate(
        {
          presID: clientData.presID
        },
        {
          $set: {
            ...clientData,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true
        }
      );
      // const saveStatus = await TempDrugModel.Model.create(clientData);
      Helper.ResponseFormat(res, true, saveStatus);
    } catch (error) {
      console.log(error.message);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  },
  GetTempDetail: async function(req, res, next) {
    try {
      const presID = req.params.id;
      const drugDetail = await TempDrugModel.Model.findOne({
        presID
      }).sort({
        createdAt: -1
      });
      if (!drugDetail) {
        return Helper.ResponseFormat(res, true, null);
      }
      let finalResult = {
        ...drugDetail._doc
      };
      const { drugStoreIDs } = finalResult;
      if (finalResult.rowDatas && finalResult.rowDatas.length) {
        for (let i = 0; i < finalResult.rowDatas.length; i++) {
          const item = finalResult['rowDatas'][i];
          const { searchMode, searchText } = item;
          if (searchMode === 'DrugName') {
            const promiseArr = [];
            const drugFromOtherPromise = fetchDrugList(drugStoreIDs, searchText.drugName.trim().toLowerCase(), false);
            const drugFromDrOHPromise = fetchDrugList(drugStoreIDs, searchText.drugName.trim().toLowerCase(), true);
            promiseArr.push(drugFromOtherPromise);
            promiseArr.push(drugFromDrOHPromise);
            let [otherList, drohList] = await Promise.all(promiseArr);
            otherList = (otherList || []).filter(item => item && item.so_luong_ton && parseInt(item.so_luong_ton) > 0);
            const drugList = otherList.concat(drohList);
            finalResult['rowDatas'][i]['fetchedDrugs'] = drugList;
          }
        }
      }
      Helper.ResponseFormat(res, true, finalResult);
    } catch (error) {
      console.error('[GetTempDetail]', error);
      Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
    }
  }
};
