const Request = require('request');
const Constant = require('../../../contants');

const createRequest = (inputEndpoint, method, body = {}, inputHeaders = {}) => {
  return new Promise((resolve, reject) => {
    const urlIsValid = inputEndpoint && typeof inputEndpoint === 'string' && inputEndpoint !== '';
    const methodIsValid =
      method &&
      typeof method === 'string' &&
      method !== '' &&
      ['get', 'post', 'put', 'patch', 'delete'].includes(method.toLowerCase());
    if (!urlIsValid || !methodIsValid) {
      return reject('Url or method is invalid !');
    }
    const headers = Object.assign(
      {
        Authorization: `Basic ${Constant.HIS_AUTH}`,
        appKey: Constant.HIS_TOKEN
      },
      inputHeaders
    );
    let hisUrl = Constant.HIS_DEV;
    if (process.env.ENV === 'production') {
      hisUrl = Constant.HIS_LIVE;
    }
    // console.log({
    //   url: `${hisUrl}${inputEndpoint}`,
    //   method,
    //   headers,
    //   body,
    //   json: true
    // });
    return Request(
      {
        url: `${hisUrl}${inputEndpoint}`,
        method,
        headers,
        body,
        json: true
      },
      (error, res, body) => {
        if (error) {
          return reject(error);
        }
        resolve(body);
      }
    );
  });
};

const emrClasses = [
  {
    key: 'OutGeneralEmr', // ID: 1
    value: 'Tổng quát'
  },
  {
    key: 'OutEyesEmr', // ID: 13
    value: 'Mắt'
  },
  {
    key: 'OutRangHamMatEmr', // ID: 12
    value: 'Răng Hàm Mặt'
  },
  {
    key: 'OutTaiMuiHongEmr', // ID: 11
    value: 'Tai Mũi Họng'
  }
];

const _resDataTemplate = {
  hoi_benh: {},
  kham_benh: {},
  tong_ket: {}
};

const _isNormal = (normalField, symptomField) => (normalField === 'yes' ? 'Bình thường' : symptomField);

const _getObjectDataOrNull = (rootObj, objKey) => {
  return rootObj && typeof rootObj === 'object' && (rootObj[objKey] !== null || rootObj[objKey] !== undefined)
    ? rootObj[objKey]
    : null;
};

const _getDateFromObject = (rootObj, objKey) => {
  const invalidHisFormats = ['0000-00-00'];
  return rootObj &&
    typeof rootObj === 'object' &&
    (rootObj[objKey] !== null || rootObj[objKey] !== undefined) &&
    !invalidHisFormats.includes(rootObj[objKey])
    ? rootObj[objKey]
    : null;
};

const _dataWithTitle = (title, value) => ({
  title,
  value
});

const _getIcdListValue = rawListIcd => {
  if (!(rawListIcd instanceof Array) || rawListIcd.length < 1) {
    return {};
  }
  return rawListIcd.reduce((result, currentItem, index) => {
    if (index === 0) {
      result['so_bo'] = _dataWithTitle('Chẩn đoán sơ bộ', {
        code: _dataWithTitle('Mã ICD', _getObjectDataOrNull(currentItem, 'code')),
        name: _dataWithTitle('Tên ICD', _getObjectDataOrNull(currentItem, 'name'))
      });
    } else {
      result[`icd_kem_theo_${index}`] = _dataWithTitle('ICD kèm theo', {
        code: _dataWithTitle('Mã ICD', _getObjectDataOrNull(currentItem, 'code')),
        name: _dataWithTitle('Tên ICD', _getObjectDataOrNull(currentItem, 'name'))
      });
    }
    return result;
  }, {});
};

const _getChiDinhValue = (objData1, huongdieutriKey = 'huongdieutri') => {
  if (!objData1 || !objData1[huongdieutriKey] || !objData1[huongdieutriKey]['name']) {
    return '';
  }
  return objData1[huongdieutriKey]['name'];
};

const _getHuyetApValue = objData => {
  if (
    objData['huyet_ap_top'] &&
    objData['huyet_ap_top'] !== '' &&
    objData['huyet_ap_bottom'] &&
    objData['huyet_ap_bottom'] !== ''
  ) {
    return `${objData['huyet_ap_top']}/${objData['huyet_ap_bottom']}`;
  }
  return _getObjectDataOrNull(objData, 'huyet_ap');
};

