/**
 * Created by DQV on 01/04/17.
 */
'use strict';

var ReactNative = require('react-native');

var {
    Platform,
} = ReactNative;

module.exports = {

    // --------- Production Cloud -------------------
    // googleAnalyticsKey: 'UA-107257223-1',                           // Key Production - OneHealth
    // ohDomain: 'https://mobile.droh.co/droh-api',
    // ohDomainVideoCall: 'http://video.droh.co:3001',
    // ohDomainChat: 'http://chat.droh.co:3002',
    // ohDomainData: 'https://chat.droh.co',                            // json service
    // ohDomainSocialNetwork: 'https://mobile.droh.co/droh-social',
    // ohSocialComment: 'http://chat.droh.co:8000',
    // ohDomainHealthTracking: 'https://mobile.droh.co',
    // ohDomainNonPort: 'https://chat.droh.co',                         // li xi
    // ohDomainApis: "https://mobile.droh.co",                          // payment
    // ohHealthTrackingSocket: 'http://chat.droh.co:8002',
    // ohDomainTakeBlood: 'https://mobile.droh.co/droh-api',
    // ohDomainMedicalRecord: 'https://mobile.droh.co/droh-api',

    // --------- Develop Cloud -----------------------
    googleAnalyticsKey: 'UA-107186313-1', // Key Develop - nppull@gmail.com
    ohDomain: 'https://dev-mobile.droh.co/droh-api',
    ohDomainVideoCall: 'http://dev-video.droh.co:3001',
    ohDomainChat: 'http://dev-chat.droh.co:3002',
    ohDomainData: 'https://dev-chat.droh.co',                            // json service
    ohDomainSocialNetwork: 'https://dev-mobile.droh.co/droh-social',
    ohSocialComment: 'http://dev-chat.droh.co:8000',
    ohDomainHealthTracking: 'https://dev-mobile.droh.co',
    ohDomainNonPort: 'https://chat.droh.co',                         // li xi
    ohDomainApis: "https://dev-mobile.droh.co",                          // payment
    ohHealthTrackingSocket: 'http://dev-chat.droh.co:8002',
    ohDomainTakeBlood: 'https://dev-mobile.droh.co/nam-api',                // 'https://dev-mobile.droh.co/droh-api',
    ohDomainMedicalRecord: 'https://dev-mobile.droh.co/droh-api',
    ohDomainDiceRoller: 'http://35.197.132.157:3104',


    // Google API Key for Maps, Places - OneHealth
    googleApiKey: 'AIzaSyDQTPIDdBdq0z39ISRLQzSgSmg2R1QA8SM',

    fontFamily: 'UVNVan_R',
    fontFamilyBold: 'UVNVan',
    navBarColor: '#49A3BC',
    navBarTitleColor: '#FFFFFF',
    navBarTextColor: '#FFFFFF',
    navBarHeight: (Platform.OS === 'ios') ? 45 : 45,
    marginHorizontalApp: 20,
    feeOHDesc: "Miễn phí khi thanh toán",
    feeVisaDesc: "Phí: 2.000đ + 1,6%",
    feeBankLinkDesc: "Miễn phí nạp tiền",
    statusBankLinkDesc: "Đã liên kết",
    feeBankOtherDesc: "Phí: 1.100đ + 1,2%",
    hasVoucherMoneySource: true,
    colorVoucherMoneySource: "#FFB359",
    limitBorrow: 5,
    errorColor: '#ff4d4d',
    OHColor: '#1FC8A9', // '#50D888',
    hashtagColor: 'blue', //#2f87af #80c5de
    usertagColor: '#80c5de',
    IPHONE_4_5_WIDTH: 640,
    // newsfeed

    like: '#8F8E94',
    liked: '#80c5de',

    listBackgroundColor: [
        { text: "#325340", value: "Mặc định" },
        { text: "#49A3BC", value: "Xanh ấn tượng" },
        { text: "#4E5A69", value: "Xám cá tính" },
        { text: "#F96268", value: "Hồng dễ thương" },
        { text: "#36BC99", value: "Xanh ngọc ngà" },
        { text: "#FFB359", value: "Cam dữ dội" }
    ],

    statusList: [
        // {value: 0, text: "Tất cả", textColor: {color: '#1abc9c'}},
        { value: 1, text: "Chờ xác nhận", color: '#65b031' },
        { value: 2, text: "Đã xác nhận", color: '#0392ce' },
        { value: 3, text: "Hủy", color: '#f96268' },
        { value: 4, text: "Đã hoàn thành", color: '#8701b0' },
        { value: 5, text: "Hết hạn cuộc khám", color: '#f96268' },
        { value: 6, text: "Được chỉ định khoa khác", color: '#fb9902' }
    ],

    messageList: [
        { type: 34, title: "Thất bại", text: "Bác sĩ hiện đang bận, không thể nhận cuộc gọi của bạn. Vui lòng gọi lại vào khi khác. Cảm ơn!" }, // Bác sĩ bận
        { type: 35, title: "Gọi lại cho bác sĩ", text: "Cuộc gọi này không thực hiện được do bác sĩ bận/chưa bắt đầu. Bạn có muốn gọi lại cho bác sĩ này." }, // Gọi lại cho bác sĩ
    ],
    postSuccessMessage: {
        title: 'Thành công!',
        message: 'Bài mới của bạn đăng thành công.'
    },
    errorFormatLink: {
        title: 'Có lỗi xảy ra!',
        message: 'Đường dẫn link bạn nhập không đúng định dạng, vui lòng nhập chính xác. Cảm ơn!'
    },
    backgroundColor: '#EDF5F3',
    textColor: '#4D4D4D', //xám đậm
    secondTextColor: '#8F8E94', //xám nhạt
    thirdTextColor: '#C8C7CC', //xám nhạt hơn thằng trên
    textColorLink: '#77ade6',
    backgroundColorButton: '#1FC8A9',
    textColorButton: 'white',
    borderColor: '#CEE4DE',
    textColorPlaceHolder: '#999999',

    colorCreate: '#65b031',     // green
    colorConfirm: '#0392ce',    // sky
    colorWait: '#0247fe',       // blue
    colorDelivery: '#ff00ff',   // pink violet
    colorFinish: '#8701b0',     // purpil
    colorCancel: '#f96268',     // red
    colorExpire: '#ff3385',     // pink red
    colorRefund: '#fb9902',     // orange

    sexList: [
        { id: 0, value: 1, text: 'Nam' },
        { id: 1, value: 2, text: 'Nữ' },
        { id: 2, value: 3, text: 'Không xác định' },
    ],
    listTimePeriod: [
        { text: "Hôm nay", value: 0 },
        { text: "Hôm qua", value: 1 },
        { text: "Tuần trước", value: 2 },
        { text: "Tháng trước", value: 3 },
        { text: "Năm trước", value: 4 },
        { text: "Nhiều năm", value: 5 },
    ],
    medicationsList: [
        { id: 0, value: 1, text: 'Tuần qua' },
        { id: 1, value: 2, text: 'Tháng qua' },
        { id: 2, value: 3, text: 'Năm qua' },
        { id: 3, value: 4, text: 'Nhiều năm qua' },
    ],
    timeOut: 45000,
    timeOutStatusOnline: 15000,
    countActivity: 1,
    currentActivitys: [],
    iconDelivery: [
        {
            icon: require('../image/delivery/ic_address.png')
        },
        {
            icon: require('../image/delivery/ic_payment.png')
        },
        {
            icon: require('../image/delivery/ic_tick.png')
        }
    ],
    textDelivery: [
        {
            text: "Địa chỉ"
        },
        {
            text: "Thanh toán"
        },
        {
            text: "Xác nhận"
        }
    ],
    delivery: [
        { id: 0, value: 1, text: 'Giao hàng tiêu chuẩn' },
    ],
    payment: [
        { id: 0, value: 1, text: 'Thanh toán tiền mặt khi nhận hàng' },
        { id: 1, value: 2, text: 'Thanh toán trả trước' },
    ],

    paymentAppointment: [
        { id: 0, value: 1, text: 'Thanh toán bằng tiền mặt tại nhà', shortName: 'Trả sau' },
        { id: 1, value: 2, text: 'Thanh toán trả trước', shortName: 'Trả trước' },
    ],

    paymentServices: [
        { id: 0, value: 1, text: 'Thanh toán trả sau' },
        { id: 1, value: 2, text: 'Thanh toán trả trước' },
    ],

    networkError: "Bạn không có kết nối mạng.",

    typeApp: 1,

    tokenUser: "",

    configs: "",
    configsDefault: `{"money_per_credit":1000,"video_call":{"limit":[{"rate":40,"max":30000,"min":0},{"rate":45,"max":89940,"min":30001},{"rate":40,"max":"9999999999999999","min":89941}],"credit_per_secord":0.1,"rate_doctor_receive":75},"chat":{"cash_out":25,"cash_in":22},"appointment":{"patient_cancel":{"rate":0.5,"limit":30},"refund":1,"complete":0.2}}`,

};
