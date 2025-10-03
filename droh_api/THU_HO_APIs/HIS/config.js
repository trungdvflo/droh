const examTypes = [
  {
    id: 'laboratory', // value
    key: 1,
    name: 'Xét nghiệm'
  },
  {
    id: 'surgery',
    key: 2,
    name: 'Phẫu thuật'
  },
  {
    id: 'radiology',
    key: 3,
    name: 'Chẩn đoán hình ảnh'
  },
  {
    id: 'service',
    key: 4,
    name: 'Dịch vụ'
  },
  {
    id: 'x_ray',
    key: 5,
    name: 'X-quang'
  },
  {
    id: 'endoscopy',
    key: 6,
    name: 'Nội soi'
  },
  {
    id: 'ultra_sound',
    key: 7,
    name: 'Siêu âm'
  },
  {
    id: 'bed',
    key: 8,
    name: 'Giường'
  },
  {
    id: 'consultation',
    key: 10,
    name: 'Khám'
  },
  {
    id: 'drug',
    key: 11,
    name: 'Thuốc'
  },

  {
    id: 'material',
    key: 12,
    name: 'Vật tư'
  },
  {
    id: 'tdcn_dt',
    key: 13,
    name: 'Điện tim'
  },
  {
    id: 'tdcn_dn',
    key: 9,
    name: 'Điện não'
  },
  {
    id: 'tdcn_tntl',
    key: 14,
    name: 'TN tâm lý'
  },
  {
    id: 'tdcn_lgtl',
    key: 15,
    name: 'Thang LG'
  },
  {
    id: 'ct',
    key: 16,
    name: 'CT'
  },
  {
    id: 'mri',
    key: 17,
    name: 'MRI'
  },
  {
    id: 'dy',
    key: 18,
    name: 'Đông y'
  },
  {
    id: 'vltl',
    key: 19,
    name: 'Vật lý trị liệu'
  },
  {
    id: 'tdcn_dc',
    key: 20,
    name: 'Điện cơ'
  },
  {
    id: 'blood',
    key: 22,
    name: 'Máu'
  },
  {
    id: 'minor_surgery',
    key: 23,
    name: 'Tiểu phẫu'
  },
  {
    id: 'deltal',
    key: 24,
    name: 'Nha'
  },
  {
    id: 'vehicle',
    key: 25,
    name: 'Xe'
  },
  {
    id: 'obstetrical',
    key: 26,
    name: 'Sản'
  },
  {
    id: 'procedure',
    key: 27,
    name: 'Thủ thuật'
  },
  {
    id: 'emergency',
    key: 28,
    name: 'Cấp cứu'
  },
  {
    id: 'consultation_package',
    key: 29,
    name: 'Gói khám'
  },
  {
    id: 'discount',
    key: 30,
    name: 'Giảm giá'
  },
  {
    id: 'vaccine',
    key: 32,
    name: 'Vaccine'
  },
  {
    id: 'service_package',
    key: 33,
    name: 'Dịch vụ dạng gói'
  },
  {
    id: 'drug_dy',
    key: 34,
    name: 'Thuốc Đông Y'
  }
];

const hisInvoiceType = [
  'his_thuho_ngoaitru',
  'refund_his_thuho_ngoaitru',
  'his_tamung_noitru',
  'refund_his_tamung_noitru',
  'refund_from_his',
  'his_thuho_toathuoc',
  'refund_his_thuho_toathuoc',
  'his_thanhtoan_xuatvien',
  'refund_his_thanhtoan_xuatvien'
];

