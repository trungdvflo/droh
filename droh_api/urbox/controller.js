const {
  getGiftList,
  getGiftDetail,
  exchangeGift,
  payForGift,
  handleAfterPay,
  getExchagedHistory,
  getGiftUseStatus
} = require('./helper');
const { exceptionHandler, successHandler } = require('../helper/helper');
const VoucherModel = require('../promotion_module/voucher/voucherModel');

const GetGiftList = async (req, res, next) => {
  try {
    const page = req.query.page ? parseInt(req.query.page) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit) : 20;
    const giftList = await getGiftList(page, limit);
    successHandler(res, true, 200, giftList);
  } catch (error) {
    exceptionHandler(res, error);
  }
};

const GetGiftDetail = async (req, res, next) => {
  try {
    const giftId = req.params.giftId;
    const giftDetail = await getGiftDetail(giftId);
    successHandler(res, true, 200, giftDetail);
  } catch (error) {
    exceptionHandler(res, error);
  }
};

const ExchangeGift = async (req, res, next) => {
  try {
    const user = req.user;
    const giftId = req.params.giftId;
    const pointAcc = req.pointAcc;
    const voucherInfo = req.voucherInfo;
    const dataBuy = [
      {
        priceId: giftId,
        quantity: '1'
      }
    ];
    let exchangeRequest = await exchangeGift(user, dataBuy);
    if (typeof exchangeRequest === 'string') {
      exchangeRequest = JSON.parse(exchangeRequest);
    }
    console.log('exchangeRequest', JSON.stringify(exchangeRequest, null, 2));
    if (exchangeRequest.done !== 1) {
      return exceptionHandler(res, new Error(exchangeRequest.msg));
    }
    await payForGift(pointAcc, voucherInfo, user);
    await handleAfterPay(voucherInfo, exchangeRequest, user._id);
    return successHandler(res, true, 200, exchangeRequest);
  } catch (error) {
    console.error('[ExchangeGift]', error);
    exceptionHandler(res, error);
  }
};

const GetExchangedList = async (req, res, next) => {
  try {
    const phoneNumber = req.params.phoneNumber;
    const startDate = req.query.start_date || '';
    const endDate = req.query.end_date || '';
    const exchangedHis = await getExchagedHistory(phoneNumber, startDate, endDate);
    return successHandler(res, true, 200, exchangedHis);
  } catch (error) {
    exceptionHandler(res, error);
  }
};

const GetGiftUseStatus = async (req, res, next) => {
  try {
    const queryId = req.params.queryId;
    const giftStatus = await getGiftUseStatus(queryId);
    return successHandler(res, true, 200, giftStatus);
  } catch (error) {
    exceptionHandler(res, error);
  }
};

const GetUrboxListInDB = async (req, res, next) => {
  try {
    const query = req.query;
    const page = query.page ? parseInt(query.page) : 1;
    const limit = query.limit ? parseInt(query.limit) : 10;
    const skip = (page - 1) * limit;
    const queryCond = {
      isUrBox: true,
      active: true
    };
    if (query.title && query.title !== '') {
      const searchTitle = new RegExp(query.title, 'gmi');
      queryCond['title'] = {
        $regex: searchTitle
      };
    }
    if (query.reward) {
      queryCond['rewards'] = {
        $lte: parseInt(query.reward)
      };
    }
    const selectFields = {
      content: 0,
      'urboxInfo.images': 0,
      'urboxInfo.office': 0,
      'urboxInfo.content': 0,
      'urboxInfo.note': 0
    };
    const promiseArr = [
      VoucherModel.Model.count(queryCond),
      VoucherModel.Model.find(queryCond)
        .select(selectFields)
        .skip(skip)
        .limit(limit)
    ];
    const [counter, giftList] = await Promise.all(promiseArr);
    return successHandler(res, true, 200, {
      giftList,
      totalPage: Math.ceil(counter / limit),
      currentPage: page,
      limit,
      totalRecord: counter
    });
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

module.exports = {
  GetGiftList,
  GetGiftDetail,
  ExchangeGift,
  GetExchangedList,
  GetGiftUseStatus,
  GetUrboxListInDB
};
