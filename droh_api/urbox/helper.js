const urboxConfig = require('./config');
const Axios = require('axios').default;
const Request = require('request');
const md5 = require('md5');
const moment = require('moment');
const VoucherModel = require('../promotion_module/voucher/voucherModel');
const PointAccountModel = require('../promotion_module/point/pointModel');
const HisPointModel = require('../promotion_module/point/hisPointModel');
const ExchangeModel = require('../promotion_module/exchange/exchangeVoucher');
const UserModel = require('../models/user');
const { UseNotificationOnSocial } = require('../helper/push_notification');

const createTransId = string => md5(string);

const cvtPriceToPoint = price => {
  if (typeof price === 'string') {
    price = parseInt(price);
  }
  if (isNaN(price)) {
    return null;
  }
  return Math.ceil(price / urboxConfig.pricePerPoint);
};

const getStartDateTime = () => {
  const currentDate = new Date();
  currentDate.setHours(0, 0, 0, 1);
  return currentDate.getTime();
};

const getEndDateTime = () => {
  const currentDate = new Date();
  currentDate.setHours(23, 59, 59, 59);
  return currentDate.getTime();
};

const getClearContent = rawContent => (rawContent ? rawContent.replace(/\\"/gm, '"') : '<h4>Không có mô tả !</h4>');

const getContentWithAddress = (clearContent, offices) => {
  clearContent += `<h3><strong>Địa chỉ áp dụng</strong></h3>\r\n\r\n`;
  if (offices instanceof Array && offices.length) {
    for (let i = 0; i < offices.length; i++) {
      const office = offices[i];
      if (office.address) {
        clearContent += `<p> + ${office.address}</p>`;
      } else if (office.address2) {
        clearContent += `<p> + ${office.address2}</p>`;
      }
    }
  }
  return clearContent;
};

const callAPI = (url, method, data) => {
  data['app_secret'] = urboxConfig.appSecret;
  data['app_id'] = urboxConfig.appId;
  return new Promise((resolve, reject) => {
    return Request(
      url,
      {
        method,
        body: data,
        json: true
      },
      (error, res, body) => {
        if (error) {
          console.error('[callAPI]', error);
          return reject(error);
        }
        resolve(body);
      }
    );
  });
};

// const callAPI = async (url, method, data = {}) => {
//   try {
//     data["app_secret"] = urboxConfig.appSecret;
//     data["app_id"] = urboxConfig.appId;
//     return Axios({
//       url,
//       method,
//       data: JSON.stringify(data),
//       withCredentials: true
//     });
//   } catch (error) {
//     console.error("[callAPI]", error);
//     throw new Error(error);
//   }
// };

const getGiftList = async (page = urboxConfig.defaultPage, limit = urboxConfig.recordPerPage) => {
  try {
    const requestUrl = urboxConfig.urlV4 + urboxConfig.prefix.giftList;
    const requestMethod = 'GET';
    const requestData = {
      field: 'content,note,office',
      per_page: limit,
      page_no: page
    };
    return await callAPI(requestUrl, requestMethod, requestData);
  } catch (error) {
    console.error('[getGiftList]', error);
    throw new Error(error);
  }
};

const getGiftDetail = async giftId => {
  try {
    const requestUrl = urboxConfig.urlV4 + urboxConfig.prefix.giftDetail;
    const requestMethod = 'GET';
    const requestData = {
      id: giftId
    };
    const apiResult = await callAPI(requestUrl, requestMethod, requestData);
    return apiResult;
  } catch (error) {
    console.error('[getGiftDetail]', error);
    throw new Error(error);
  }
};

const saveToDB = voucherData => {
  try {
    const { urboxInfo } = voucherData;
    return VoucherModel.Model.findOneAndUpdate(
      {
        isUrBox: true,
        'urboxInfo.id': urboxInfo.id
      },
      {
        $set: voucherData
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );
  } catch (error) {
    console.error('[saveToDB]', error);
    // throw new Error("[saveToDB]" + error);
    return null;
  }
};

const updateDailyHandler = async (page = urboxConfig.defaultPage, limit = urboxConfig.recordPerPage) => {
  try {
    let urboxResult = await getGiftList(page, limit);
    if (
      typeof urboxResult === 'string' &&
      typeof JSON.parse(urboxResult) === 'object' &&
      JSON.parse(urboxResult) !== null
    ) {
      urboxResult = JSON.parse(urboxResult);
    }
    const isSuccess =
      urboxResult &&
      urboxResult.done === 1 &&
      urboxResult.msg === 'success' &&
      urboxResult.data &&
      urboxResult.data.items instanceof Array &&
      urboxResult.data.items.length
        ? true
        : false;
    if (isSuccess) {
      const { items, totalPage } = urboxResult.data;
      // const promiseArr = [];
      for (let i = 0; i < items.length; i++) {
        const rawItem = items[i];
        const { title, price, stock, content, office } = rawItem;
        const rewards = cvtPriceToPoint(price);
        if (rewards) {
          const rawContent = getClearContent(content);
          const clearContent = getContentWithAddress(rawContent, office);
          const newVoucherData = {
            title,
            content: clearContent,
            rewards,
            active: stock === 1,
            isUrBox: true,
            urboxInfo: rawItem,
            urbox_update_time: Date.now()
          };
          await saveToDB(newVoucherData);
          // const saveToDBPromise = saveToDB(newVoucherData);
          // promiseArr.push(saveToDBPromise);
        }
      }
      // if (promiseArr.length) {
      //   await Promise.all(promiseArr);
      // }
      if (totalPage > page) {
        const nextPage = page + 1;
        return await updateDailyHandler(nextPage, limit);
      }
      // await VoucherModel.Model.clearAllCaches();
    } else {
      console.error('----------> [UpdateUrboxDaily] get gift list is failed  ! <----------');
      console.error('[UpdateUrboxDaily]', urboxResult);
      // return true;
    }
  } catch (error) {
    console.error('[UpdateUrboxDaily]', error);
    // return true;
  }
};

const exchangeGift = async (userInfo, dataBuy) => {
  try {
    const site_user_id = userInfo._id.toString();
    const transaction_id = createTransId(`${userInfo._id.toString()}_${Date.now().toString()}`);
    const ttphone = userInfo.username || userInfo.username2;
    const ttfullname = `${userInfo.first_name} ${userInfo.last_name}` || '';
    const requestData = {
      site_user_id,
      transaction_id,
      shorten: 1,
      dataBuy,
      ttphone,
      ttfullname
    };
    const requestUrl = urboxConfig.urlV2 + urboxConfig.prefix.exchangeGift;
    const requestMethod = 'POST';
    console.log('-------- request urbox url: ', requestUrl, ' - method: ', requestMethod);
    console.log('-------- request urbox data: ', JSON.stringify(requestData, null, 2));
    const exchangeStatus = await callAPI(requestUrl, requestMethod, requestData);
    return exchangeStatus;
  } catch (error) {
    console.error('[exchangeGift]', error);
    throw new Error(error);
  }
};

const _updatePoint = (pointAccId, newBalance) =>
  PointAccountModel.Model.update(
    {
      _id: pointAccId
    },
    {
      $set: {
        balance: newBalance
      },
      $addToSet: {
        updated_time: new Date()
      }
    },
    { new: true }
  );

const _createHisPoint = (userId, voucherInfo, pointAcc) => {
  return new Promise((resolve, reject) => {
    const content = `Mua voucher ${voucherInfo.title}`;
    const setType = voucherInfo.pointType || 'buy_voucher';
    const newRewards = 0 - voucherInfo.rewards;
    return HisPointModel.CreateHis(
      userId,
      content,
      newRewards,
      pointAcc._id,
      setType,
      null,
      true,
      false,
      null,
      (err, his) => {
        if (err) {
          return reject(err);
        }
        resolve(his);
      }
    );
  });
};

const _pushNoti = (token, userId, voucherTitle) => {
  return new Promise((resolve, reject) => {
    const notiData = {
      title: 'Đổi voucher thành công',
      body: `Voucher ${voucherTitle} đã được thêm vào quà của bạn !`,
      type: 200,
      extra: {}
    };
    return UseNotificationOnSocial(token, userId, notiData, 'default', (err, success) => {
      if (err) {
        return reject(err);
      }
      resolve(success);
    });
  });
};

const payForGift = async (pointAcc, voucherInfo, userInfo) => {
  try {
    const { _id, token } = userInfo;
    const { rewards, title } = voucherInfo;
    const newPointBalance = pointAcc.balance - rewards;
    const promiseArr = [];
    const updatePointPromise = _updatePoint(pointAcc._id, newPointBalance);
    const createHisPromise = _createHisPoint(_id, voucherInfo, pointAcc);
    const pushNoti = _pushNoti(token, _id, title);
    promiseArr.push(updatePointPromise);
    promiseArr.push(createHisPromise);
    promiseArr.push(pushNoti);
    return await Promise.all(promiseArr);
  } catch (error) {
    throw new Error(error);
  }
};

const _getExpireFromString = dateString => {
  let result = null;
  if (typeof dateString === 'string' && dateString.indexOf('/') >= 0) {
    const dateArr = dateString.split('/');
    if (dateArr && dateArr.length === 3) {
      result = new Date();
      result.setFullYear(dateArr[2], parseInt(dateArr[1]) - 1, dateArr[0]);
      result.setHours(0, 0, 0, 1);
    }
  }
  return result;
};

const getUrboxForPromotion = async (voucherInfo, exchangedGift) => {
  try {
    const newUrboxVoucher = { ...voucherInfo };
    newUrboxVoucher['cart'] = exchangedGift.data.cart || exchangedGift.data;
    if (newUrboxVoucher['cart']['money_total'] && !isNaN(parseFloat(newUrboxVoucher['cart']['money_total']))) {
      newUrboxVoucher['cart']['money_total'] = parseFloat(newUrboxVoucher['cart']['money_total']);
    }
    const exData = {
      urBoxVoucher: newUrboxVoucher,
      voucher: voucherInfo._id
    };
    const newExchangeTime = {
      time: new Date(),
      type: 'Exchange'
    };
    await VoucherModel.Model.updateOne(
      {
        _id: voucherInfo._id
      },
      {
        $set: {
          used: parseInt(voucherInfo.used) + 1
        },
        $push: {
          exChangeTime: newExchangeTime
        }
      }
    );
    return exData;
  } catch (error) {
    console.error('[getUrboxForPromotion] has error: ', error);
    return null;
  }
};

const handleAfterPay = async (voucherInfo, exchangedGift, userId) => {
  try {
    const newUrboxVoucher = { ...voucherInfo };
    newUrboxVoucher['cart'] = exchangedGift.data.cart || exchangedGift.data;
    if (newUrboxVoucher['cart']['money_total'] && !isNaN(parseFloat(newUrboxVoucher['cart']['money_total']))) {
      newUrboxVoucher['cart']['money_total'] = parseFloat(newUrboxVoucher['cart']['money_total']);
    }
    const expire =
      _getExpireFromString(exchangedGift.data.cart.code_link_gift[0]['expired']) || moment().add(1, 'months');
    const exData = {
      urBoxVoucher: newUrboxVoucher,
      buyer: userId,
      voucher: voucherInfo._id,
      status: 'new',
      expire
    };
    const newExchangeTime = {
      time: new Date(),
      type: 'Exchange'
    };
    const promiseArr = [];
    const clearCachePromise = ExchangeModel.Model.clearAllCaches(userId);
    const exchangePromise = ExchangeModel.Model.create(exData);
    const updateVoucherPromise = VoucherModel.Model.updateOne(
      {
        _id: voucherInfo._id
      },
      {
        $set: {
          used: parseInt(voucherInfo.used) + 1
        },
        $push: {
          exChangeTime: newExchangeTime
        }
      }
    );
    promiseArr.push(clearCachePromise);
    promiseArr.push(exchangePromise);
    promiseArr.push(updateVoucherPromise);
    return await Promise.all(promiseArr);
  } catch (error) {
    console.error('[handleAfterPay]', error);
    throw new Error(error);
  }
};

const getExchagedHistory = async (phoneNumber, startDate = '', endDate = '') => {
  try {
    const dateRegex = /[0-9]{2}\/[0-9]{2}\/[0-9]{4}/gm;
    const userInfo = await UserModel.Model.findOne({
      $or: [{ username: phoneNumber }, { username2: phoneNumber }]
    }).select({ _id: 1 });
    if (!userInfo) {
      throw new Error('Không tìm thấy thông tin người dùng');
    }
    const requestData = {
      site_user_id: userInfo._id.toString()
    };
    if (typeof startDate === 'string' && dateRegex.test(startDate)) {
      requestData['startDate'] = startDate;
    }
    if (typeof endDate === 'string' && dateRegex.test(endDate)) {
      requestData['endDate'] = endDate;
    }
    const requestUrl = urboxConfig.urlV2 + urboxConfig.prefix.exchangeHistory;
    const requestMethod = 'GET';
    const urboxData = await callAPI(requestUrl, requestMethod, requestData);
    return urboxData;
  } catch (error) {
    console.error('[getGiftListByUserId]', error);
    throw new Error(error);
  }
};

const getGiftUseStatus = async queryId => {
  try {
    const isMd5Regex = /^[a-f0-9]{32}$/gm;
    const requestData = {};
    if (isMd5Regex.test(queryId)) {
      requestData['transaction_id'] = queryId;
    } else {
      requestData['cart_id'] = queryId;
    }
    const requestUrl = urboxConfig.urlV2 + urboxConfig.prefix.exchangeStatus;
    const requestMethod = 'GET';
    const giftStatus = await callAPI(requestUrl, requestMethod, requestData);
    return giftStatus;
  } catch (error) {
    console.error('[getGiftUseStatus]', error);
    throw new Error(error);
  }
};

module.exports = {
  getGiftList,
  getGiftDetail,
  updateDailyHandler,
  exchangeGift,
  payForGift,
  handleAfterPay,
  getExchagedHistory,
  getGiftUseStatus,
  getUrboxForPromotion
};
