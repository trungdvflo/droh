const EpayModel = require("../../models/epay_payment");
const UserModel = require("../../models/user");
const { getTransInfo } = require("./automation");

const getTransByUser = async (req, res, next) => {
  try {
    const username = req.params.username;
    const page = req.query.page ? parseInt(req.query.page) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit) : 20;
    const skip = (page - 1) * limit;
    const userInfo = await UserModel.Model.findOne({
      $or: [{ username }, { username2: username }]
    });
    if (!userInfo) {
      return res.status(200).send({
        data: [],
        total: 0
      });
    }
    const cond = { user: userInfo._id };
    const total = await EpayModel.Model.count(cond);
    const data = await EpayModel.Model.find(cond)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });
    res.status(200).send({
      one_health_msg: {
        data,
        total
      }
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
};

const getTransDetail = async (req, res, next) => {
  try {
    const clientData = req.body.one_health_msg;
    if (
      !clientData ||
      !clientData.transID ||
      clientData.transID === "" ||
      !clientData.createdDate ||
      clientData.createdDate === ""
    ) {
      return res.status(400).send("Request data is invalid !");
    }
    const fromDateTemp = new Date(clientData.createdDate);
    const fromDate = `${getDateToQuery(
      fromDateTemp.getDate()
    )}/${getDateToQuery(
      fromDateTemp.getMonth() + 1
    )}/${fromDateTemp.getFullYear()}`;
    const toDateTemp = new Date();
    const toDate = `${getDateToQuery(toDateTemp.getDate())}/${getDateToQuery(
      toDateTemp.getMonth() + 1
    )}/${toDateTemp.getFullYear()}`;
    const transDetail = await getTransInfo(
      clientData.transID,
      fromDate,
      toDate
    );
    res.status(200).send({
      one_health_msg: {
        data: transDetail
      }
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
};

const getDateToQuery = date => {
  if (date && date.toString() === "") {
    if (date.toString().length === 1) {
      return `0${date.toString()}`;
    }
    retrun`${date.toString()}`;
  }
  return "";
};

module.exports = {
  getTransByUser,
  getTransDetail
};
