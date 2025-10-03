var mongoose = require('mongoose');
var Schema = mongoose.Schema;
const hospitalSources = require('../../schedule_appointment/schedule.const').Sources.map(item => item.key);
const hisTypes = require('../../HIS_API/collect_pay/his_config').hisInvoiceType;
const hisToaThuoc = new Schema(
  {
    dst_invoice_id: { type: String },
    invoice_code: { type: String },
    invoice: {},
    invoice_detail: [],
    patient: {},
    pres_detail: {},
    drug_list: [],
    hide_drug_list: []
  },
  { _id: false, versionKey: false }
);

const hisMetaSchema = new Schema(
  {
    patient_info: {},
    invoice: {
      his_invoice: {
        type: String
      },
      invoice2T: {
        type: String
      },
      invoice1U: {
        type: String
      },
      pay_receipt_id: {
        type: Number
      },
      pay_payment_account_id: {
        type: Number
      }
    },
    ticket: {
      ticket_id: {
        type: Number
      },
      ticket_items: [],
      total_price: {
        type: Number
      }
    },
    treatment_item: {},
    summary: {
      total_BNTT: {
        type: Number
      },
      total_PAYMENT: {
        type: Number
      },
      total_SERVICE_PRICE: {
        type: Number
      }
    },
    requestData: {},
    responseData: {},
    getSeqRequest: {},
    getSeqResponse: {},
    his_prescription: {
      type: hisToaThuoc
    }
  },
  {
    _id: false,
    versionKey: false
  }
);

const hisMetaRequired = [...hisTypes];

const hospitalRequired = [...hisTypes].filter(item => item !== 'refund_from_his');

var invoiceSchema = new Schema({
  creator: {
    type: Schema.Types.ObjectId
  },
  user: {
    type: Schema.Types.ObjectId
  },
  status: {
    type: String,
    enum: ['new', 'paid', 'cancel'],
    default: 'new'
  },
  useCreditPayment: {
    type: Boolean,
    default: false
  },
  checkPromotion: {
    type: Boolean,
    default: false
  },
  originCredit: {
    type: Number,
    default: 0
  },
  totalCredit: {
    type: Number,
    default: 0
  },
  originMoney: {
    type: Number,
    default: 0
  },
  totalMoney: {
    type: Number,
    default: 0
  },
  discountMoney: {
    type: Number,
    default: 0
  },
  discountCredit: {
    type: Number,
    default: 0
  },
  deleted: {
    type: Number,
    default: 0
  },
  cashType: {
    type: String,
    enum: ['in', 'out'],
    required: true
  },
  isRefund: {
    type: Boolean,
    default: false
  },
  invoiceType: {
    type: String,
    enum: [
      'sale_prescription',
      'prescription',
      'paraclinical',
      'service',
      'promotion',
      'call_his',
      'chat',
      'appointment',
      'refund_sale_prescription',
      'refund_prescription',
      'refund_appointment',
      'refund_paraclinical',
      'refund_service',
      'refund_other',
      'napas',
      'one_pay',
      'top-up',
      'oh_card',
      'epay_bank',
      'nganluong',
      'oh_foundation',
      'schedule_appointment',
      'refund_schedule_appointment',
      'lixi',
      'onepay_atm',
      'onepay_visa',
      'his_thuho_ngoaitru',
      'refund_his_thuho_ngoaitru',
      'his_tamung_noitru',
      'refund_his_tamung_noitru',
      'his_thuho_toathuoc',
      'refund_his_thuho_toathuoc',
      'refund_from_his',
      'his_thanhtoan_xuatvien',
      'refund_his_thanhtoan_xuatvien',
      'his_sync_ngoaitru'
    ],
    required: true
  },
  epay: {
    type: Schema.Types.ObjectId
  },
  nganluong: {
    type: Schema.Types.ObjectId
  },
  onepay: {
    type: Schema.Types.ObjectId
  },
  invoiceRefund: {
    type: Schema.Types.ObjectId
  },
  prescription: {
    type: Schema.Types.ObjectId
  },
  sale_prescription: {
    type: Schema.Types.ObjectId
  },
  paraclinical: {
    type: Schema.Types.ObjectId
  },
  service: {
    type: Schema.Types.ObjectId
  },
  order: {
    type: Schema.Types.ObjectId
  },
  callHistory: {
    type: Schema.Types.ObjectId
  },
  promotion: {
    type: Schema.Types.ObjectId
  },
  promotionCode: {
    type: String
  },
  chat: {
    type: Schema.Types.ObjectId
  },
  appointment: {
    type: Schema.Types.ObjectId
  },
  napas: {
    type: Schema.Types.ObjectId
  },
  onePay: {
    type: Schema.Types.ObjectId
  },
  ohSerial: {
    type: String
  },
  topUpBy: {
    type: Schema.Types.ObjectId
  },
  payment: {
    type: String,
    enum: ['prepay', 'postpaid'],
    default: 'prepay',
    required: true
  },
  seq: {
    type: Number
  },
  code: {
    type: String
  },
  created_time: {
    type: Date,
    default: Date.now,
    required: true
  },
  modified_time: {
    type: Date,
    default: Date.now,
    required: true
  },
  plusPoint: {
    type: Boolean,
    default: false
  },
  paymentSystem: {
    type: String,
    enum: ['droh', 'his'],
    default: 'droh'
  },
  amount_tax: {
    type: Number,
    default: 0
  },
  currency: {
    type: String,
    enum: 'vnd',
    default: 'vnd'
  },
  amount_unpay: {
    type: Number,
    default: 0
  },
  amount_paid: {
    type: Number,
    default: 0
  },
  inv_items: {
    type: [Schema.Types.ObjectId]
  },
  sub_invs: {
    type: [Schema.Types.ObjectId]
  },
  virtual: {
    // not include in revenue
    type: Boolean,
    default: false
  },
  registerAgain: Boolean,
  // Id His oh foundation
  oh_foundation_tran_code: {
    type: String
  },
  schedule_appointment_id: {
    type: Schema.Types.ObjectId
  },
  lixiId: {
    type: Schema.Types.ObjectId,
    ref: 'lixihistorys'
  },
  lixiFromUser: {
    type: Schema.Types.ObjectId,
    ref: 'users'
  },
  lixiToUser: {
    type: Schema.Types.ObjectId,
    ref: 'users'
  },
  lixiRefund: {
    type: Boolean,
    default: false
  },
  refundType: {
    type: String,
    enum: ['full_part', 'not_full_part']
  },
  isNext: {
    type: Boolean
  },
  note: {
    type: String
  },
  amount_refund: {
    type: Number
  }, // total amount refund
  his_meta: {
    type: hisMetaSchema,
    required: function() {
      return hisMetaRequired.includes(this.invoiceType);
    },
    default: {}
  },
  hospital_source: {
    type: String,
    enum: hospitalSources,
    required: function() {
      return hospitalRequired.includes(this.invoiceType);
    }
  },
  thu_ho: {
    type: Boolean,
    default: function() {
      return hisTypes.includes(this.invoiceType);
    }
  },
  is_sync_by: {
    type: String,
    enum: ['hong_duc', 'dr_khoa']
  },
  his_created_time: Date,
  is_active: {
    type: Boolean,
    default: true
  },
  his_meta_sync: {},
  exactlyPromotion: {
    type: Boolean
  },
  refund_from_his_time: {
    type: Date
  }
});

module.exports = mongoose.model('invoices', invoiceSchema, 'invoices');
