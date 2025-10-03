angular.module('myApp').filter('PROVIDER_VI', function () {
    return function (input) {
        switch (input) {
            case "minh_tu":
                return "Minh Tú";
            case "fibo":
                return "FIBO";
            case "vietguys":
                return "VIET GUYS";
            default:
                return '';
        }
    };
})

angular.module('myApp').filter('PROVIDER_NETWORK', function () {
    return function (input) {
        switch (input) {
            case 'mobifone':
                return 'Mobifone';
            case 'viettel':
                return 'Viettel';
            case 'unsent':
                return 'Không gửi được';
            case 'vinaphone':
                return 'Vina Phone';
            case 'vnm':
                return 'VN mobile';
            default:
                return '';
        }
    };
})

angular.module('myApp').filter('SMS_STATUS', function () {
    return function (input) {
        switch (input) {
            case 'sent':
                return 'Thành công';
            case 'fail':
                return 'Thất bại';
            case 'unsent':
                return 'Không gửi được';
            case 'not_sent':
                return 'Không gửi';
            default:
                return '';
        }
    };
})

angular.module('myApp').filter('VOICE_OTP_STATUS', function () {
    return function (input) {
        switch (input) {
            case 'create':
                return 'Tạo mới';
            case 'sent':
                return 'Thành công';
            case 'fail':
                return 'Thất bại';
            default:
                return '';
        }
    };
})

angular.module('myApp').filter('CARD_REPORT_TITLE', function () {
    return function (input) {
        switch (input) {
            case 'totalCashIn':
                return 'Nạp tiền';
            case "debit":
                return 'Trừ tiền';
            case "top_up":
                return 'Top up';
            case "napas":
                return 'Napas(ATM)';
            case "epay_bank":
                return 'ePay(ATM)';
            case "nganluong":
                return 'Ngân Lượng(Visa/Master)';
            case "oh_card":
                return 'Thẻ OH';
            case "one_pay":
                return 'Thẻ cào';
            case "onepay_visa":
                return 'OnePay Visa';
            case "onepay_atm":
                return 'OnePay ATM';
            case "cash":
                return 'Tiền mặt';
            case "transfer":
                return 'Chuyển khoản';
        }
    };
})

angular.module('myApp').filter('APPOINT_SOURCE', function () {
    return function (input) {
        switch (input) {
            case 'hong_duc':
                return 'Hồng Đức';
            case 'ung_buou':
                return 'Ung Bướu';
            case 'nhi_dong':
                return 'Nhi Đồng';
            case 'drkhoa':
                return 'Dr Khoa';
            default:
                return '';
        }
    };
})

angular.module('myApp').filter('INVOICE_TYPE_VI', function () {
    return function (input) {
        switch (input) {
            case "prescription":
                return "Toa thuốc";
            case "paraclinical":
                return "Cận lâm sàn";
            case "service":
                return "Dịch vụ";
            case "appointment":
                return "Lịch khám";
            case "chat":
                return "Chat";
            case "call_his":
                return "Gọi thoại";
            case "top-up":
                return "Top up";
            case "one_pay":
                return "Nạp thẻ cào";
            case "napas":
                return "Nạp thẻ ATM/Visa";
            case "oh_card":
                return "Nạp OH Card";
            case "epay_bank":
                return "Nạp thẻ Epay";
            case "nganluong":
                return "Nạp thẻ bằng tài khoản Ngân lượng";
            case "oh_foundation":
                return "Nạp thẻ DR.OH";
            case "schedule_appointment":
                return "Đặt lịch khám bệnh viện";
            case "refund_schedule_appointment":
                return "Hoàn tiền đặt lịch khám bệnh viện";
            case "refund_prescription":
                return "Hoàn tiền toa thuốc";
            case "refund_paraclinical":
                return "Hoàn tiền cận lâm sàn";
            case "refund_service":
                return "Hoàn tiền dịch vụ";
            case "refund_appointment":
                return "Hoàn tiền lich khám";
            case "refund_other":
                return "Hoàn tiền khác";
            case "lixi":
                return "Lì xì";
            case "debit":
                return "Thu hồi điểm";
            case "promotion":
                return "Khuyến mãi";
            case "his_thuho_ngoaitru":
                return "Thu hộ ngoại trú";
            case "his_tamung_noitru":
                return "Tạm ứng nội trú";
            case "refund_from_his":
                return "Hoàn tiền từ his";
            case 'his_thuho_toathuoc':
                return 'Thu hộ toa thuốc';
            case 'refund_his_thuho_toathuoc':
                return 'Hoàn tiền thu hộ toa thuốc';
            case "refund_his_tamung_noitru":
                return 'Hoàn tiền tạm ứng nội trú';
            case "refund_his_thuho_ngoaitru":
                return 'Hoàn tiền tạm ứng ngoại trú';
            case "his_thanhtoan_xuatvien":
                return "Thanh toán xuất viện";
            case "refund_his_thanhtoan_xuatvien":
                return "Hoàn tiền thanh toán xuất viện";
            case "his_sync_ngoaitru":
                return "Đồng bộ ngoại trú";
            case "sale_prescription":
                return "Bán thuốc qua toa";
            case "refund_sale_prescription":
                return "Hoàn tiền bán thuốc qua toa";
            case "onepay_visa":
                return 'OnePay Visa';
            case "onepay_atm":
                return "OnePay ATM";
            case "onepay":
                return "OnePay";
                
            default:
                return "";
        }
    }
})

