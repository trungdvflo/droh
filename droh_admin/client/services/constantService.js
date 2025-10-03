angular.module("myApp").factory("constant", function() {
  return {
    PREFIX_SERVER_URL: "https://dev-mobile.droh.co/droh-api", //https://dev-mobile.droh.co/droh-api
    PREFIX_SERVER_REPORT: "http://localhost:3300", //"https://dev-mobile.onehealth.vn:3300"
    PAYMENT_SERVER_URL: "https://dev-mobile.onehealth.vn/payment",
    // PREFIX_HIS_URL: "https://api.onehealth.vn",
    PREFIX_ROOT_SERVER: "https://dev-mobile.droh.co",
    perpage: 25,
    FORMAT_DATE_TIME: "dd/MM/yyyy hh:mm",
    FORMAT_DATE: "dd/MM/yyyy",
    FORMAT_DATE_DAY_UPPERCASE: "DD/MM/YYYY",
    FORMAT_DATE_MONTH_UPPERCASE: "MM/DD/YYYY",
    FORMAT_DATE_YEAR_UPPERCASE: "YYYY/MM/DD",
    TIME_CLEAR_PHONE_RECHAGRE: 30000,
    TIME_REFESH_DATA : 60000,
    TIME_ALERT_WANING : 900000,
    TIME_ALERT : -300000,
    PROVIDER_FILTER: [
      {
        name: "Tất cả",
        key: ""
      },
      {
        name: "Minh Tú",
        key: "minh_tu"
      },
      {
        name: "FIBO",
        key: "fibo"
      },
      {
        name: "VIET GUYS",
        key: "vietguys"
      }
    ],
    STATUS_SMS_FILTER: [
      {
        name: "Tất cả",
        key: ""
      },
      {
        name: "Thành công",
        key: "sent"
      },
      {
        name: "Thất bại",
        key: "fail"
      },
      {
        name: "Không gửi",
        key: "not_sent"
      },
      {
        name: "Không gửi được",
        key: "unsent"
      }
    ],
    VOICE_OTP_STATUS_FILTER: [
      {
        name: "Tất cả",
        key: ""
      },
      {
        name: "Đã tạo",
        key: "create"
      },
      {
        name: "Thành công",
        key: "sent"
      },
      {
        name: "Thất bại",
        key: "fail"
      }
    ],
    COD_HIS_TYPE: [
      {
        value: "all",
        key: "Tất cả"
      },
      {
        key: "Thu hộ ngoại trú",
        value: "his_thuho_ngoaitru"
      },
      {
        key: "Tạm ứng nội trú",
        value: "his_tamung_noitru"
      },
      {
        key: "Hoàn tiền từ bệnh viện",
        value: "refund_from_his"
      },
      {
        value: "refund_his_tamung_noitru",
        key: "Hoàn tiền tạm ứng nội trú"
      },
      {
        value: "refund_his_thuho_ngoaitru",
        key: "Hoàn tiền thu hộ ngoại trú"
      }
    ],
    COD_PRESCRIPTION_TYPE: [
      {
        value: "all",
        key: "Tất cả"
      },
      {
        key: "Thu hộ toa thuốc",
        value: "his_thuho_toathuoc"
      },
      {
        key: "Hoàn tiền thu hộ toa thuốc",
        value: "refund_his_thuho_toathuoc"
      }
    ],
    SOURCE: [
      {
        text: "Tất cả",
        key: "all"
      },
      {
        text: "Ung Bướu",
        key: "ung_buou"
      },
      {
        text: "Hồng Đức",
        key: "hong_duc"
      },
      {
        text: "Nhi Đồng",
        key: "nhi_dong"
      }
    ],
    PAYMENT_TYPE: [
      {
        text: "Tất cả",
        key: "all"
      },
      {
        text: "Thanh toán",
        key: "payment"
      },
      {
        text: "Hoàn tiền",
        key: "refund"
      }
    ],
    THUHO_SOURCE: [
      {
        value: "Tất cả",
        key: "all"
      },
      {
        value: "Dr Khoa",
        key: "dr_khoa"
      },
      {
        value: "Hồng Đức",
        key: "hong_duc"
      }
    ],
    OUT_HOSPITAL : [
      {
        value: "",
        key: "Tất cả"
      },
      {
        key: "Thanh toán xuất viện",
        value: "his_thanhtoan_xuatvien"
      },
      {
        key: "Trả tiền xuất viện",
        value: "his_tratien_xuatvien"
      }
    ],
    COD_REFUND_LIST: [
      "refund_from_his",
      "refund_his_tamung_noitru",
      "refund_his_thuho_ngoaitru"
    ],
    COD_PAYMENT_LIST: [
      "his_thuho_ngoaitru",
      "his_tamung_noitru"
    ],
    HIS_TYPE: [
      "his_thuho_ngoaitru",
      "his_tamung_noitru",
      "refund_from_his",
      "refund_his_tamung_noitru",
      "refund_his_thuho_ngoaitru"
    ],
    PRESCRIPTION_TYPE: [
      "his_thuho_toathuoc",
      "refund_his_thuho_toathuoc",
      "refund_other"
    ],
    INVOICE_TYPE: function(invoiceType) {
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
        case "his_thuho_toathuoc":
          return "Thu hộ toa thuốc";
        case "refund_his_thuho_toathuoc":
          return "Hoàn tiền thu hộ toa thuốc";
        case "refund_his_tamung_noitru":
          return "Hoàn tiền tạm ứng nội trú";
        case "refund_his_thuho_ngoaitru":
          return "Hoàn tiền tạm ứng ngoại trú";
        default:
          return "";
      }
    },
    ACCOUNTING_TYPE(accoutingType) {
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
    ORDER_STATUS(input) {
      switch (input) {
        case "draft":
          return "Chờ xác nhận";
        case "staff_called": //status =1
          return "Đã liên hệ";
        case "wait_regis":
          return "Chờ ĐK";
        case "registed":
          return "Đã ĐK";
        case "cancel":
          return "Hủy";
        default:
          return "";
      }
    },
    TEMPLATE_COD_EXPORT_NAME(input) {
      switch (input) {
        case "expenditure":
          return "EXPENDITURE_PDF";
        case "accreditative_mb_bank":
          return "ACCREDISTATIVE_MB_PDF";
        case "accreditative_vcb_bank":
          return "ACCREDITATIVE_VCB_PDF";
      }
    }
  };
});
