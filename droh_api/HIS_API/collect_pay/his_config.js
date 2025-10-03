module.exports = {
  examTypes: [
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
  ],
  examTypes2: [
    {
      id: 1,
      name: 'Xét nghiệm'
    },
    {
      id: 2,
      name: 'Phẫu thuật'
    },
    {
      id: 3,
      name: 'Chẩn đoán hình ảnh'
    },
    {
      id: 4,
      name: 'Dịch vụ'
    },
    {
      id: 5,
      name: 'X-quang'
    },
    {
      id: 6,
      name: 'Nội soi'
    },
    {
      id: 7,
      name: 'Siêu âm'
    },
    {
      id: 8,
      name: 'Giường'
    },
    {
      id: 9,
      name: 'Điện não'
    },
    {
      id: 10,
      name: 'Khám'
    },
    {
      id: 11,
      name: 'Thuốc'
    },
    {
      id: 12,
      name: 'Vật tư'
    },
    {
      id: 13,
      name: 'Điện tim'
    },
    {
      id: 14,
      name: 'TN tâm lý'
    },
    {
      id: 15,
      name: 'Thang LG'
    },
    {
      id: 16,
      name: 'CT'
    },
    {
      id: 17,
      name: 'MRI'
    },
    {
      id: 18,
      name: 'Đông y'
    },
    {
      id: 19,
      name: 'Vật lý trị liệu'
    },
    {
      id: 20,
      name: 'Điện cơ'
    },
    {
      id: 22,
      name: 'Máu'
    },
    {
      id: 23,
      name: 'Tiểu phẫu'
    },
    {
      id: 24,
      name: 'Nha'
    },
    {
      id: 25,
      name: 'Xe'
    },
    {
      id: 26,
      name: 'Sản'
    },
    {
      id: 27,
      name: 'Thủ thuật'
    },
    {
      id: 28,
      name: 'Cấp cứu'
    },
    {
      id: 29,
      name: 'Gói khám'
    },
    {
      id: 30,
      name: 'Giảm giá'
    },
    {
      id: 32,
      name: 'Vaccine'
    }
  ],
  hisInvoiceType: [
    'his_thuho_ngoaitru',
    'refund_his_thuho_ngoaitru',
    'his_tamung_noitru',
    'refund_his_tamung_noitru',
    'refund_from_his',
    'his_thuho_toathuoc',
    'refund_his_thuho_toathuoc',
    'his_thanhtoan_xuatvien',
    'refund_his_thanhtoan_xuatvien'
  ],
  thuhoSources: ['hong_duc', 'dr_khoa']
};
