const successHandle = (res, data) => {
  res.send({
    result: "true",
    one_health_msg: data
  });
};
const errorHandle = (res, error) => {
  res.send({
    result: "false",
    one_health_msg: {},
    error
  });
};
const config = require("../config/config.json");
const OHCardHelper = require("../helper/oh_card");

module.exports = {
  list: async (req, res, next) => {
    try {
      const healthService = require("../models/health_service");
      const selectFields = {
        _id: 1,
        title: 1,
        code: 1,
        service_img_url: "$service_img.url",
        price: 1
      };
      const services = await healthService.Model.aggregate([
        {
          $lookup: {
            from: "images",
            localField: "service_img",
            foreignField: "_id",
            as: "service_img"
          }
        },
        {
          $unwind: "$service_img"
        },
        {
          $project: selectFields
        }
      ]);
      return successHandle(res, services);
    } catch (error) {
      errorHandle(res, error.message);
    }
  },
  detail: async (req, res, next) => {
    try {
      const { serviceId } = req.params;
      if (!serviceId || serviceId === "") {
        return errorHandle(res, "Không tìm thấy ID dịch vụ !");
      }
      const healthService = require("../models/health_service");
      const selectFields = {
        _id: 1,
        title: 1,
        code: 1,
        service_img: 1,
        price: 1
      };
      const service = await healthService.Model.findOne({
        _id: serviceId
      })
        .populate({ path: "service_img", select: "url" })
        .select(selectFields);
      return successHandle(res, service);
    } catch (error) {
      errorHandle(res, error.message);
    }
  },
  useService: async (req, res, next) => {
    try {
      const { historyId } = req.params;
      let userId = req.user._id;
      let orderInfo = await _useReceiverService(userId, historyId);
      return successHandle(res, orderInfo);
    } catch (e) {
      errorHandle(res, e.message);
    }
  }
};

const _useReceiverService = async (userId, historyId) => {
  try {
    const HistoryModel = require("./lixihistory.model");
    const TempOrderModel = require("./order_service_temp.model");
    const OrderModel = require("../models/order");
    const ParaTempModel = require("./paraclinical_temp.model");
    const ParaModel = require("../models/paraclinical");
    const Helper = require("../helper/helper");
    const HealthServiceModel = require("../models/health_service");
    const InvoiceItemModel = require("../models/invoice_item");
    const InvoiceModel = require("../models/invoice");
    let paraTempInfo = null;
    let historyInfo = await HistoryModel.findOne({ _id: historyId });
    if (!historyInfo) {
      throw new Error("Không tìm thấy lịch sử !");
    }
    let currentInvoiceId = null;
    // ADD ORDER
    let tempOrderInfo = await TempOrderModel.findOne({
      historyId,
      user: userId,
      status: 1
    });
    if (!tempOrderInfo) {
      throw new Error("Dịch vụ đã được sử dụng !");
    }
    let healthServiceInfo = await HealthServiceModel.Model.findOne({
      _id: tempOrderInfo.service
    });
    historyInfo.invoices.forEach(inv => {
      if (inv.userId.toString() === userId.toString()) {
        currentInvoiceId = inv.invoiceOutId;
      }
    });
    if (healthServiceInfo.categoryType == "examination") {
      // ADD PRACLINICAL
      paraTempInfo = await ParaTempModel.find({
        historyId,
        patient: userId,
        paraclinical_status: "draft"
      });
      if (!paraTempInfo || paraTempInfo.length === 0) {
        throw new Error("Dịch vụ đã đươc sử dụng !");
      }
    }
    let getOrderCode = await _getOrderCode();
    let newParaclinicals = [];
    if (paraTempInfo) {
      for (const paraTempItem of paraTempInfo) {
        let newPara = { ...paraTempItem._doc };
        let currentId = newPara._id;
        delete newPara["_id"];
        delete newPara["created_time"];
        delete newPara["modified_time"];
        delete newPara["historyId"];
        delete newPara["update"];
        delete newPara["__v"];
        let paraInfo = await ParaModel.Model.create(newPara);
        newParaclinicals.push(paraInfo._id);
        await ParaTempModel.updateOne(
          {
            _id: currentId
          },
          {
            $set: {
              paraclinical_status: "done"
            }
          }
        );
        if (currentInvoiceId) {
          let newInvoiceItem = {
            itemType: "paraclinical",
            paraclinical: paraInfo._id,
            amount_origin: paraInfo.services[0].normal_price || 0,
            amount_total: paraInfo.services[0].normal_price || 0,
            amount_discount: 0,
            invoice: currentInvoiceId,
            status: "paid"
          };
          let invoiceItemInfo = await InvoiceItemModel.Model.create(
            newInvoiceItem
          );
          await InvoiceModel.Model.updateOne(
            {
              _id: currentInvoiceId
            },
            {
              $addToSet: {
                inv_items: invoiceItemInfo._id
              }
            }
          );
        }
      }
    }
    let newOrder = { ...tempOrderInfo._doc };
    delete newOrder["_id"];
    delete newOrder["updated_time"];
    delete newOrder["__v"];
    newOrder["code"] = getOrderCode.code;
    newOrder["seq"] = getOrderCode.seq;
    newOrder["created_time"] = Helper.GetCurrentDate();
    newOrder["modified_time"] = Helper.GetCurrentDate();
    newOrder["is_lixi"] = true;
    let finalRs = await OrderModel.Model.create(newOrder);
    if (currentInvoiceId) {
      await InvoiceModel.Model.updateOne(
        {
          _id: currentInvoiceId
        },
        {
          $set: {
            order: finalRs._id
          }
        }
      );
    }
    if (historyInfo) {
      let newStatus = historyInfo.statusDetails.map(item => {
        if (item.userId.toString() === userId.toString()) {
          return {
            userId: item.userId,
            isUsed: true,
            isChecked: true
          };
        }
        return item;
      });
      await HistoryModel.updateOne(
        { _id: historyId },
        {
          $set: {
            statusDetails: newStatus
          }
        }
      );
      await TempOrderModel.updateOne(
        {
          _id: tempOrderInfo._id
        },
        {
          $set: {
            status: 5
          }
        }
      );
    }
    if (healthServiceInfo.categoryType == "examination") {
      await OrderModel.Model.updateOne(
        {
          _id: finalRs._id
        },
        {
          $set: {
            paraclinicals: newParaclinicals
          }
        }
      );
      let updateOrderToPara = [];
      newParaclinicals.forEach(paraId => {
        updateOrderToPara.push(
          ParaModel.Model.updateOne({ _id: paraId }, { order: finalRs._id })
        );
      });
      await Promise.all(updateOrderToPara);
    }
    return finalRs;
  } catch (e) {
    throw new Error(e);
  }
};

const _getOrderCode = () => {
  return new Promise((resolve, reject) => {
    return OHCardHelper.GenCodeBySeq("order", "seq", "SV", (err, result) => {
      console.log({ err, result });
      if (err) {
        return reject(err);
      }
      if (!result || !result.code || !result.seq) {
        return reject("Get Order Code is failed !");
      }
      resolve(result);
    });
  });
};
