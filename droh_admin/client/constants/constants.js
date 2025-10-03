angular.module("myApp").factory("constants", function() {
    return {
        PREFIX_SERVER_URL: "https://dev-mobile.onehealth.vn:3000",
        INVOICE_TYPE_SALE_DESCRIPTION: ["sale_prescription", "refund_sale_prescription"],
        METHODS: [{ value: "cash", key: 'Tiền mặt', }, { value: "atm", key: 'ATM', }, { value: "visa/master", key: 'Visa/Master', }],
        FIVE_MINUTES : 300000,
        invoiceType(invoiceType) {
            switch (invoiceType) {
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
                    return "đặt lịch khám bệnh viện";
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
                default:
                    return "";
            }
        },
        accoutingType(accoutingType) {
            switch (accoutingType) {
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
        templateExportName(input) {
            switch (input) {
                case 'expenditure':
                    return 'EXPENDITURE_PDF';
                case 'accreditative_mb_bank':
                    return 'ACCREDITATIVE_MB_PDF';
                case 'accreditative_vcb_bank':
                    return 'ACCREDITATIVE_VCB_PDF';
            }
        },
        cashInSource(input) {
            switch (input) {
            case 'transfer':
                return 'Chuyển khoản';
            case 'in_cash':
            case "cash":
                return 'Tiền mặt';
            case "atm":
                return 'ATM';
            case "visa/master":
                return 'Visa/Master';
            default:
                return 'Không';
            }
        },
    }
});