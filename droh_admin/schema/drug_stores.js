const mongoose = require("mongoose");
let Schema = mongoose.Schema;
let drugStoreSchema = new Schema({
  code: {
    type: String,
    unique: true
  },
  seq: {
    type: Number
  },
  name: {
    type: String
  },
  active: {
    type: Boolean,
    default: false
  },
  code_pha: {
    type: String
  }, // Mapping with warehouse
  created_time: {
    type: Date,
    default: Date.now
  },
  modified_time: {
    type: Date,
    default: Date.now
  },
  modified_user: {
    type: String
  },
  delete: {
    type: Boolean,
    default: false
  },
  location: {
    lat: {
      type: Number
    },
    long: {
      type: Number
    },
    province: {
      type: Object
    },
    district: {
      type: Object
    },
    ward: {
      type: Object
    },
    address: {
      type: String
    },
    address_full: {
      type: String
    }
  },
  loc: {
    type: {
      type: String,
      default: 'Point'
    },
    coordinates: [{
      type: Number
    }] //[ long, lat ]
  }
}, {
  collection: "drug_stores"
});

// drugStoreSchema.index({
//   loc: "2dsphere"
// })

module.exports = drugStoreSchema;
// module.exports = mongoose.model("DrugStores", drugStoreSchema);