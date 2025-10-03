const { successHandler, exceptionHandler } = require('../../helper/helper');
const ConfigModel = require('../../models/config').Model;

const _getConfig = async () => {
  const configs = await ConfigModel.find();
    if (!configs || configs.length > 1) {
      throw new Error('Không tìm thấy config !');
    }
    return configs;
}

const getConfig = async (req, res, next) => {
  try {
    const configs = await _getConfig();
    const configInfo = configs[0];
    let result = {}
    if(configInfo['_doc']['video_call_schedule']){
      result = configInfo['_doc']['video_call_schedule']
    }
    return successHandler(res, true, 200, result)
  } catch (error) {
    return exceptionHandler(res, error)
  }
}

const setupConfig = async (req, res, next) => {
  try {
    const clientData = req.body.one_health_msg;
    const configs = await _getConfig();
    const configInfo = configs[0];
    configInfo['video_call_schedule'] = clientData;
    await configInfo.save();
    return successHandler(res, true, 200, configInfo['video_call_schedule']);
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

module.exports = {
  getConfig,
  setupConfig
}