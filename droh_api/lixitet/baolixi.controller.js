const baolixiModel = require("./baolixi.model");
const successHandle = (res, data) => {
  res.send({
    result: "true",
    one_health_msg: data
  });
};

module.exports = {
  list: async (req, res, next) => {
    try {
      // let userId = req.user._id;
      let { page, limit, sort } = req.query;
      limit = parseInt(limit) || 20;
      page = parseInt(page) || 1;
      skip = (page - 1) * limit;
      sort = sort || { createdAt: -1 };
      let lixiList = await baolixiModel
        .find({})
        .populate({
          path: "serviceId",
          select: "title price",
          populate: {
            path: "service_img",
            select: "url"
          }
        })
        .sort(sort)
        .skip(skip)
        .limit(limit);
      return successHandle(res, lixiList);
    } catch (error) {
      return next(error);
    }
  },
  detail: async (req, res, next) => {
    try {
      let { envolopeId } = req.params;
      let baolixiInfo = await baolixiModel
        .findOne({
          _id: envolopeId
        })
        .populate({
          path: "serviceId",
          select: "title price",
          populate: {
            path: "service_img",
            select: "url"
          }
        });
      return successHandle(res, baolixiInfo);
    } catch (error) {
      return next(error);
    }
  },
  addNew: async (req, res, next) => {
    try {
      let clientData = req.body;
      let { imageUrl } = clientData;
      if (!imageUrl || imageUrl === "") {
        return next("imageUrl is not found !");
      }
      let newBaolixiInfo = await baolixiModel.create({
        imageUrl
      });
      return successHandle(res, newBaolixiInfo);
    } catch (error) {
      return next(error);
    }
  }
};
