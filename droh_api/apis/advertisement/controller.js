const Helper = require('../../helper/helper');
const AdvertiseModel = require('./model');
const Error = require('../../helper/error');
const config = require('../../config/config.json');
const editJsonFile = require('edit-json-file');
const { durationList, setValueFromKey } = require('../../helper/redis_connect');

const getHTMLContent = content => {
  return (
    '<html><head>' +
    '<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">' +
    '<meta charset="UTF-8" />' +
    '<link rel="stylesheet" href="https://mobile.onehealth.vn/bower_components/bootstrap/dist/css/bootstrap.css" type="text/css" />' +
    '<script src="https://mobile.onehealth.vn/bower_components/jquery/dist/jquery.js"></script>' +
    `<script type="text/javascript" src="//cdnjs.cloudflare.com/ajax/libs/jquery.lazy/1.7.9/jquery.lazy.min.js"></script>
    <script type="text/javascript" src="//cdnjs.cloudflare.com/ajax/libs/jquery.lazy/1.7.9/jquery.lazy.plugins.min.js"></script>` +
    '<script src="https://mobile.onehealth.vn/bower_components/bootstrap/dist/js/bootstrap.js"></script>' +
    '<script src="https://mobile.onehealth.vn/bower_components/angular/angular.js"></script>' +
    `<script type="text/javascript">
    $(document).ready(function() {
      $("*").css("width", "");
      $("*").css("max-width", "");
      $("*").css("margin", "");
      $("*").css("padding", "");
      $("body").css("padding", "15px");
      var list = document.getElementsByTagName("img");
      if (list && list.length > 0) {
        for (var i = 0; i < list.length; i++) {
          list[i].className = "img-responsive lazy";
        }
      }
      $(".lazy").removeAttr( "width" );
      $(".lazy").removeAttr( "max-width" );
    });
    $(window).on("load", function() {
      $('.lazy').Lazy();
      $(function() {
        jQuery('img').each(function() {
          if(!this.naturalWidth || this.naturalWidth === 0){
            $(this).hide();
          }
        });
      });
    });
  </script>` +
    '</head><body class="container">' +
    content +
    '</body>'
    // '<script> window.onload = onLoadPage();function onLoadPage(){  $("*").css("width","");$("*").css("max-width", "");$("*").css("margin", "");$("*").css("padding", "");$("body").css("padding", "15px"); var list = document.getElementsByTagName("img");if( list && list.length > 0){for(var i =0; i < list.length;i++){list[i].className  = "img-responsive lazy";}} $(function() {$(".lazy").lazy();}); }</script> </html>'
  );
};

