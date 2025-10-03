const express = require('express');
const router = express.Router();
const { exceptionHandler, ResponseFormat } = require('../helper/helper');
const TokenSecuriy = require('../helper/token_security');
const { GetGiftList, GetGiftDetail, GetExchangedList, GetGiftUseStatus, GetUrboxListInDB } = require('./controller');
const Request = require('request').defaults({ encoding: null });
const PromotionModel = require('../promotion_module/promotion/promotionModel');
const UserModel = require('../models/user');
const ExchangeModel = require('../promotion_module/exchange/exchangeVoucher');
const VoucherModel = require('../promotion_module/voucher/voucherModel');
const { exchangeGift, getUrboxForPromotion } = require('./helper');

router.use(function(req, res, next) {
  TokenSecuriy.CheckTokenRequest(req, res, next);
});

router.get('/list', GetGiftList);
router.get('/detail/:giftId', GetGiftDetail);
router.get('/exchange-history/:phoneNumber', GetExchangedList);
router.get('/gift-status/:queryId', GetGiftUseStatus);
// router.get("/exchange/:giftId", ExchangeGift);

// -------------------- TET 2020 ---------------------
router.get('/droh/list', GetUrboxListInDB);
router.get('/droh/apply-promotion/:promoId/:phoneNumber', async (req, res, next) => {
  try {
    const { promoId, phoneNumber } = req.params;
    const promotionPromise = PromotionModel.Model.findById(promoId).select({
      _id: 1,
      promotionCodes: 1,
      end: 1,
      urboxId: 1
    });
    const userPromise = UserModel.Model.findOne({
      $or: [
        {
          username: phoneNumber
        },
        {
          username2: phoneNumber
        }
      ]
    }).select({
      _id: 1,
      username: 1,
      username2: 1,
      first_name: 1,
      last_name: 1
    });
    const [promoInfo, userInfo] = await Promise.all([promotionPromise, userPromise]);
    let validCode;
    const invalidInputData = !promoInfo || !userInfo;
    if (invalidInputData) {
      return exceptionHandler(res, new Error('Không tìm thấy thông tin khuyến mãi hoặc người dùng !'));
    } else if (!promoInfo.promotionCodes || promoInfo.promotionCodes.length === 0) {
      return exceptionHandler(res, new Error('Khuyến mãi này chưa cập nhật mã code !'));
    } else {
      const currentDate = new Date();
      const validDate = new Date(promoInfo.end);
      if (isNaN(validDate.getTime())) {
        return exceptionHandler(res, new Error('Không xác định được ngày hết hạn của khuyến mãi !'));
      } else {
        validDate.setHours(23, 59, 59, 59);
        if (validDate.getTime() < currentDate.getTime()) {
          return exceptionHandler(res, new Error('Khuyến mãi đã hết hạn !'));
        }
      }
      validCode = promoInfo.promotionCodes.find(codeItem => codeItem && codeItem.isUsed === false);
    }
    if (!validCode) {
      return exceptionHandler(res, new Error('Không tìm thấy mã code hợp lệ !'));
    }
    let inputPromotion = {
      promotion: promoInfo._id,
      promotionCode: validCode.code,
      buyer: userInfo._id,
      expire: promoInfo.end,
      status: 'new'
    };
    const voucherInfo = await VoucherModel.Model.findById(promoInfo.urboxId).select({
      'urboxInfo.office': 0,
      'urboxInfo.note': 0,
      'urboxInfo.content': 0
    });
    if (!voucherInfo) {
      return exceptionHandler(res, new Error('Không tìm thấy thông tin urbox voucher !'));
    }
    const giftId = voucherInfo.urboxInfo.id;
    const dataBuy = [
      {
        priceId: giftId,
        quantity: '1'
      }
    ];
    let exchangeRequest = await exchangeGift(userInfo, dataBuy);
    if (!exchangeRequest) {
      throw new Error('Đổi quà urbox bị lỗi !');
    }
    if (typeof exchangeRequest === 'string') {
      try {
        exchangeRequest = JSON.parse(exchangeRequest);
      } catch (error) {
        throw new Error('Sai cấu trúc trả về !');
      }
    }
    if (exchangeRequest.done !== 1) {
      throw new Error(exchangeRequest.msg || '');
    }
    const urboxData = await getUrboxForPromotion(voucherInfo._doc, exchangeRequest);
    if (!urboxData) {
      throw new Error('Không tìm thấy thông tin urbox !');
    }
    inputPromotion = { ...inputPromotion, ...urboxData };
    const exchangeInfo = await ExchangeModel.Model.create(inputPromotion);
    const newPromotionCodes = promoInfo.promotionCodes.map(item => {
      if (item.code === validCode.code) {
        return {
          ...item._doc,
          isUsed: true
        };
      }
      return item;
    });
    await PromotionModel.Model.findByIdAndUpdate(promoId, {
      $set: {
        promotionCodes: newPromotionCodes
      },
      $inc: {
        used: 1
      }
    });
    return ResponseFormat(res, true, exchangeInfo);
  } catch (error) {
    return exceptionHandler(res, error);
  }
});
router.post('/droh/get-blob-from-url', (req, res, next) => {
  const url = req.body.one_health_msg.link || '';
  return Request(
    {
      url,
      method: 'GET'
    },
    (err, resp, body) => {
      if (err) {
        return res.status(200).send();
      }
      const data = 'data:' + resp.headers['content-type'] + ';base64,' + new Buffer(body).toString('base64');
      res.status(200).send(data);
    }
  );
});

module.exports = router;