const drugUnits = [
  {
    name: 'Viên',
    id: 1
  },
  {
    name: 'Lọ',
    id: 2
  },
  {
    name: 'Chai',
    id: 3
  },
  {
    name: 'Bịch',
    id: 4
  },
  {
    name: 'Cuộn',
    id: 5
  },
  {
    name: 'Bó',
    id: 6
  },
  {
    name: 'Tép',
    id: 7
  },
  {
    name: 'Dây',
    id: 8
  },
  {
    name: 'Ống',
    id: 9
  },
  {
    name: 'Cây',
    id: 10
  },
  {
    name: 'Hộp',
    id: 11
  },
  {
    name: 'Gói',
    id: 12
  },
  {
    name: 'Tuýp',
    id: 13
  },
  {
    name: 'Muỗng cafe',
    id: 14
  },
  {
    name: 'Giọt',
    id: 15
  },
  {
    name: 'Bộ',
    id: 16
  },
  {
    name: 'Đôi',
    id: 17
  },
  {
    name: 'Túi',
    id: 18
  },
  {
    name: 'Đoạn',
    id: 19
  },
  {
    name: 'Gam',
    id: 20
  },
  {
    name: 'Chiếc',
    id: 21
  },
  {
    name: 'Quả',
    id: 22
  },
  {
    name: 'Tấm',
    id: 23
  },
  {
    name: 'Bình',
    id: 24
  },
  {
    name: 'Kg',
    id: 25
  },
  {
    name: 'Thùng',
    id: 26
  },
  {
    name: 'Test',
    id: 27
  },
  {
    name: 'Miếng',
    id: 28
  },
  {
    name: 'Lít',
    id: 29
  },
  {
    name: 'Sợi',
    id: 30
  },
  {
    name: 'Mét',
    id: 31
  },
  {
    name: 'Cái',
    id: 32
  },
  {
    name: 'Vĩ',
    id: 33
  },
  {
    name: 'Liều',
    id: 34
  },
  {
    name: 'Mẫu',
    id: 35
  },
  {
    name: 'Bao',
    id: 36
  },
  {
    name: 'Can',
    id: 37
  },
  {
    name: 'Xấp',
    id: 38
  },
  {
    name: 'Ml',
    id: 39
  },
  {
    name: 'UI',
    id: 40
  },
  {
    name: 'Con',
    id: 41
  },
  {
    name: 'Mũi',
    id: 42
  },
  {
    name: 'Chai/Lọ',
    id: 43
  },
  {
    name: 'Lọ/Ống',
    id: 44
  },
  {
    name: 'Bơm tiêm',
    id: 45
  },
  {
    name: 'Bút',
    id: 46
  },
  {
    name: 'Que',
    id: 47
  },
  {
    name: 'Tờ',
    id: 48
  }
];

const drugUsages = [
  {
    name: 'Uống',
    id: 1
  },
  {
    name: 'Thoa',
    id: 2
  },
  {
    name: 'Súc',
    id: 3
  },
  {
    name: 'Tiêm',
    id: 4
  },
  {
    name: 'Nhỏ',
    id: 5
  },
  {
    name: 'Hít',
    id: 6
  },
  {
    name: 'Ngậm',
    id: 7
  },
  {
    name: 'Đặt',
    id: 8
  },
  {
    name: 'Xịt',
    id: 9
  },
  {
    name: 'Khí dung',
    id: 10
  },
  {
    name: 'Thụt',
    id: 11
  },
  {
    name: 'Rửa',
    id: 12
  },
  {
    name: 'Truyền',
    id: 13
  },
  {
    name: 'Mũi',
    id: 14
  },
  {
    name: 'Gội',
    id: 31
  },
  {
    name: 'Dán',
    id: 32
  },
  {
    name: 'Bôi',
    id: 15
  },
  {
    name: 'Nhai',
    id: 16
  },
  {
    name: 'Cấy',
    id: 17
  },
  {
    name: 'Dùng Ngoài',
    id: 18
  }
];


const groupSMSType  = [
  {
    name : "Phong lay mau",
    key : "blood",
    enum : ['laboratory','blood']
  },
  {
    key : "xquang",
    name : "Phong Xquang",
    enum : ['x_ray']
  },
  {
    key  : "sa",
    name : "Khu Sieu am, do dien tim, dien nao",
    enum : ['endoscopy','ultra_sound','tdcn_dt','tdcn_dn','tdcn_dc'],
  },
  {
    key : "mri",
    name : "Phong Mri",
    enum : ['ct','mri']
  },
  {
    key : "consultation",
    name : "Khu phụ khoa",
    enum : ['consultation','obstetrical']
  },

]

let serverConfig = {
  domain: 'http://dev-his.onehealth.vn:8080',
  username: 'droh_thuho',
  password: '654321',
  auth: 'ZGV2OmNudHQyMDIw',
  token: '55abbe84f48701bc8b3873c72c804bac7a70b3ed2_2942_droh',
  keyToShowForClient: {
    hisKey: ['medicine_id', 'drug_material_id'],
    drohKey: 'show_name',
    getShowName: item => `Mã thuốc: ${item['medicine_id']}\nHoạt chất: ${item['original_names']}`
  }
};

if (process.env.ENV === 'production') {
  serverConfig['domain'] = 'http://hisnew.onehealth.vn';
  (serverConfig['username'] = 'droh_thuho'), (serverConfig['password'] = 'abC!23');
}

module.exports = {
  serverConfig,
  examTypes,
  hisInvoiceType,
  drugUnits,
  drugUsages,
  MIN_TAMUNG: 99000,
  groupSMSType
};
