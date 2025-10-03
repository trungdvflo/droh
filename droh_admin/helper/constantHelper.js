let constant = {
    TEMPLATE_PAGE_404: "/views/Page404.html",
    TEMPLATE_PAGE_ERROR: "./views/PageExportFail.html",
    INVOICE_LIST_TYPE: function (type = 'ALL') {
        const listType = {
            CASH_IN: ["napas", "one_pay", "top-up", "oh_card", "epay_bank", "nganluong", "onepay_atm", "onepay_visa"],
            REFUND: ["refund_prescription", "refund_appointment", "refund_paraclinical", "refund_service", "refund_other", "refund_schedule_appointment", "refund_from_his"],
            COD_HIS_PAYMENT_LIST: ["his_thuho_ngoaitru", "his_tamung_noitru"],
            TAKE_BLOOD:["service", "refund_service"],
            COD_HIS_LIST: ["his_thuho_ngoaitru", "his_tamung_noitru", "refund_from_his", "refund_his_tamung_noitru", "refund_his_thuho_ngoaitru"],
            COD_PRESCIPTION_LIST: ["his_thuho_toathuoc", "refund_his_thuho_toathuoc","refund_other"],
            ALL: ["prescription", "paraclinical", "service", "promotion", "call_his", "chat", "appointment", "napas", "one_pay", "top-up", "oh_card", "epay_bank", "nganluong", "oh_foundation", "schedule_appointment", "debit", "onepay_atm", "onepay_visa", "his_thuho_ngoaitru", "his_tamung_noitru"],
            COD_PAYMENT:["his_thuho_ngoaitru", "his_tamung_noitru"]
        }
        return listType[type];
    },
    INVOICE_TYPE_TAKE_BLOOD : "service",
    INVOICE_TYPE_VI: function (input) {
        switch (input) {
            case 'prescription':
                return 'Toa thuốc';
            case 'paraclinical':
                return 'Cận lâm sàn';
            case 'service':
                return 'Dịch vụ';
            case 'appointment':
                return 'Lịch khám';
            case 'chat':
                return 'Chat';
            case 'call_his':
                return 'Gọi thoại';
            case 'top-up':
                return 'Top up';
            case 'one_pay':
                return 'Nạp thẻ cào';
            case 'napas':
                return 'Nạp thẻ ATM/Visa';
            case 'oh_card':
                return 'Nạp OH Card';
            case 'epay_bank':
                return 'Nạp thẻ Epay';
            case 'nganluong':
                return 'Nạp thẻ bằng tài khoản Ngân lượng';
            case 'oh_foundation':
                return 'Nạp thẻ DR.OH';
            case 'schedule_appointment':
                return 'đặt lịch khám bệnh viện';
            case 'refund_schedule_appointment':
                return 'Hoàn tiền đặt lịch khám bệnh viện';
            case 'refund_prescription':
                return 'Hoàn tiền toa thuốc';
            case 'refund_paraclinical':
                return 'Hoàn tiền cận lâm sàn';
            case 'refund_service':
                return 'Hoàn tiền dịch vụ';
            case 'refund_appointment':
                return 'Hoàn tiền lich khám';
            case 'refund_other':
                return 'Hoàn tiền khác';
            case 'lixi':
                return 'Lì xì';
            case 'debit':
                return 'Thu hồi điểm';
            case 'promotion':
                return 'Khuyến mãi';
            case 'his_thuho_ngoaitru':
                return 'Thu hộ ngoại trú';
            case 'his_tamung_noitru':
                return 'Tạm ứng nội trú';
            case 'refund_from_his':
                return 'Hoàn tiền từ his';
            case 'onepay_atm':
                return 'Onepay Atm';
            case 'onepay_visa':
                return 'Onepay Visa';
            case 'his_thuho_toathuoc':
                return 'Thu hộ toa thuốc';
            case 'refund_his_thuho_toathuoc':
                return 'Hoàn tiền thu hộ toa thuốc';
            case "refund_his_tamung_noitru":
                return 'Hoàn tiền tạm ứng nội trú';
            case "refund_his_thuho_ngoaitru":
                return 'Hoàn tiền tạm ứng ngsoại trú';
            default:
                return '';
        }
    },
    ACCOUNTING_TYPE_VI: function (input) {
        switch (input) {
            case "revenue":
                return "Thu";
            case "expenditure":
                return "Chi";
            case "accreditative_mb_bank":
                return "Uỷ nhiệm chi MB bank";
            case "accreditative_vcb_bank":
                return "Uỷ nhiệm chi Vietcom bank";
            default:
                return "";
        }
    },
    PROVIDER_VI: function (input) {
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
    },
    PAYMENT_TYPE_VI: function (input) {
        switch (input) {
            case "postpaid":
                return "Trả sau (Tiền mặt)";
            case "prepay":
                return "Trả trước (Qua App)";
            default:
                return "";
        }
    },
    VOUCE_OTP_STATUS: function (input) {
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
    },
    ProviderNetwork: function (input) {
        switch (input) {
            case 'mobifone':
                return 'Mobifone';
            case 'viettel':
                return 'Viettel';
            case 'unsent':
                return 'Không gửi được';
            case 'vnm':
                return 'VN mobile';
            default:
                return '';
        }
    },
    AppointSource: function (input) {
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
    }
}

module.exports = constant;