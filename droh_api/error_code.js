const ERR_CODES = {
  ProblemData: {
    name: "ProblemData",
    status: 400,
    message: "There are some problem. Please try again!",
    vi_message: "Đã có lỗi xữ lý vui lòng thử lại sau"
  },
  InvalidFormat: {
    name: "InvalidFormat",
    status: 400,
    message: "Request invalid format",
    vi_name: "Không đúng định dạng"
  },
  IdInvalid: {
    name: "IDInvalid",
    status: 400,
    message: "ID invalid",
    vi_name: "ID Không chính xác."
  },
  ProfileLimit: {
    name: "ProfileLimit",
    status: 400,
    message: "Profile limit",
    vi_name: "Vươt quá số lượng profile cho phép."
  },
  ExistProfile: {
    name: "ExistProfile",
    status: 400,
    message: "Profile is exsited",
    vi_message: "Hồ sơ đã tồn tại."
  },
  UserInvalid: {
    name: "UserInvalid",
    status: 400,
    message: "User invalid",
    vi_message: "Người dùng không đúng"
  },
  ProfileInvalid: {
    name: "ProfileInvalid",
    status: 400,
    message: "Profile invalid",
    vi_message: "Hồ sơ người dùng không đúng."
  },
  CodeInvalid: {
    name: "CodeInvalid",
    status: 400,
    mesasge: "Code invalid.",
    vi_message: "Mã không đúng hoặc không tồn tại."
  },
  NotEnoughtBalance: {
    name: "NotEnoughtBalance",
    status: 400,
    mesasge: "Not enought balance.",
    vi_message: "Tài khoản không đủ tiền."
  },
  RequireSelectAll: {
    name: "RequireSelectAll",
    status: 400,
    mesasge: "Please select all.",
    vi_message: "Bạn phải chọn tất cả."
  },
  PatientCodeInvalid: {
    name: "PatientCodeInvalid",
    status: 400,
    message: "Patient code invalid.",
    vi_message: "Mã bệnh nhân không đúng."
  },
  SameProfileInfo: {
    name: "SameProfileInfo",
    status: 400,
    mesasge: "Same profile info.",
    vi_message: "Trùng thông tin hồ sơ."
  },
  CanNotRegisted: {
    name: "CanNotRegisted",
    status: 400,
    message: "Can not registed. Please try to registed in other time.",
    vi_message: "Không thể đăng kí.Bạn vui lòng thử lại vào một thời điểm khác."
  },
  InsurranceError: {
    name: "InsurranceError",
    status: 400,
    message: "Insurrance Info invalid.",
    vi_message: "Thông tin bão hiểm không đúngs."
  },
  MotherNameNotFound: {
    name: "MotherNameNotFound",
    status: 400,
    message: "Mother's name is not found !",
    vi_message: "Tên người mẹ không tìm thấy !"
  },
  FeatureIsDeveloping: {
    name: "FeatureIsDeveloping",
    status: 400,
    message: "Feature is developing !",
    vi_message: "Tính năng đang phát triển !"
  },
  UBMaHSNotFound : {
    name : "UBMaHSNotFound",
    status : 400,
    message : 'UB profile code not found.',
    vi_message : 'Không tìm thấy mã hồ sơ Ung Bướu.'
  },
  TokenInvalid : {
    name : "TokenInvalid",
    status : 401,
    message : 'Unauthorized .',
    vi_message : 'Bạn phải chứng thực quyền truy cập.'
  },
  RequestTimeout : {
    name : "RequestTimeout",
    status : 400,
    message : 'Request timeout.',
    vi_message : 'Yều cầu hết hạn.'
  },
  AccountNotFound: {
    name : "AccountNotFound",
    status : 201,
    message : 'Account not found.',
    vi_message : 'Không tìm thấy tài khoản.'
  },
  RequestThirdParyFail : {
    name : "RequestThirdParyFail",
    status : 201,
    message : 'Request third party fail.',
    vi_message : 'Yêu cầu bên thứ ba thất bại.'
  },
  DrugNotFound : {
    name : "DrugNotFound",
    status : 201,
    message : 'Drug not found.',
    vi_message : 'Không tìm thấy thuốc.'
  },
  PatientNotFound: {
    name: "PatientNotFound",
    status: 400,
    message: "Patient not found.",
    vi_message: "Không tìm thấy bệnh nhân."
  },
  PaymentNotSuccess: {
    name: 'PaymentNotSuccess',
    status: 201,
    message: "Payment not sucess.",
    vi_message: "Thanh toán không thành công."
  }
};

module.exports = {
  GetERR(name, lang = "en", cusMessage) {
    try {
      var errorReturn = {
        name: "",
        message: ""
      };

      if (ERR_CODES[name])
        if (lang == "en")
          errorReturn = {
            name: ERR_CODES[name].name,
            message: ERR_CODES[name].mesasge,
            status: ERR_CODES[name].status
          };
        else
          errorReturn = {
            name: ERR_CODES[name].name,
            message: ERR_CODES[name].vi_message ? ERR_CODES[name].vi_message: ERR_CODES[name].vi_name,
            status: ERR_CODES[name].status
          };
      else if (lang == "en")
        errorReturn = {
          name: "ProblemData",
          message: "Problem with data.",
          status: 400
        };
      else
        errorReturn = {
          name: "ProblemData",
          message: "Có vấn đề với dự liệu",
          status: 400
        };
        
      if (cusMessage && cusMessage != "") errorReturn.message = cusMessage;
      return errorReturn;
    } catch (error) {
      console.error(error);
    }
  }
};