const _getHoiBenhData = (objData, classType) => {
  const result = {
    bac_si: _dataWithTitle('Bác sĩ', _getObjectDataOrNull(objData, 'name')),
    cn_moi_nhat: _dataWithTitle('CN mới nhất', _getObjectDataOrNull(objData, 'encounter_date')),
    ly_do: _dataWithTitle('Lý do', _getObjectDataOrNull(objData, 'ly_do')),
    benh_su: _dataWithTitle('Bệnh sử', _getObjectDataOrNull(objData, 'quytrinh_benhly')),
    ts_ban_than: _dataWithTitle('Tiền sử bản thân', _getObjectDataOrNull(objData, 'tiensu_banthan')),
    ts_gia_dinh: _dataWithTitle('Tiền sử gia đình', _getObjectDataOrNull(objData, 'tiensu_giadinh')),
    ghi_chu: _dataWithTitle('Ghi chú', _getObjectDataOrNull(objData, 'note'))
  };
  switch (classType) {
    case 'OutGeneralEmr': {
      result['ly_do'] = _dataWithTitle('Lý do', _getObjectDataOrNull(objData, 'cause_exam'));
      result['benh_su'] = _dataWithTitle('Bệnh sử', _getObjectDataOrNull(objData, 'benh_su'));
      break;
    }
    case 'OutEyesEmr': {
      result['ly_do'] = _dataWithTitle(
        'Lý do',
        _getObjectDataOrNull(objData, 'cause_exam') || _getObjectDataOrNull(objData, 'ly_do')
      );
      result['benh_su'] = _dataWithTitle(
        'Bệnh sử',
        _getObjectDataOrNull(objData, 'benh_su') || _getObjectDataOrNull(objData, 'quytrinh_benhly')
      );
      delete result['ghi_chu'];
      break;
    }
    case 'OutRangHamMatEmr': {
      result['ly_do'] = _dataWithTitle('Lý do', _getObjectDataOrNull(objData, 'cause_exam'));
      result['benh_su'] = _dataWithTitle('Bệnh sử', _getObjectDataOrNull(objData, 'benh_su'));
      break;
    }
    case 'OutTaiMuiHongEmr': {
      result['ly_do'] = _dataWithTitle('Lý do', _getObjectDataOrNull(objData, 'cause_exam'));
      result['benh_su'] = _dataWithTitle('Bệnh sử', _getObjectDataOrNull(objData, 'benh_su'));
      break;
    }
  }
  return result;
};

