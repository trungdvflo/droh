const hospitalSources = require('../schedule_appointment/schedule.const').Sources.map(item => item.key);
const { exceptionHandler } = require('../helper/helper');

const drKhoa = {
  config: require('./DR_KHOA/config'),
  controller: require('./DR_KHOA/controller'),
  service: require('./DR_KHOA/service')
};

const his = {
  config: require('./HIS/config'),
  controller: require('./HIS/controller'),
  service: require('./HIS/service')
};

const invoiceTypes = [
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

const SOURCE_HONGDUC = 'hong_duc';
const SOURCE_DR_KHOA = 'drkhoa';
const thuhoSources = ['hong_duc', 'dr_khoa'];

// -------------------------------------------- HANDLE METHODS ----------------------------------------

// Object.defineProperty(Array.prototype, 'groupTicket', {
//   enumerable: false,
//   value: function(key) {
//     let map = {};
//     this.map(e => ({
//       k: key(e),
//       d: e
//     })).forEach(e => {
//       map[e.k] = map[e.k] || [];
//       //delete(e.d.ticket_id);
//       map[e.k].push(e.d);
//     });
//     return Object.keys(map).map(k => ({
//       ticket_id: k,
//       total_price: map[k].reduce(function(a, b) {
//         return b['paid'] !== 1 ? a + b['normal_price'] * b['quantity'] : a;
//       }, 0),
//       ticket_items: map[k].filter(item => item && item.paid !== 1)
//     }));
//   }
// });

const _getCtrlFromEndpoint = (hosCtrl, method, routePath) => {
  let routeCtrl;
  if (!hosCtrl || typeof hosCtrl !== 'object' || hosCtrl === null) {
    return null;
  }
  if (method === 'GET') {
    switch (routePath) {
      // Ngoại trú
      case '/patient_info/:patient_code': {
        routeCtrl = hosCtrl.FIND_PATIENT_INFO ? hosCtrl.FIND_PATIENT_INFO : null;
        break;
      }
      // Nội trú
      case '/treatment_info/:patient_code': {
        routeCtrl = hosCtrl.FIND_TREATMENT_DURATION ? hosCtrl.FIND_TREATMENT_DURATION : null;
        break;
      }
      // Toa thuốc
      case '/pres_list/:patientCode': {
        routeCtrl = hosCtrl.GET_PRES_LIST_BY_PATIENT_CODE ? hosCtrl.GET_PRES_LIST_BY_PATIENT_CODE : null;
        break;
      }
      default: {
        routeCtrl = null;
      }
    }
  } else if (method === 'POST') {
    switch (routePath) {
      // Ngoại trú
      case '/patient_info/payment_service': {
        routeCtrl = hosCtrl.PAYMENT_SERVICE ? hosCtrl.PAYMENT_SERVICE : null;
        break;
      }
      // Nội trú
      case '/treatment_info/payment_tamung': {
        routeCtrl = hosCtrl.PAYMENT_TAM_UNG ? hosCtrl.PAYMENT_TAM_UNG : null;
        break;
      }
      // Toa thuốc
      case '/pres_detail': {
        routeCtrl = hosCtrl.GET_PRES_DETAIL ? hosCtrl.GET_PRES_DETAIL : null;
        break;
      }
      case '/pay_for_prescription': {
        routeCtrl = hosCtrl.PAY_PRESCRIPTION ? hosCtrl.PAY_PRESCRIPTION : null;
        break;
      }
      // Xuất viện
      case '/payment_service/find_treatment_service': {
        routeCtrl = hosCtrl.FIND_TREATMENT_SERVICE ? hosCtrl.FIND_TREATMENT_SERVICE : null;
        break;
      }
      case '/payment_service/pay_for_treatment_service': {
        routeCtrl = hosCtrl.PAY_FOR_TREATMENT_SERVICE ? hosCtrl.PAY_FOR_TREATMENT_SERVICE : null;
        break;
      }
      default: {
        routeCtrl = null;
      }
    }
  }
  return routeCtrl;
};

const _ctrlSwitcher = hosSource => {
  let hosCtrl;
  if (hospitalSources.includes(hosSource) === true) {
    switch (hosSource) {
      case SOURCE_HONGDUC: {
        hosCtrl = his.controller;
        break;
      }
      case SOURCE_DR_KHOA: {
        hosCtrl = drKhoa.controller;
        break;
      }
      default: {
        hosCtrl = null;
      }
    }
  }
  return hosCtrl;
};

const switchMiddleware = async (req, res, next) => {
  try {
    const query = req.query;
    const checking = typeof query === 'object' && query !== null && Object.keys(query).includes('hospital_source');
    // if (checking === false) {
    //   return exceptionHandler(res, new Error('Không tìm thấy bệnh viện cần thu hộ !'));
    // }
    if (checking === false) {
      req.query.hospital_source = SOURCE_HONGDUC;
    }
    const hospitalSource = checking === false ? SOURCE_HONGDUC : query['hospital_source'];
    const hosCtrl = _ctrlSwitcher(hospitalSource);
    if (!hosCtrl) {
      return exceptionHandler(res, new Error('Bệnh viện không cho phép thu hộ !'));
    }
    const method = req.method;
    const routePath = req.route.path;
    const targetCtrl = _getCtrlFromEndpoint(hosCtrl, method, routePath);
    if (!targetCtrl) {
      return exceptionHandler(res, new Error('Không tìm thấy hàm xử lý !'));
    }
    return await targetCtrl(req, res, next);
  } catch (error) {
    return exceptionHandler(res, error);
  }
};

module.exports = {
  drKhoa,
  his,
  switchMiddleware,
  invoiceTypes,
  thuhoSources
};