angular.module('myApp').filter('PAYMENT_TYPE_VI', function () {
    return function (input) {
        switch (input) {
            case "postpaid":
                return "Trả sau (Tiền mặt)";
            case "prepay":
                return "Trả trước (Qua App)";
            default:
                return "";
        }
    }
})

angular.module('myApp').filter('IS_REFUND', function () {
    return function (input) {

        if (input) { return "Có" }

        return "Không";
    }
})

angular.module('myApp').filter('DICE_GIFT_TYPE', function () {
    return function (input) {

        switch (input) {
            case "NORMAL":
                return "Phần quà";
            case "URBOX":
                return "Phiếu quà tặng Urbox";
            case "PROMOTION":
                return "Khuyến mãi";
            default:
                return "";
        }
    }
})

angular.module('myApp').filter('IS_ACTIVE', function () {
    return function (input) {

        if (input) { return "Đã họat động" }

        return "Chưa họat động";
    }
})

angular.module('myApp').filter('DICE_GIFT_LEVEL', function () {
    return function (input) {

        switch (input) {
            case "CHUOT_XAM":
                return 'Chuột xám';
            case "CHUOT_DONG":
                return 'Chuột đồng';
            case "CHUOT_KIM_CUONG":
                return 'Chuột kim cương';
            case "CHUOT_BAC":
                return 'Chuột bạc';
            case "CHUOT_VANG":
                return 'Chuột vàng';
            default:
                return "";
        }
    }
})

angular.module('myApp').filter('DICE_GIFT_STATUS', function () {
    return function (input) {
        switch (input) {
            case "RECEIVED":
                return 'Đã nhận';
            default:
                return "";
        }
    }
})

angular.module('myApp').filter('DICE_GIFT_TYPE_HISTORY', function () {
    return function (input) {

        switch (input) {
            case "PLAYED":
                return 'Đã chơi';
            case "NEW":
                return 'Lần đầu';
            case "RESET":
                return 'Reset';
            default:
                return "";
        }
    }
})

angular.module('myApp').filter('DICE_GAMER_BANNED', function () {
    return function (input) {

        if (input) { return "Bị khoá" }

        return "";
    }
})

angular.module('myApp').filter('DICE_GAMER_BANNED_CLASS', function () {
    return function (input) {

        if (input) { return "Bị khoá" }

        return "";
    }
})

angular.module('myApp').filter('DRAW_TYPE', function () {
    return function (input) {
        switch (input) {
            case "percent":
                return 'Phần trăm';
            case "amount":
                return 'Số tiền';
            default:
                return "";
        }
    }
})

angular.module('myApp').filter('PAYMENT_METHOD', function () {
    return function (input) {
        switch (input) {
            case "atm":
              return 'ATM';
            case "transfer":
                return "Chuyển khoản";
            case "in_cash":
            case "cash":
              return 'Tiền mặt';
            case "visa/master":
              return 'Visa/Master';
            default:
              return "";
          }
    }
})

angular.module('myApp').filter('BOOKING_STATUS', function () {
    return function (input) {
        switch (input) {
            case "new":
              return 'Mới';
            case "called":
                return "Đã gọi";
            case "expired":
              return 'Hết hạn';
            case "cancel":
              return 'Huỷ bỏ';
            default:
              return "";
          }
    }
})

angular.module('myApp').filter('BLOCK_TYPE', function () {
    return function (input) {
        switch (input) {
            case "normal":
              return 'Thường';
            case "custom":
                return "Tự chọn";
            default:
              return "";
          }
    }
})

angular.module('myApp').filter('INVOICE_STATUS', function () {
    return function (input) {
        switch (input) {
            case "cancel":
                return "Huỷ bỏ";
            case "paid":
                return "Đã trả";
            case "new":
                return "Mới";
            default:
                return "";
        }
    }
})