const _getKhamBenhData = (objData, classType) => {
  const result = {
    mach: _dataWithTitle('Mạch', _getObjectDataOrNull(objData, 'mach')),
    huyet_ap: _dataWithTitle('Huyết áp', _getHuyetApValue(objData)),
    nhiet_do: _dataWithTitle('Nhiệt độ', _getObjectDataOrNull(objData, 'nhiet_do')),
    can_nang: _dataWithTitle('Cân nặng', _getObjectDataOrNull(objData, 'can_nang')),
    chieu_cao: _dataWithTitle('Chiều cao', _getObjectDataOrNull(objData, 'chieu_cao')),
    nhip_tho: _dataWithTitle('Nhịp thở', _getObjectDataOrNull(objData, 'nhip_tho')),
    toan_than: _dataWithTitle(
      'Toàn thân',
      _getObjectDataOrNull(objData, 'toan_than') || _getObjectDataOrNull(objData, 'kham_toanthan')
    ),
    tong_quat: null,
    mat: null,
    rang_ham_mat: null,
    tai_mui_hong: null
  };
  switch (classType) {
    case 'OutGeneralEmr': {
      // result['huyet_ap'] = _dataWithTitle('Huyết áp', _getObjectDataOrNull(objData, 'huyet_ap'));
      result['tong_quat'] = {};
      result['tong_quat'] = {
        tim_mach: _dataWithTitle(
          'Tim mạch',
          _isNormal(
            _getObjectDataOrNull(objData, 'timmach_normal'),
            _getObjectDataOrNull(objData, 'timmach_symptom')
              ? _getObjectDataOrNull(objData, 'timmach_symptom')
              : 'Không bình thường'
          )
        ),
        ho_hap: _dataWithTitle(
          'Hô hấp',
          _isNormal(
            _getObjectDataOrNull(objData, 'hohap_normal'),
            _getObjectDataOrNull(objData, 'hohap_symptom')
              ? _getObjectDataOrNull(objData, 'hohap_symptom')
              : 'Không bình thường'
          )
        ),
        tieu_hoa: _dataWithTitle(
          'Tiêu hoá',
          _isNormal(
            _getObjectDataOrNull(objData, 'tieuhoa_normal'),
            _getObjectDataOrNull(objData, 'tieuhoa_symptom')
              ? _getObjectDataOrNull(objData, 'tieuhoa_symptom')
              : 'Không bình thường'
          )
        ),
        than_kinh: _dataWithTitle(
          'Thần kinh',
          _isNormal(
            _getObjectDataOrNull(objData, 'thankinh_normal'),
            _getObjectDataOrNull(objData, 'thankinh_symptom')
              ? _getObjectDataOrNull(objData, 'thankinh_symptom')
              : 'Không bình thường'
          )
        ),
        co_quan_khac: _dataWithTitle(
          'Cơ quan khác',
          _isNormal(
            _getObjectDataOrNull(objData, 'coquankhac_normal'),
            _getObjectDataOrNull(objData, 'coquankhac_symptom')
              ? _getObjectDataOrNull(objData, 'coquankhac_symptom')
              : 'Không bình thường'
          )
        ),
        chuan_doan: _dataWithTitle('Chuẩn đoán', {
          so_bo: _dataWithTitle('Sơ bộ', _getObjectDataOrNull(objData, 'diagnosis')),
          dt_ngoai_tru_from: _dataWithTitle(
            'Điều trị ngoại trú từ ngày',
            _getDateFromObject(objData, 'treatment_from_date')
          ),
          dt_ngoai_tru_to: _dataWithTitle(
            'Điều trị ngoại trú tới ngày',
            _getDateFromObject(objData, 'treatment_to_date')
          ),
          da_xu_ly: _dataWithTitle('Đã xử lý', _getObjectDataOrNull(objData, 'xu_ly_kham_benh'))
        })
      };
      break;
    }
    case 'OutEyesEmr': {
      delete result['chieu_cao'];
      result['mat'] = {};
      result['mat'] = {
        thi_luc_khong_kinh: _dataWithTitle('Thị lực không kính', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'thiluc_khongkinh_mattrai')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'thiluc_khongkinh_matphai'))
        }),
        nhan_ap_vao_vien: _dataWithTitle('Nhãn áp vào viện', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'nhanap_vaovien_mattrai')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'nhanap_vaovien_matphai'))
        }),
        vao_vien_co_kinh: _dataWithTitle('Vào viện có kính', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'vaovien_cokinh_mattrai')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'vaovien_cokinh_matphai'))
        }),
        thi_truong_vao_vien: _dataWithTitle('Thị trường vào viện', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'thitruong_vaovien_mattrai')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'thitruong_vaovien_matphai'))
        }),
        le_dao: _dataWithTitle('Lệ đạo', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'mattrai_ledao')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'matphai_ledao'))
        }),
        mi_mat: _dataWithTitle('Mí mắt', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'mattrai_mimat')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'matphai_mimat'))
        }),
        ket_mac: _dataWithTitle('Kết mạc', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'mattrai_ketmac')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'matphai_ketmac'))
        }),
        mat_hot: _dataWithTitle('Tình hình mắt hột', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'mattrai_mathot')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'matphai_mathot'))
        }),
        giac_mac: _dataWithTitle('Giác mạc', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'mattrai_giacmac')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'matphai_giacmac'))
        }),
        cung_mac: _dataWithTitle('Củng mạc', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'mattrai_cungmac')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'matphai_cungmac'))
        }),
        tien_phong: _dataWithTitle('Tiền phong', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'mattrai_tienphong')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'matphai_tienphong'))
        }),
        mong_mat: _dataWithTitle('Mống mắt', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'mattrai_mongmat')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'matphai_mongmat'))
        }),
        dong_tu: _dataWithTitle('Đồng tử phản xạ', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'mattrai_dongtu_phanxa')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'matphai_dongtu_phanxa'))
        }),
        thuy_tinh_the: _dataWithTitle('Thuỷ tinh thể', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'mattrai_thuytinhthe')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'matphai_thuytinhthe'))
        }),
        thuy_tinh_dich: _dataWithTitle('Thuỷ tinh dịch', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'mattrai_thuytinhdich')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'matphai_thuytinhdich'))
        }),
        soi_anh_dong_tu: _dataWithTitle('Soi ảnh đồng tử', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'mattrai_soianh_dongtu')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'matphai_soianh_dongtu'))
        }),
        tinh_hinh_nhan_cau: _dataWithTitle('Tình hình nhãn cầu', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'mattrai_tinhhinh_nhancau')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'matphai_tinhhinh_nhancau'))
        }),
        ho_mat: _dataWithTitle('Hố mắt', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'mattrai_homat')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'matphai_homat'))
        }),
        day_mat: _dataWithTitle('Đáy mắt', {
          trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData, 'mattrai_daymat')),
          phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData, 'matphai_daymat'))
        }),
        chuan_doan: _dataWithTitle('Chuẩn đoán', {
          ..._getIcdListValue(objData['list_icd']),
          xn_de_nghi: _dataWithTitle('XN đề nghị', _getObjectDataOrNull(objData, 'xetnghiem')),
          chi_dinh: _dataWithTitle('Chỉ định', _getChiDinhValue(objData))
        })
      };
      break;
    }
    case 'OutRangHamMatEmr': {
      result['rang_ham_mat'] = {};
      result['rang_ham_mat'] = {
        benh_chuyen_khoa: _dataWithTitle('Bệnh chuyên khoa', _getObjectDataOrNull(objData, 'benh_chuyen_khoa')),
        tom_tat_benh: _dataWithTitle('Tóm tắt bệnh', _getObjectDataOrNull(objData, 'tom_tat_benh_an')),
        chuan_doan: _dataWithTitle('Chuẩn đoán', _getObjectDataOrNull(objData, 'diagnosis')),
        xu_ly_tuyen_duoi: _dataWithTitle('Xử lý tuyến dưới', _getObjectDataOrNull(objData, 'xu_ly_tuyen_duoi')),
        dt_ngoai_tru_from: _dataWithTitle('ĐT ngoại trú từ', _getObjectDataOrNull(objData, 'treatment_from_date')),
        dt_ngoai_tru_to: _dataWithTitle('ĐT ngoại trú đến', _getObjectDataOrNull(objData, 'treatment_to_date'))
      };
      break;
    }
    case 'OutTaiMuiHongEmr': {
      result['tai_mui_hong'] = {};
      result['tai_mui_hong'] = {
        mang_nhi: _dataWithTitle('Màng nhĩ', {
          trai: _dataWithTitle(
            'Trái',
            _isNormal(
              _getObjectDataOrNull(objData, 'mangnhitrai_normal'),
              _getObjectDataOrNull(objData, 'mangnhitrai_symptom')
            )
          ),
          phai: _dataWithTitle(
            'Phải',
            _isNormal(
              _getObjectDataOrNull(objData, 'mangnhiphai_normal'),
              _getObjectDataOrNull(objData, 'mangnhiphai_symptom')
            )
          )
        }),
        mui: _dataWithTitle('Mũi', {
          truoc: _dataWithTitle(
            'Trước',
            _isNormal(
              _getObjectDataOrNull(objData, 'muitruoc_normal'),
              _getObjectDataOrNull(objData, 'muitruoc_symptom')
            )
          ),
          sau: _dataWithTitle(
            'Sau',
            _isNormal(_getObjectDataOrNull(objData, 'muisau_normal'), _getObjectDataOrNull(objData, 'muisau_symptom'))
          )
        }),
        thanh_quan: _dataWithTitle(
          'Thanh quản',
          _isNormal(
            _getObjectDataOrNull(objData, 'thanhquan_normal'),
            _getObjectDataOrNull(objData, 'thanhquan_symptom')
          )
        ),
        hong: _dataWithTitle(
          'Họng',
          _isNormal(_getObjectDataOrNull(objData, 'hong_normal'), _getObjectDataOrNull(objData, 'hong_symptom'))
        ),
        co_nghieng: _dataWithTitle('Cổ nghiêng', {
          trai: _dataWithTitle(
            'Trái',
            _isNormal(
              _getObjectDataOrNull(objData, 'conghiengtrai_normal'),
              _getObjectDataOrNull(objData, 'conghiengtrai_symptom')
            )
          ),
          phai: _dataWithTitle(
            'Phải',
            _isNormal(
              _getObjectDataOrNull(objData, 'conghiengphai_normal'),
              _getObjectDataOrNull(objData, 'conghiengphai_symptom')
            )
          )
        }),
        chuan_doan: _dataWithTitle('Chuẩn đoán', _getObjectDataOrNull(objData, 'diagnosis')),
        xn_de_nghi: _dataWithTitle('XN đề nghị', {
          ten_xn: _dataWithTitle('Tên XN', _getObjectDataOrNull(objData, 'xetnghiem_denghi')),
          xu_tri: _dataWithTitle('Xử trí', _getChiDinhValue(objData))
        }),
        dt_ngoai_tru_from: _dataWithTitle('ĐT ngoại trú từ', _getObjectDataOrNull(objData, 'treatment_from_date')),
        dt_ngoai_tru_to: _dataWithTitle('ĐT ngoại trú đến', _getObjectDataOrNull(objData, 'treatment_to_date'))
      };
      break;
    }
  }
  return result;
};

