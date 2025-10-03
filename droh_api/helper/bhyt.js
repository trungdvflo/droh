var request = require('request');
var RequestUitl = require('./request_util');
var Const = {
    GET_TOKEN: "/api/token/take",
    HOST: "http://egw.baohiemxahoi.gov.vn",
    GET_INFO: "/api/egw/NhanLichSuKCB2018",
    USERNAME: "79463_BV",
    //PASSWORD: "ae9e11d09c1dfec61ff5d557486fb085"
    PASSWORD: "f61697ca0c103bb0e8a01dac798e131c"
}

var ERROR_CODE = {
    "000" : "Thẻ còn giá trị sử dụng",
    "001" : "Thẻ do BHXH Bộ Quốc Phòng quản lý, đề nghị kiểm tra thẻ và thông tin giấy tờ tùy thân",
    "002" : "Thẻ do BHXH Bộ Công An quản lý, đề nghị kiểm tra thẻ và thông tin giấy tờ tùy thân",
    "003" : "Thẻ cũ hết giá trị sử dụng nhưng đã được cấp thẻ mới",
    "004" : "Thẻ cũ còn giá trị sử dụng nhưng đã được cấp thẻ mới",
    "010" : "Thẻ hết giá trị sử dụng",
    "051" : "Mã thẻ không đúng",
    "052" : "Mã tỉnh cấp thẻ(kí tự thứ 4,5 của mã thẻ) không đúng",
    "053" : "Mã quyền lợi thẻ(kí tự thứ 3 của mã thẻ) không đúng",
    "050" : "Không thấy thông tin thẻ bhyt",
    "060" : "Thẻ sai họ tên",
    "061" : "Thẻ sai họ tên(đúng kí tự đầu)",
    "070" : "Thẻ sai ngày sinh",
    "100" : "Lỗi khi lấy dữ liệu sổ thẻ",
    "101" : "Lỗi server",
    "110" : "Thẻ đã thu hồi",
    "120" : "Thẻ đã báo giảm",
    "121" : "Thẻ đã báo giảm. Giảm chuyển ngoại tỉnh",
    "122" : "Thẻ đã báo giảm. Giảm chuyển nội tỉnh",
    "123" : "Thẻ đã báo giảm. Thu hồi do tăng lại cùng đơn vị",
    "124" : "Thẻ đã báo giảm. Ngừng tham gia",
    "130" : "Trẻ em không xuất trình thẻ",
    "205" : "Lỗi sai định dạng tham số truyền vào",
    "401" : "Lỗi xác thực tài khoản"
}
module.exports = {
    GetInsuranceInfo : GetInsuranceInfo
}

function convertVietnameseToViEn(content) {
    var str = content;
    str = str.toLowerCase();
    str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
    str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
    str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
    str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
    str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
    str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
    str = str.replace(/đ/g, "d");
    str = str.replace(/!|@|%|\^|\*|\(|\)|\+|\=|\<|\>|\?|\/|,|\.|\:|\;|\'|\"|\&|\#|\[|\]|~|\$|_|`|-|{|}|\||\\/g, " ");
    str = str.replace(/ + /g, " ");
    str = str.trim();
    return str;
}

/**
 * check bhyt action
 * @author: phu
 * @param  { String } hoTen 
 * @param  { String } maSo 
 * @param  { String } ngaySinh 
 */
async function GetInsuranceInfo(data) {
    try {
        if (!data.hoTen || !data.maThe || !data.ngaySinh) {
            return false;
        }
        var getTokenBody = {
            username: Const.USERNAME,
            password: Const.PASSWORD
        }
        // Get Token
        var tokenInfo = await RequestUitl.RequrestPromise({
            url: Const.HOST + Const.GET_TOKEN,
            method: 'POST',
            body: getTokenBody,
            json: true,
        })
        console.log("Get token resp: ", tokenInfo);

        if (!tokenInfo && !tokenInfo.maKetQua != "200")
            return {
                result : false,
                message : "Get Token fail",
            };

        // Request Get info.
        var params = {
            username: Const.USERNAME,
            password: Const.PASSWORD,
            token: tokenInfo.APIKey.access_token,
            id_token: tokenInfo.APIKey.id_token
        }


        data.hoTen = convertVietnameseToViEn(data.hoTen).toUpperCase();

        var insuranceInfo = await RequestUitl.RequrestPromise({
            url: Const.HOST + Const.GET_INFO,
            method: 'POST',
            qs : params,
            body: data,
            json: true,
        })

        if (!insuranceInfo ||  !insuranceInfo.maKetQua  || 
            (insuranceInfo.maKetQua != "004" && insuranceInfo.maKetQua != "000" &&  insuranceInfo.maKetQua != "001" &  insuranceInfo.maKetQua != "002")){
                console.error("Error: ",ERROR_CODE[insuranceInfo.maKetQua]);
                return {
                    result : false,
                    message : ERROR_CODE[insuranceInfo.maKetQua],
                    data_response : insuranceInfo
                };
            }

        return {
            result : true,
            message : "Success",
            data_response : insuranceInfo
        };
    } catch (ex) {
        console.error(ex);
        return {
            result : false,
            message : "ProblemData",
            data_response : {}
        };
    }
}

// GetInsuranceInfo({
// 	maThe : "DN4797916038324",
// 	hoTen : "PHAM HOANG MINH PHU",
// 	ngaySinh : "24/01/1991"
// }).then(resp => { console.log(resp) })
