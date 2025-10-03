const ERR_CODES = {
    ProblemData: {
        name: 'ProblemData',
        status : 500,
        message: 'Problem with data',
        vi_message: 'Có vấn đề với dữ liệu'
    },
    InvalidFormat: {
        name: 'InvalidFormat',
        status : 400,
        message: 'Request invalid format',
        vi_name: 'Không đúng định dạng'
    },
    IdInvalid: {
        name: 'IDInvalid',
        status : 400,
        message: 'ID invalid',
        vi_name: 'ID Không chính xác.'
    },
    ProfileLimit : { 
        name: 'ProfileLimit',
        status : 500, 
        message: 'Profile limit',
        vi_name: 'Vươt quá số lượng profile cho phép.'
    },
    ExistProfile : {
        name : 'ExistProfile',  
        status : 500, 
        message : 'Profile is exsited',
        vi_message : 'Hồ sơ đã tồn tại.'
    },
    UserInvalid : {
        name : 'UserInvalid',
        status : 500, 
        message : 'User invalid',
        vi_message : 'Người dùng không đúng'
    },
    StatusInvalid : {
        name : 'StatusInvalid',
        status : 500, 
        message : 'Status invalid',
        vi_message : 'Trạng thái không đúng'
    },
    ExistUser : {
        name : 'ExistUser',  
        status : 500, 
        message : 'User is exsited',
        vi_message : 'Tài khoản đã tồn tại.'
    },
    NotAllow : {
        name : 'NotAllow',
        status : 500,
        message : 'Not allow action',
        vi_name : 'Hành động không cho phép.'
    },
    HaveProfileNoPatientCode : {
        name : 'HaveProfileNoPatientCode',
        status : 500,
        message : 'Patient Code is required.',
        vi_name : 'Mã bệnh nhân là bắt buộc.'
    },
    ProfileInvalid : { 
        name: 'ProfileInvalid',
        status : 500, 
        message: 'Profile is invalid',
        vi_name: 'Hồ sơ không đúng.'
    },
    CLSInvalid : {
        name : 'CLSInvalid',
        status : 500,
        message : "CLS is invalid.",
        vi_name : "Cận lâm sàn không đúng."
    },
    DataInvalid : {
        name : 'DataInvalid',
        status : 500,
        message : 'Data is invalid',
        vi_name : 'Dữ liệu không đúng'
    },
    MissingData : {
        name : 'MissingData',
        status : 500,
        message : 'Missing Data',
        vi_name : 'Dữ liệu đầu vào không đúng.'
    },
}

module.exports = {
    GetERR(name, lang = 'en',cusMessage ) {
        var errorReturn = {
            name: '',
            message: ''
        }
        
        if (ERR_CODES[name])
            if (lang == 'en')
                errorReturn = {
                    name: ERR_CODES[name].name,
                    message: ERR_CODES[name].message,
                    status : ERR_CODES[name].status
                }
            else
                errorReturn = {
                    name: ERR_CODES[name].name,
                    message: ERR_CODES[name].vi_message,
                    status : ERR_CODES[name].status
                }
        else
            if (lang == 'en')
                errorReturn = {
                    name: 'ProblemData',
                    message: 'Problem with data.',
                    status : 500
                }
            else
                errorReturn = {
                    name: 'ProblemData',
                    message: 'Có vấn đề với dự liệu',
                    status : 500
                }

        if (cusMessage && cusMessage != "")
            errorReturn.message = cusMessage;

        return errorReturn;
    }
}