const _getTongKetData = (objData1, objData2, classType, objData4) => {
  const result = {
    tt_tong_hop: _dataWithTitle('Thông tin tổng hợp', {
      x_quang: _dataWithTitle(
        'X-quang',
        _getObjectDataOrNull(objData1, 'x_quang') || _getObjectDataOrNull(objData2, 'x_quang')
      ),
      scan: _dataWithTitle(
        'Scan',
        _getObjectDataOrNull(objData1, 'ct_scanner') || _getObjectDataOrNull(objData2, 'ct_scanner')
      ),
      sieu_am: _dataWithTitle(
        'Siêu âm',
        _getObjectDataOrNull(objData1, 'sieu_am') || _getObjectDataOrNull(objData2, 'sieu_am')
      ),
      xet_nghiem: _dataWithTitle(
        'Xét nghiệm',
        _getObjectDataOrNull(objData1, 'xet_nghiem') || _getObjectDataOrNull(objData2, 'xet_nghiem')
      ),
      khac_ten_loai: _dataWithTitle(
        'Khác - Tên loại',
        _getObjectDataOrNull(objData1, 'khac_text') || _getObjectDataOrNull(objData2, 'khac_text')
      ),
      khac_so_to: _dataWithTitle(
        'Khác - Số tờ',
        _getObjectDataOrNull(objData1, 'khac') || _getObjectDataOrNull(objData2, 'khac_value')
      ),
      toan_bo_hs: _dataWithTitle(
        'Toàn bộ hồ sơ',
        _getObjectDataOrNull(objData1, 'toan_bo_ho_so') || _getObjectDataOrNull(objData2, 'toan_bo_ho_so')
      ),
      nguoi_giao_hs: _dataWithTitle(
        'Người giao hồ sơ',
        _getObjectDataOrNull(objData1, 'nguoi_giao_ho_so') || _getObjectDataOrNull(objData2, 'nguoi_giao_ho_so')
      ),
      nguoi_nhan_hs: _dataWithTitle(
        'Người nhận hồ sơ',
        _getObjectDataOrNull(objData1, 'nguoi_nhan_ho_so') || _getObjectDataOrNull(objData2, 'nguoi_nhan_ho_so')
      )
    }),
    tong_quat: null,
    mat: null,
    rang_ham_mat: null,
    tai_mui_hong: null
  };
  switch (classType) {
    case 'OutGeneralEmr': {
      result['tong_quat'] = {};
      result['tong_quat'] = {
        chuan_doan: _dataWithTitle('Chuẩn đoán', {
          benh_chinh: _dataWithTitle(
            'Bệnh chính',
            objData1['list_icd'] instanceof Array && objData1['list_icd'][0] && objData1['list_icd'][0]['name']
              ? objData1['list_icd'][0]['name']
              : ''
          )
        }),
        xn_de_nghi: _dataWithTitle('XN đề nghị', {
          ten_xn: _dataWithTitle('Tên xét nghiệm', _getObjectDataOrNull(objData1, 'xetnghiem_denghi')),
          xu_tri: _dataWithTitle('Xử trí', _getChiDinhValue(objData1))
        }),
        tom_tat: _dataWithTitle('Tóm tắt', {
          lam_sang: _dataWithTitle('Lâm sàng', _getObjectDataOrNull(objData1, 'tong_ket_benh_ly_va_lam_sang')),
          kq_can_lam_sang: _dataWithTitle('KQ cận lâm sàng', _getObjectDataOrNull(objData1, 'tong_ket_can_lam_sang')),
          pp_dieu_tri: _dataWithTitle('PP điều trị', _getObjectDataOrNull(objData1, 'tong_ket_phuong_phap_dieu_tri')),
          tt_ra_vien: _dataWithTitle(
            'Tình trạng ra viện',
            _getObjectDataOrNull(objData1, 'tong_ket_tinh_trang_ra_vien')
          ),
          huong_dieu_tri: _dataWithTitle('Hướng điều trị', _getObjectDataOrNull(objData1, 'tong_ket_huong_dieu_tri'))
        })
      };
      break;
    }
    case 'OutEyesEmr': {
      result['mat'] = {};
      let phauthuatDatas = null;
      if (objData4 instanceof Array && objData4.length) {
        phauthuatDatas = objData4.map(phauthuatItem => {
          return {
            thoi_gian_phau_thuat: _dataWithTitle(
              'Thời gian phẫu thuật',
              _getObjectDataOrNull(phauthuatItem, 'thoi_gian_phau_thuat')
            ),
            pp_phauthuat_vocam: _dataWithTitle(
              'PP phẫu thuật/vô cảm',
              _getObjectDataOrNull(phauthuatItem, 'pp_phauthuat_vocam')
            ),
            phau_thuat_vien: _dataWithTitle('Phẫu thuật viên', _getObjectDataOrNull(phauthuatItem, 'phau_thuat_vien')),
            bac_si_gay_me: _dataWithTitle('Bác sĩ gây mê', _getObjectDataOrNull(phauthuatItem, 'bac_si_gay_me'))
          };
        });
      }
      result['mat'] = {
        chuan_doan: _dataWithTitle('Chuẩn đoán', _getObjectDataOrNull(objData1, 'tong_ket_quytrinh_benhly')),
        pp_dieu_tri: _dataWithTitle('PP điều trị', _getObjectDataOrNull(objData1, 'tong_ket_phuong_phap_dt')),
        dt_ngoai_tru_from: _dataWithTitle('ĐT ngoại trú từ', _getObjectDataOrNull(objData1, 'dieutri_ngoaitru_from')),
        dt_ngoai_tru_to: _dataWithTitle('ĐT ngoại trú đến', _getObjectDataOrNull(objData1, 'dieutri_ngoaitru_to')),
        phau_thuat: _dataWithTitle('Phẫu thuật', phauthuatDatas),
        tinh_trang_ra_vien: _dataWithTitle(
          'Tình trạng người bệnh ra viện',
          _getObjectDataOrNull(objData1, 'tinhtrang_nguoi_ravien')
        ),
        thi_luc_ra_vien: _dataWithTitle('Thị lực ra viện', {
          thi_luc_ra_vien_khong_kinh: _dataWithTitle('Thị lực ra viện không kính', {
            phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData1, 'ttnrv_tlrv_khongkinh_matphai')),
            trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData1, 'ttnrv_tlrv_khongkinh_mattrai'))
          }),
          thi_luc_ra_vien_co_kinh: _dataWithTitle('Thị lực ra viện có kính', {
            phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData1, 'ttnrv_tlrv_cokinh_matphai')),
            trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData1, 'ttnrv_tlrv_cokinh_mattrai'))
          }),
          nhan_ap_ra_vien: _dataWithTitle('Nhãn áp ra viện', {
            phai: _dataWithTitle('Phải', _getObjectDataOrNull(objData1, 'ttnrv_narv_matphai')),
            trai: _dataWithTitle('Trái', _getObjectDataOrNull(objData1, 'ttnrv_narv_mattrai'))
          })
        }),
        huong_dieu_tri_tiep_theo: _dataWithTitle(
          'Hướng điều trị tiếp theo',
          _getObjectDataOrNull(objData1, 'hdtri_che_do_tiep_theo')
        )
      };
      break;
    }
    case 'OutRangHamMatEmr': {
      result['rang_ham_mat'] = {};
      result['rang_ham_mat'] = {
        benh_ly: _dataWithTitle('Bệnh lý', _getObjectDataOrNull(objData1, 'tong_ket_benh_ly_va_lam_sang')),
        ket_qua: _dataWithTitle('Kết quả cận lâm sàng', _getObjectDataOrNull(objData1, 'tong_ket_can_lam_sang')),
        pp_dieu_tri: _dataWithTitle('PP điều trị', _getObjectDataOrNull(objData1, 'tong_ket_phuong_phap_dieu_tri')),
        tinh_trang_ra_vien: _dataWithTitle(
          'Tình trạng ra viện',
          _getObjectDataOrNull(objData1, 'tong_ket_tinh_trang_ra_vien')
        ),
        huong_dieu_tri: _dataWithTitle('Hướng điều trị', _getObjectDataOrNull(objData1, 'tong_ket_huong_dieu_tri')),
        chuan_doan_ra_vien: _dataWithTitle('Chuẩn đoán ra viện', {
          ..._getIcdListValue(objData1['list_icd'])
        }),
        xn_de_nghi: _dataWithTitle('XN đề nghị', {
          ten_xn: _dataWithTitle('Tên xét nghiệm', _getObjectDataOrNull(objData1, 'xetnghiem_denghi')),
          xu_tri: _dataWithTitle('Xử trí', _getChiDinhValue(objData1))
        })
      };
      break;
    }
    case 'OutTaiMuiHongEmr': {
      result['tai_mui_hong'] = {};
      result['tai_mui_hong'] = {
        tt_toan_than: _dataWithTitle('Tình trạng toàn thân', {
          benh_ly: _dataWithTitle('Bệnh lý', _getObjectDataOrNull(objData1, 'tong_ket_benh_ly_va_lam_sang')),
          kq_can_lam_san: _dataWithTitle('KQ cận lâm sàn', _getObjectDataOrNull(objData1, 'tong_ket_can_lam_sang'))
        }),
        tt_tai_cho: _dataWithTitle('Tình trạng tại chỗ', _getObjectDataOrNull(objData1, 'tinh_trang_tai_cho')),
        chuan_doan_ra_vien: _dataWithTitle('Chuẩn đoán ra viện', {
          ma_icd: _dataWithTitle(
            'Mã ICD',
            objData1['list_icd'] instanceof Array && objData1['list_icd'].length > 0
              ? objData1['list_icd'][0]['code']
              : ''
          ),
          ten_icd: _dataWithTitle(
            'Tên ICD',
            objData1['list_icd'] instanceof Array && objData1['list_icd'].length > 0
              ? objData1['list_icd'][0]['name']
              : ''
          )
        }),
        tl_benh: _dataWithTitle('Tiên lượng bệnh', _getObjectDataOrNull(objData1, 'tien_luong_benh')),
        pp_dieu_tri: _dataWithTitle('PP điều trị', _getObjectDataOrNull(objData1, 'tong_ket_phuong_phap_dieu_tri')),
        huong_dieu_tri: _dataWithTitle('Hương điều trị', _getObjectDataOrNull(objData1, 'tong_ket_huong_dieu_tri'))
      };
      break;
    }
  }
  return result;
};

const getResDataByClass = (rawData, classType) => {
  const objData1 = rawData[0][0]; // Data hỏi bệnh
  const objData2 = rawData[1][0]; // Data tổng kết
  const objData3 = rawData[2][0];
  const objData4 = rawData[3] || null; // Mảng của object bác sĩ phẩu thuật theo tửng thời gian cụ thể
  const result = { ..._resDataTemplate };
  result['hoi_benh'] = _getHoiBenhData(objData1, classType);
  result['kham_benh'] = _getKhamBenhData(objData1, classType);
  result['tong_ket'] = _getTongKetData(objData1, objData2, classType, objData4);
  return result;
};

module.exports = {
  emrClasses,
  createRequest,
  getResDataByClass
};
