module.exports = {
  RegisterMsg: 'Đặt khám ở bệnh viện sẽ thanh toán trả trước trên ứng dụng.',
  Sources: [
    {
      name: 'Ung Bướu',
      address: '1 Quang Trung',
      key: 'ung_buou',
      active: true, // show or invi
      image: 'https://dev-mobile.onehealth.vn/images/hospital/bg_ungbuou.jpg',
      speciality: false, // Show speciality
      enable_time: false, // Show select time
      doctor: false, // Show doctor
      pay_hospital_fee: false, // Pay money for hospital
      block_time: false, // Show block time
      exam_type: true, // Show exam type
      view_exam_area: 'private', // private  or public
      clinic: false, // Show clinic room
      price: 3000, // price to book appointment
      allow_cancel: true, // allow cancel true view cancel for client,
      show_pay_in_hos: false, // Show select payment
      msg_cancel:
        'Hủy lịch khám trong khoảng 30 phút sẽ được hoàn 100% (tối đa 3 lần).Sau 30 phút sẽ đươc hoàn 70% tổng giá trị thanh toán.Sau 24 giờ không thể hủy lịch khám.',
      guide: 'https://dev-mobile.droh.co/droh-api/hos_resource/ung_buou/guide_appointment_hospital.html',
      note:
        'Bạn vụi lòng đến trước 20 phút để chuẩn bị giấy tờ gói đăt khám của bản sẽ phải thanh toán 200,000đ tiền khám tại bệnh viện. vui lòng mang theo đầy đủ giấy tờ CMND và thẻ bảo hiểm y tế nếu có.',
      current_after: 60, // Book 60 min
      allow_patient_empty: true,
      thuho_active: false,
      is_sync_data: false,
      patient_code: 'option'
    },
    {
      name: 'Nhi Đồng 2',
      address: '2 Quang Trung',
      key: 'nhi_dong',
      active: true,
      enable_time: true, // Show select time
      enable_room: true, //Enable room
      image: 'https://dev-mobile.onehealth.vn/images/hospital/bg_nhidong.jpg',
      speciality: false,
      view_exam_area: 'private', // private  or public
      doctor: false,
      block_time: false,
      clinic: false,
      price: 3000,
      exam_type: true,
      allow_cancel: true, // allow cancel true view cancel for client
      msg_cancel:
        'Hủy lịch khám trong khoản 30 phút sẽ đươc hoàn 100% (tối đa 3 lần).Sau 30 phút sẽ đươc hoàn 70% tổng giá trị thanh toán.Sau 24 giờ không thể hủy lịch khám.',
      guide: 'https://dev-mobile.droh.co/droh-api/hos_resource/nhi_dong/guide_appointment_hospital.html',
      current_after: 15, // Book 60 min
      allow_patient_empty: false, //allow Schedule Appointment if patient code null or empty
      require_weight: true, //Required height
      require_height: true, //Required weight
      allowable_limit: 5, //Total Book allowable
      thuho_active: false,
      is_sync_data: false,
      patient_code: 'option'
    },
    {
      name: 'Hồng Đức',
      address: '3 Quang Trung',
      key: 'hong_duc',
      active: true,
      image: 'https://dev-mobile.onehealth.vn/images/hospital/bg_hongduc.png',
      speciality: false,
      doctor: true,
      block_time: false,
      view_exam_area: 'private', // private  or public
      clinic: false,
      pay_hospital_fee: true, // Pay money for hospital
      exam_type: true, // Show exam type
      enable_time: true,
      allow_cancel: true, // allow cancel true view cancel for client
      show_pay_in_hos: true,
      price: 3000,
      msg_cancel:
        'Hủy lịch khám trong khoản 30 phút sẽ đươc hoàn 100% (tối đa 3 lần).Sau 30 phút sẽ đươc hoàn 70% tổng giá trị thanh toán.Sau 24 giờ không thể hủy lịch khám.', // Msg to show for client confirm
      guide: 'https://dev-mobile.droh.co/droh-api/hos_resource/hong_duc/guide_appointment_hospital.html',
      Ma_DK_BHYT: '79463', // Ma DK Ban dau BHYT
      current_after: 60, // Book 60 min
      allow_patient_empty: true,
      thuho_active: true,
      is_sync_data: true,
      patient_code: 'require'
    },
    {
      name: 'Dr.Khoa',
      address: '3 Quang Trung',
      key: 'drkhoa',
      active: true,
      image: 'https://dev-mobile.onehealth.vn/images/hospital/bg_hongduc.png',
      speciality: false,
      doctor: true,
      block_time: false,
      view_exam_area: 'private', // private  or public
      clinic: false,
      pay_hospital_fee: true, // Pay money for hospital
      exam_type: true, // Show exam type
      enable_time: true,
      allow_cancel: true, // allow cancel true view cancel for client
      show_pay_in_hos: true,
      price: 3000,
      msg_cancel:
        'Hủy lịch khám trong khoản 30 phút sẽ đươc hoàn 100% (tối đa 3 lần).Sau 30 phút sẽ đươc hoàn 70% tổng giá trị thanh toán.Sau 24 giờ không thể hủy lịch khám.', // Msg to show for client confirm
      guide: 'https://dev-mobile.droh.co/droh-api/hos_resource/hong_duc/guide_appointment_hospital.html',
      Ma_DK_BHYT: '79463', // Ma DK Ban dau BHYT
      current_after: 60, // Book 60 min
      allow_patient_empty: true,
      thuho_active: true,
      patinet_code : 'hide'
    }
  ],
  Secret: {
    hong_duc: 'hongduc123',
    nhi_dong: 'nhidong123',
    ung_buou: '950ab59bcfeccbb8a8aa5cdde68e2a3c'
  },
  Users: [
    {
      user: 'ungbuou',
      password: '13456',
      key: 'ung_buou'
    }
  ],
  SourceKeys: {
    ung_buou: { key: 'ung_buou' },
    hong_duc: { key: 'hong_duc' },
    nhi_dong: { key: 'nhi_dong' },
    drkhoa: { key: 'drkhoa' }
  },
  Token_EXP: 360, // 360s,
  SMS: {
    Schedule: {
      REGISTED: 'Chuc mung ban da dang ki thanh cong lich kham. @Detail@.',
      DONE: 'Ban da hoan thanh lich kham.',
      REMIND: '@Date@,ban co lich hen kham @Detail@'
    },
    Paraclinical: {
      DONE:
        'Ban da co ket qua can lam san: @Detail@. Vui long toi benh vien de nhan ket qua. Vui long gap nhan benh de duong huong dan lay ket qua.'
    }
  },
  Notification: {
    Schedule: {
      REGISTED: {
        title: 'Chúc mừng bạn đã đăng kí thành công lịch khám tại bệnh viện @hospitalName@',
        body: 'Lịch khám của bạn. @Detail@',
        extra: {
          schedule: ''
        }
      },
      REMIND: {
        title: '@Date@,Bạn có lịch hẹn khám tại @hospitalName@.',
        body: '@Date@,Bạn có lịch hẹn khám tại @hospitalName@. @Detail@',
        extra: {
          schedule: ''
        }
      },
      WAIT_ACCESS: {
        title: "Hệ thống đã tiếp nhận yêu cầu đăng kí của bạn",
        body: "Hệ thống đã tiếp nhận yêu cầu đăng kí của bạn và sẽ phản hồi số thứ tự và phòng khám trong thời gian sớm nhất",
        extra: {
          schedule: ""
        }
      }
    }
  },
  time: [
    {
      key: '7:00',
      source: ['hong_duc', 'ung_buou', 'nhi_dong', 'drkhoa']
    },
    {
      key: '7:30',
      source: ['hong_duc', 'nhi_dong']
    },
    {
      key: '8:00',
      source: ['hong_duc', 'ung_buou', 'nhi_dong']
    },
    {
      key: '8:30',
      source: ['hong_duc', 'nhi_dong']
    },
    {
      key: '9:00',
      source: ['hong_duc', 'ung_buou', 'nhi_dong']
    },
    {
      key: '9:30',
      source: ['hong_duc', 'nhi_dong']
    },
    {
      key: '10:00',
      source: ['hong_duc', 'ung_buou', 'nhi_dong']
    },
    {
      key: '10:30',
      source: ['hong_duc', 'nhi_dong']
    },
    {
      key: '11:00',
      source: ['hong_duc', 'ung_buou', 'nhi_dong']
    },
    {
      key: '13:00',
      source: ['hong_duc', 'ung_buou', 'nhi_dong']
    },
    {
      key: '13:30',
      source: ['hong_duc', 'ung_buou', 'nhi_dong']
    },
    {
      key: '14:00',
      source: ['hong_duc', 'ung_buou', 'nhi_dong']
    },
    {
      key: '14:30',
      source: ['hong_duc', 'nhi_dong']
    },
    {
      key: '15:00',
      source: ['hong_duc', 'ung_buou', 'nhi_dong']
    },
    {
      key: '15:30',
      source: ['hong_duc', 'nhi_dong']
    },
    {
      key: '16:00',
      source: ['hong_duc', 'ung_buou', 'nhi_dong']
    },
    {
      key: '16:30',
      source: ['hong_duc', 'nhi_dong']
    }
  ],
  //Example doctor list,
  Doctors: [
    {
      _id: '1',
      name: 'Bs. Phan Pull'
    },
    {
      _id: '2',
      name: 'Bs. Quang Vinh'
    },
    {
      _id: '3',
      name: 'Bs. Tran Khang'
    }
  ],
  Exam_Types: [
    // UB
    {
      name: 'Dịch vụ',
      type: '27',
      view_for: ['ung_buou']
    },
    {
      name: 'Thường',
      type: '1',
      ung_buou_code: ['KNO4'],
      view_for: ['ung_buou']
    },
    {
      name: 'Dịch vụ',
      type: '2',
      ung_buou_code: ['KNO4'],
      view_for: ['ung_buou']
    },
    // HĐ
    {
      name: 'Dịch vụ',
      type: 'dichvu',
      view_for: ['hong_duc']
    },
    {
      name: 'Bảo hiểm y tế',
      type: 'bhyt',
      view_for: ['hong_duc']
    },
    {
      name: 'Dịch vụ',
      type: 'dichvu',
      view_for: ['drkhoa']
    },
    {
      name: 'Bảo hiểm y tế',
      type: 'bhyt',
      view_for: ['drkhoa']
    },
    // ND
    {
      name: 'Dịch Vụ',
      type: 'dichvu',
      view_for: ['nhi_dong']
    }
  ],
  Payment: [
    {
      name: 'Đặt lịch + thanh toán khám',
      value: 'pay_all'
    },
    {
      name: 'Chỉ đặt lịch',
      value: 'not_pay_exam'
    }
  ],
  Delete_UB_Noi4: 'http://api.bvungbuou.vn/api/dangkykhambenhnoi4/delete',
  Check_Patient_Info_UB: 'http://api.bvungbuou.vn/api/checkduplicate/post',
  Create_Apptoint_UB_Noi4: 'http://api.bvungbuou.vn/api/dangkykhambenhnoi4/post',
  Create_Appoint_UB: 'http://api.bvungbuou.vn/api/OH/post',
  CHeck_UB: 'http://api.bvungbuou.vn/api/check/post',
  Delete_UB: 'http://api.bvungbuou.vn/api/OH/delete',
  List_Doctor_Noi4: 'http://api.bvungbuou.vn/api/lichkhambacsi/post',
  Send_Noti_UB : "http://api.bvungbuou.vn/api/sendmailoh/post",
  UB_USER: 'TESTOH', // user connect to system UB
  UB_PAS: 'mYLDG9PdBn9ejgHe', // pass user connect systemUB,
  CANCEL_LIMIT: 3, // limit time to cancel free
  TIME_CANCEL_FREE: 30, // limit minute to cancel free
  RATE_CANCEL_REFUND: 0.7, // Rate to refund
  NOT_ALLOW_CANCEL_AFTER: 24, // limit hours to patient cancel,
  NOT_ALLOW_CANCEL_BEFORE_EXAM: 24, // limit hours prevent patient cancel to hospital
  RESET_CANCEL_AFTER: 1, // unit month reset count cancel
  DISABLE_DATE_DAY_OF_WEEK: {
    // disable day of weeb (0 -6) 0 : monday , 6 : sunday
    ung_buou: [6, 7],
    hong_duc: [6, 7],
    nhi_dong: [6, 7]
  },
  CURRENT_AFTER: 240, // min to book to current date but appointment date after
  EXPIRE_AFTER: 48, // Expire after 48 hours
  blocks: [
    //Example doctor list
    {
      id: 1,
      name: 'ca 1',
      offset: '7:00 - 11:00',
      times: ['07:00', '08:00', '09:00', '10:00', '11:00'],
      sources: ['nhi_dong']
    },
    {
      id: 2,
      name: 'ca 3',
      offset: '13:00 - 16:00',
      times: ['13:00', '14:00', '15:00', '16:00'],
      sources: ['nhi_dong']
    }
  ],
  ub_v2 : true
};