const GetList = async (req, res, next) => {
  try {
    // do something
    let forMobile = req.query.for_mobile === 'true' ? true : false;

    const page = req.query.page ? parseInt(req.query.page) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit) : 20;
    const skip = (page - 1) * limit;
    let match = {};
    if (req.query.start_date) {
      let startDate = new Date(req.query.start_date);
      startDate.setHours(0, 0, 0, 1);
      match['startDate'] = { $gte: startDate };
    }

    
    if (req.query.end_date) {
      let endDate = new Date(req.query.end_date);
      endDate.setHours(23, 59, 59, 59);
      match['endDate'] = { $lte: endDate };
    }
    if (req.query.status && req.query.status !== '') {
      match['active'] = req.query.status === 'true' ? true : false;
    }

    if (req.query.type){
      if (req.query.type == 'slide'){
        match['type']  = 'slide'
      }else if (req.query.type == 'popup'){
        match['$or'] = [
          { type : 'popup'},
          { type : null }
        ]
      }
    }
    
    const total = await AdvertiseModel.count(match);
    let result = null;
    if (forMobile) {
      let file = editJsonFile(`${__dirname}/config.json`);
      let configedData = file.get();
      let mobileLimit = parseInt(configedData.showNumber);
      result = (await AdvertiseModel.find(match)
        .sort({ priority: 1, createdAt: -1 })
        .limit(mobileLimit)
        .populate('banner')
        .select({ content: 0 })).map(item => {
        let tempData = { ...item._doc };
        if (tempData.banner && Object.keys(tempData.banner)) {
          tempData.bannerUrl = `${config.image.url}${item._doc.banner.url || ''}`;
        }
        return tempData;
      });
      if (req.redisKey) {
        await setValueFromKey(req.redisKey, result, durationList.ONE_HOUR * 3);
      }
      return Helper.ResponseFormat(res, true, result);
    }
    result = (await AdvertiseModel.find(match)
      .sort({ priority: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('banner')).map(item => {
      let tempData = { ...item._doc };
      if (tempData.banner && Object.keys(tempData.banner)) {
        tempData.banner = item._doc._id;
        tempData.bannerUrl = `${config.image.url}${item._doc.banner.url || ''}`;
      }
      return tempData;
    });
    const finalResult = {
      result,
      totals: total
    };
    if (req.redisKey) {
      await setValueFromKey(req.redisKey, finalResult, durationList.ONE_HOUR * 3);
    }
    return Helper.ResponseFormat(res, true, finalResult);
  } catch (error) {
    console.error('Has error', error.message);
    return Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
  }
};

const Detail = async (req, res, next) => {
  try {
    // do something
    const id = req.params.id;
    const result = await AdvertiseModel.findById(id).populate('banner');
    let finalResult = {};
    Object.keys(result._doc).forEach(key => {
      let value = result._doc[key];
      if (key === 'banner' && Object.keys(result._doc[key]).length) {
        finalResult['bannerUrl'] = `${config.image.url}${result._doc[key].url}`;
      } else {
        finalResult[key] = value;
      }
    });
    if (req.redisKey) {
      await setValueFromKey(req.redisKey, finalResult, durationList.ONE_HOUR * 3);
    }
    return Helper.ResponseFormat(res, true, finalResult);
  } catch (error) {
    console.error('Has error', error);
    return Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
  }
};

const AddNew = async (req, res, next) => {
  try {
    if (!req.body || !req.body.one_health_msg) {
      return Helper.ResponseFormat(
        res,
        false,
        {},
        {
          description: 'Data not found !'
        }
      );
    }
    const extraData = req.body.one_health_msg.extraData;
    const title = req.body.one_health_msg.title || '';
    console.log('extraData', extraData);
    if (!extraData) {
      return Helper.ResponseFormat(
        res,
        false,
        {},
        {
          description: 'Invalid Data !'
        }
      );
    }
    const newData = {
      ...req.body.one_health_msg,
      extra_data: extraData,
      html: getHTMLContent(req.body.one_health_msg.content || '')
    };
    const promiseArr = [];
    const clearCachePromise = AdvertiseModel.clearAllCaches();
    const newAdPromise = AdvertiseModel.create(newData);
    promiseArr.push(clearCachePromise);
    promiseArr.push(newAdPromise);
    const [clearCache, newAd] = await Promise.all(promiseArr);
    return Helper.ResponseFormat(res, true, newAd._doc, null);
  } catch (error) {
    console.error('Has error', error.message);
    return Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
  }
};

const UpdateOne = async (req, res, next) => {
  try {
    // do something
    const id = req.params.id;
    const clientData = req.body.one_health_msg;
    clientData.html = getHTMLContent(clientData.content);
    const promiseArr = [];
    const clearCachePromise = AdvertiseModel.clearAllCaches();
    const resultPromise = AdvertiseModel.findByIdAndUpdate(id, { $set: clientData }, { new: true });
    promiseArr.push(clearCachePromise);
    promiseArr.push(resultPromise);
    const [clearCache, result] = await Promise.all(promiseArr);
    // const result = await AdvertiseModel.findByIdAndUpdate(id, { $set: clientData }, { new: true });
    let finalResult = {};
    Object.keys(result._doc).forEach(key => {
      let value = result._doc[key];
      if (key === 'banner' && Object.keys(result._doc[key]).length) {
        finalResult['bannerUrl'] = `${config.image.url}${result._doc[key].url}`;
      } else {
        finalResult[key] = value;
      }
    });
    return Helper.ResponseFormat(res, true, finalResult);
  } catch (error) {
    console.error('Has error', error);
    return Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
  }
};

const getConfigedData = async (req, res, next) => {
  try {
    let file = editJsonFile(`${__dirname}/config.json`);
    let configedData = file.get();
    if (req.redisKey) {
      await setValueFromKey(req.redisKey, configedData, durationList.ONE_HOUR * 3);
    }
    return Helper.ResponseFormat(res, true, configedData);
  } catch (error) {
    console.error('[getConfigedData] has error', error.message);
    return Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
  }
};

const updateConfigedData = async (req, res, next) => {
  try {
    let show_number = req.body.one_health_msg.show_number ? parseInt(req.body.one_health_msg.show_number) : 1;
    let file = editJsonFile(`${__dirname}/config.json`);
    file.set('showNumber', show_number);
    let configedData = file.get();
    file.save();
    await AdvertiseModel.clearAllCaches();
    return Helper.ResponseFormat(res, true, configedData);
  } catch (error) {
    console.error('[updateConfigedData] has error', error.message);
    return Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
  }
};

const DeleteOne = async (req, res, next) => {
  try {
    // do something
    const id = req.params.id;
    const promiseArr = [];
    const clearCachePromise = AdvertiseModel.clearAllCaches();
    const deletePromise = AdvertiseModel.deleteOne({ _id: id });
    promiseArr.push(clearCachePromise);
    promiseArr.push(deletePromise);
    const [clearCache, deleteRecord] = await Promise.all(promiseArr);
    return Helper.ResponseFormat(res, true, deleteRecord);
  } catch (error) {
    console.error('Has error', error.message);
    return Helper.ResponseFormat(res, false, {}, Error.GetError('003', 'Unknown error'));
  }
};

module.exports = {
  GetList,
  Detail,
  AddNew,
  UpdateOne,
  DeleteOne,
  getConfigedData,
  updateConfigedData
};
