const devConfigs = {
  appSecret: "1778ab610e6ec39594262b9ecb7bcccc",
  appId: "5000007",
  urlV4: "https://sandapi.urbox.vn/4.0",
  urlV2: "https://sandapi.urbox.vn/2.0",
  prefix: {
    giftList: "/gift/lists",
    giftDetail: "/gift/detail",
    exchangeGift: "/cart/cartPayVoucher",
    exchangeHistory: "/cart/getlist",
    exchangeStatus: "/cart/getByTransaction",
    couponStatus: "/coupon/check"
  },
  recordPerPage: 5000,
  defaultPage: 1,
  pricePerPoint: 50
};

const productConfigs = {
  appSecret: "281cb24e8bnab0ca73ff71bf9c76075e",
  appId: "5",
  urlV4: "https://api.urbox.vn/4.0",
  urlV2: "https://api.urbox.vn/2.0",
  prefix: {
    giftList: "/gift/lists",
    giftDetail: "/gift/detail",
    exchangeGift: "/cart/cartPayVoucher",
    exchangeHistory: "/cart/getlist",
    exchangeStatus: "/cart/getByTransaction",
    couponStatus: "/coupon/check"
  },
  recordPerPage: 5000,
  defaultPage: 1,
  pricePerPoint: 50
};

let exportTarget = devConfigs;

if (process.env.ENV === "production") {
  exportTarget = productConfigs;
}
module.exports = exportTarget;
