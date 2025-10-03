var Helper = require("../../helper/helper");
var Error = require("../../helper/error");
const GroupModel = require("./groups");
const mongoose = require("mongoose");
const GroupMappingModel = require("../groupMapping/groupMapping");

module.exports = {
  CreateGroup: async (req, res) => {
    try {
      let data = req.body["one_health_msg"];
      console.log("data", data);
      let result;
      if (!data.name) return Helper.ResponseFormat(res, false, {});
      if (!data._id) result = await GroupModel.Model.create(data);
      else {
        result = await GroupModel.Model.findOneAndUpdate(
          {
            _id: mongoose.Types.ObjectId(data._id)
          },
          {
            $set: {
              name: data.name,
              active: data.active
            }
          },
          {
            new: true
          }
        );
      }
      return Helper.ResponseFormat(res, true, result);
    } catch (error) {
      console.log("err", error);
      return Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
    }
  },
  GetList: async (req, res) => {
    try {
      let options = (req.query.query && JSON.parse(req.query.query)) || {};
      let headers = req.headers;
      let limit = parseInt(headers["limit"]) || 10,
        page = parseInt(headers["page"]) || 1,
        sort = {
          created_time: -1
        };
      let skip = (page - 1) * limit;

      let data = await GroupModel.GetList(options, limit, skip, sort);
      return Helper.ResponseFormat(res, true, data);
    } catch (error) {
      return Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
    }
  },
  AddUserGroup: async (req, res, next) => {
    try {
      let data = req.body.one_health_msg;
      let groupId = req.params.id;
      if (!data.phones)
        return Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
      for (const element of data.phones) {
        let phone = "";
        if (element[0] == "0") phone = element;
        else if (element.indexOf("+84") > -1)
          phone = element.replace("+84", "0");
        else phone = "0" + element;
        await GroupMappingModel.AddGroupUser(groupId, phone);
      }
      return Helper.ResponseFormat(res, true);
    } catch (error) {
      console.log("???", error);
      return Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
    }
  },
  UserInGroup: async (req, res, next) => {
    try {
      let headers = req.headers;
      let limit = parseInt(headers["limit"]) || 10,
        page = parseInt(headers["page"]) || 1,
        sort = {
          created_time: -1
        },
        groupId = req.params.id;
      let skip = (page - 1) * limit;
      let result = await GroupMappingModel.GetList(groupId, limit, skip, sort);
      return Helper.ResponseFormat(res, true, result);
    } catch (error) {
      return Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
    }
  },
  DeleteGroup: async (req, res) => {
    try {
      let groupId = req.params.id;
      await GroupModel.Model.findByIdAndUpdate(
        {
          _id: mongoose.Types.ObjectId(groupId)
        },
        {
          $set: {
            delete: true
          }
        }
      );
      return Helper.ResponseFormat(res, true);
    } catch (error) {
      return Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
    }
  },
  DeleteUserInGroup: async (req, res) => {
    try {
      let groupId = req.params.groupId;
      let userId = req.params.userId;

      let result = await GroupMappingModel.Model.findOneAndUpdate(
        {
          user: userId
        },
        {
          $pull: {
            groups: groupId
          }
        }
      );
      console.log("result 123123", result);
      return Helper.ResponseFormat(res, true, result);
    } catch (error) {
      console.log("test", error);
      return Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
    }
  },
  GetUserPhones: async (req, res) => {
    try {
      let groupId = req.params.groupId;
      let results = await GroupMappingModel.Model.aggregate()
        .match({
          groups: groupId
        })
        .lookup({
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user"
        })
        .unwind({
          path: "$user",
          preserveNullAndEmptyArrays: true
        })
        .match({
          "user.status": 2
        })
        .project({
          "user.username": 1
        });
      let phones = results.map(element => {
        return element.user && element.user.username;
      });

      return Helper.ResponseFormat(res, true, phones);
    } catch (error) {
      console.log("???", error);
      return Helper.ResponseFormat(res, false, {}, Error.GetError("002"));
    }
  }
};
