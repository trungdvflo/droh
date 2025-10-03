const { exceptionHandler, successHandler } = require('../../helper/helper');
const { executeSQLQuery } = require('../services/AppHelper');

const GetDrugList = async (req, res, next) => {
  try {
    const query = req.query;
    const searchDrugName = query.drug_name && query.drug_name !== '' ? query.drug_name : null;
    let queryString = '';
    if (searchDrugName) {
      queryString = `SELECT proprietary_name, ham_luong, dong_goi FROM oh_drug_materials WHERE oh_drug_materials.proprietary_name LIKE '${searchDrugName}%'`;
    }
    if (queryString === '') {
      return successHandler(res, true, 200, []);
    }
    const results = await executeSQLQuery(queryString, searchDrugName);
    return successHandler(res, true, 200, results);
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

module.exports = {
  GetDrugList
};
