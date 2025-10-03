const Helper = require("../../../helper/helper");
const HistoryModel = require("../../../models/lixihistory");
module.exports = {
  GetList: async (req, res, next) => {
    const LIMIT = 20;
    let query = req.query || {};
    let page = query.page || 1;
    let skip = (page - 1) * LIMIT;
    let matchCond = {};
    let timeMatchCond = {};
    if (query.search_phone && query.search_phone !== "") {
      matchCond = {
        $or: [
          { fromUser: { $regex: query.search_phone } },
          { toUser: { $regex: query.search_phone } }
        ]
      };
    }
    if (query.service_type && query.service_type !== "") {
      matchCond["serviceType"] = query.service_type;
    }
    if (query.from_date && query.from_date !== "") {
      if (timeMatchCond && Object.keys(timeMatchCond).length > 0) {
        timeMatchCond["createdDate"]["$gte"] = new Date(query.from_date);
      } else {
        timeMatchCond["createdDate"] = { $gte: new Date(query.from_date) };
      }
    }
    if (query.to_date && query.to_date !== "") {
      if (timeMatchCond && Object.keys(timeMatchCond).length > 0) {
        timeMatchCond["createdDate"]["$lte"] = new Date(query.to_date);
      } else {
        timeMatchCond["createdDate"] = { $lte: new Date(query.to_date) };
      }
    }
    let aggregateCond = [
      {
        $lookup: {
          from: "users",
          localField: "fromUser",
          foreignField: "_id",
          as: "fromUser"
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "toUser",
          foreignField: "_id",
          as: "toUser"
        }
      },
      { $unwind: "$toUser" },
      {
        $match: timeMatchCond
      },
      {
        $project: {
          fromUser: { $arrayElemAt: ["$fromUser", 0] },
          message: 1,
          serviceType: 1,
          amount: 1,
          status: 1,
          toUser: "$toUser.username",
          createdDate: { $add: ["$createdDate", 7 * 60 * 60000] }
        }
      },
      {
        $project: {
          _id: 0,
          fromUser: "$fromUser.username",
          message: 1,
          serviceType: 1,
          amount: 1,
          status: 1,
          toUser: 1,
          createdDate: {
            $dateToString: { format: "%d/%m/%Y %H:%M:%S", date: "$createdDate" }
          }
        }
      },
      {
        $match: matchCond
      },
      {
        $sort: { createdDate: -1 }
      }
    ];
    console.log("======> CONDI", JSON.stringify(aggregateCond));
    let total = await HistoryModel.aggregate(aggregateCond);
    aggregateCond.push({ $skip: skip });
    aggregateCond.push({ $limit: LIMIT });
    let historyList = await HistoryModel.aggregate(aggregateCond);

    return Helper.ResponseFormat(res, true, {
      data: historyList,
      total: total.length
    });
  }
};
