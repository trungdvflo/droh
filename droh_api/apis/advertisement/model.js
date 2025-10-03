const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const { scanAllKey, clearDataByKey } = require("../../helper/redis_connect");

const advertisementSchema = new Schema(
  {
    title: { type: String, default: "" },
    content: { type: String, default: "" },
    priority: { type: Number, default: 0, index: true },
    mode: { type: String, enum: ["public", "private"], default: "public" },
    banner: { type: mongoose.Schema.Types.ObjectId, ref: "image" },
    startDate: { type: Date, index: true },
    endDate: { type: Date, index: true },
    active: { type: Boolean, default: false, index: true },
    extra_data: {
      type: {
        type: String,
        enum: [
          "goi",
          "chat",
          "quyen_gop",
          "sinh_hieu",
          "uu_dai",
          "dat_kham_benh_vien",
          "dat_kham_tai_nha",
          "nha_thuoc",
          "dich_vu"
        ],
        required: true
      },
      detail: {}
    },
    html: { type: String },
    type : {
      type :String,
      enum : ["popup","slide"],
      default : "popup"
    }
  },
  {
    versionKey: false,
    timestamps: true
  }
);

// Setup clear cache
const allKey = ["route:/qc/list.*", "route:/qc/detail.*", "route:/qc/configed-data.*"];
// const keyById = voucherId => ["/api/voucher/mobile/detail"].map(route => `${route}/${voucherId.toString()}`);

advertisementSchema.statics.clearAllCaches = async function() {
  try {
    const allKeyInRedis = await scanAllKey();
    for (let i = 0; i < allKey.length; i++) {
      const clearKey = allKey[i];
      const regex = RegExp(clearKey);
      for (const redisKey of allKeyInRedis) {
        if (regex.test(redisKey)) {
          await clearDataByKey(redisKey);
        }
      }
    }
    return true;
  } catch (error) {
    console.error("[advertisementSchema_clearAllCaches]", error);
  }
};

// advertisementSchema.statics.clearOneCache = async function(keyName) {
//   try {
//     await clearDataByKey(keyById(keyName));
//   } catch (error) {
//     console.error("[clearOneCache]", error);
//   }
// };

module.exports = mongoose.model("advertisement", advertisementSchema);
