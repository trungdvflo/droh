/**
 * Created by DQV on 0/04/17.
 */
'use strict';

var ReactNative = require('react-native');

var {
    Platform,
} = ReactNative;

module.exports = {

    // --------- Live Cloud ------------
    // googleAnalyticsKey: 'UA-107257223-2',                            // Key Production - OneHealth
    // ohDomain: 'https://mobile.droh.co/droh-api',
    // ohDomainVideoCall: 'http://video.droh.co:3001',
    // ohDomainChat: 'http://chat.droh.co:3002',
    // ohDomainData: 'https://chat.droh.co',                            // json service
    // ohDomainSocialNetwork: 'https://mobile.droh.co/droh-social',
    // ohDomainHealthTracking: 'https://mobile.droh.co',
    // ohHealthTrackingSocket: 'http://chat.droh.co:8002',

    // --------- Dev Cloud -----------
    googleAnalyticsKey: 'UA-107186313-2', // Key Develop - nppull@gmail.com
    ohDomain: 'https://dev-mobile.droh.co/droh-api',
    ohDomainVideoCall: 'http://dev-video.droh.co:3001',
    ohDomainChat: 'http://dev-chat.droh.co:3002',
    ohDomainData: 'https://dev-chat.droh.co',                            // json service
    ohDomainSocialNetwork: 'https:/dev-mobile.droh.co/droh-social',
    ohDomainHealthTracking: 'https://dev-mobile.droh.co',
    ohHealthTrackingSocket: 'http://dev-chat.droh.co:8002',


    navBarColor: '#1BB9EF',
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
    errorColor: '#C40000',
    warnColor: '#C40000',
    OHColor: '#1BB9EF',
    hashtagColor: 'blue', //#2f87af #80c5de
    usertagColor: '#80c5de',
    IPHONE_4_5_WIDTH: 640,

    like: '#AFB4BD',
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
        { value: 1, text: "Chờ xác nhận", color: '#1abc9c' },
        { value: 2, text: "Đã xác nhận", color: '#2196F3' },
        { value: 3, text: "Huỷ", color: '#F96268' },
        { value: 4, text: "Đã hoàn thành", color: '#9b59b6' },
        { value: 5, text: "Đã hết hạn", color: '#ffaa00' },
        { value: 6, text: "Đã chuyển cuộc khám", color: '#3399ff' }
    ],
    callStatusList: [
        { value: 1, text: "Gọi đến", color: '#1abc9c' }, //Cuộc gọi từ bệnh nhân
        { value: 2, text: "Gọi đến", color: '#1abc9c' }, //Cuộc gọi thành công
        { value: 3, text: "Gọi nhỡ", color: '#F96268' }, //Cuội gọi bị nhỡ
    ],
    messageList: [
        { type: 35, title: "Yêu cầu bệnh nhân gọi lại!", text: "Nếu hiện tại bạn có thể nhận được cuộc gọi từ bệnh nhân." }, // Bác sĩ có thể nhận cuộc gọi từ bệnh nhân
    ],
    postSuccessMessage: {
        title: 'Thành công!',
        message: 'Bài mới của bạn đăng thành công.'
    },
    errorFormatLink: {
        title: 'Có lỗi xảy ra!',
        message: 'Đường dẫn link bạn nhập không đúng định dạng, vui lòng nhập chính xác. Cảm ơn!'
    },
    backgroundColor: "#f0f8fa",
    textColor: '#4D4D4D', //xám đậm
    secondTextColor: '#8F8E94', //xám nhạt
    thirdTextColor: '#C8C7CC', //xám nhạt hơn thằng trên
    textColorLink: '#77ade6',
    backgroundColorButton: '#1BB9EF',
    textColorButton: 'white',
    borderColor: '#cff1fc',
    textColorPlaceHolder: '#999999',
    colorAdmin: 'red',              // quan ly - do
    colorPT: '#b300b3',             // hlv ca nhan - tim
    colorNurse: '#ff80ff',          // y ta - hong
    colorNursing: '#ff9933',        // dieu duong - cam
    sexList: [
        { id: 0, value: 1, text: 'Nam' },
        { id: 1, value: 2, text: 'Nữ' },
        { id: 2, value: 3, text: 'Không xác định' },
    ],
    doctorTitleList: [
        { text: 'Bác Sĩ', value: 0, id: 1 },
        { text: 'Bác Sĩ Nội Trú', value: 1, id: 2 },
        { text: 'Thạc Sĩ', value: 4, id: 5 },
        { text: 'Tiến Sĩ', value: 5, id: 6 },
        { text: 'Phó Giáo Sư, Tiến Sĩ', value: 6, id: 7 },
        { text: 'Giáo Sư, Tiến Sĩ', value: 7, id: 8 }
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
    addressMedicalList: [
        { id: 1, value: 1, text: 'Bệnh viện Đa khoa Hồng Đức' },
    ],
    isOHDoctor: true,
    timeOut: 20000,
    timeOutStatusOnline: 15000,
    countActivity: 1,
    typeApp: 2,

    tokenUser: ""

};
