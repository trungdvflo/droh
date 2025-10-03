const mongoose = require('mongoose');

const AutoPayHistorySchema = new mongoose.Schema(
  {
    config_id: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: 'AutoPayServiceConfig'
    },
    pay_type: {
      type: String,
      enum: ['his_thuho_ngoaitru', 'his_tamung_noitru', 'his_thuho_toathuoc', 'his_thanhtoan_xuatvien'],
      required: true
    },
    pay_request: {},
    pay_result: {}
  },
  {
    timestamps: { createdAt: 'created_time', updatedAt: 'modified_time' },
    versionKey: false
  }
);

module.exports = mongoose.model('AutoPayHistory', AutoPayHistorySchema, 'auto_pay_service_history');
