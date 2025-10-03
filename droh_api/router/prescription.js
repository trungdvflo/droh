/**
 * Created by Admin on 4/23/2017.
 */
/**
 * Created by Admin on 3/20/2017.
 */
try {
  var express = require("express");
  var router = express.Router();
  var PrescriptionController = require("../controllers/prescription");
  var Helper = require("../helper/helper");
  var Error = require("../helper/error");

  var TokenSecuriy = require("../helper/token_security");
  // config file
  var nconf = require("nconf");
  nconf
    .argv()
    .env()
    .file({
      file: appRoot + "/config/config.json"
    });

  var tokenCheck = false;
  if (nconf.get("token_check")) {
    if (nconf.get("token_check") == 1) {
      tokenCheck = true;
    }
  }

  /*
   * Api call from by pharmacy begin
   * Begin
   */
  router
    .route("/order/:code")
    .get(function(req, res, next) {
      console.log("order code");
      var token = req.headers.token === undefined ? "" : req.headers.token;
      var system = req.headers.system;
      if (system && system.toString().toLowerCase() == "his") {
        // Check token his- pharmacy
        console.log("");
        TokenSecuriy.HisTokenCheck(token, function(result) {
          if (!result) {
            Helper.ResponseFormat(
              res,
              false, {},
              Error.GetError("007", "Token invalid or expire")
            );
            return;
          }

          if (result.status == true) {
            PrescriptionController.PrescriptionFindCodeOrder(req, res);
          } else {
            Helper.ResponseFormat(
              res,
              false, {},
              Error.GetError("007", "Token invalid or expire")
            );
          }
        });
      } else {
        // Check token mobile
        if (tokenCheck) {
          TokenSecuriy.CheckToken(token, function(result) {
            if (result.status == true) {
              PrescriptionController.PrescriptionFindCodeOrder(req, res);
            } else {
              if (
                (req.url.toString().toUpperCase() == "/USERS" &&
                  req.method.toString() == "POST") ||
                (req.url.toString().toUpperCase() == "/USERS/LOGIN" &&
                  req.method.toString() == "POST") ||
                req.url
                .toString()
                .toUpperCase()
                .indexOf("/VERIFY") > -1 ||
                (req.url.toString().toUpperCase() == "/users/doctor" &&
                  req.method.toString() == "POST") ||
                (req.url.toString().toUpperCase() == "/users/patient" &&
                  req.method.toString() == "POST")
              ) {
                next();
              } else {
                Helper.ResponseFormat(
                  res,
                  false, {},
                  Error.GetError("007", "Token invalid or expire")
                );
              }
            }
          });
        } else {
          PrescriptionController.PrescriptionFindCodeOrder(req, res);
        }
      }
    })
    .put(function(req, res, next) {
      var token = req.headers.token === undefined ? "" : req.headers.token;
      var system = req.headers.system;
      if (system && system.toString().toLowerCase() == "his") {
        // Check token his- pharmacy
        TokenSecuriy.HisTokenCheck(token, function(result) {
          if (!result) {
            Helper.ResponseFormat(
              res,
              false, {},
              Error.GetError("007", "Token invalid or expire")
            );
            return;
          }

          if (result.status == true) {
            PrescriptionController.PharmacyUpdateStatus(req, res);
          } else {
            Helper.ResponseFormat(
              res,
              false, {},
              Error.GetError("007", "Token invalid or expire")
            );
          }
        });
      } else {
        // Check token mobile
        if (tokenCheck) {
          TokenSecuriy.CheckToken(token, function(result) {
            if (result.status == true) {
              PrescriptionController.PharmacyUpdateStatus(req, res);
            } else {
              if (
                (req.url.toString().toUpperCase() == "/USERS" &&
                  req.method.toString() == "POST") ||
                (req.url.toString().toUpperCase() == "/USERS/LOGIN" &&
                  req.method.toString() == "POST") ||
                req.url
                .toString()
                .toUpperCase()
                .indexOf("/VERIFY") > -1 ||
                (req.url.toString().toUpperCase() == "/users/doctor" &&
                  req.method.toString() == "POST") ||
                (req.url.toString().toUpperCase() == "/users/patient" &&
                  req.method.toString() == "POST")
              ) {
                next();
              } else {
                Helper.ResponseFormat(
                  res,
                  false, {},
                  Error.GetError("007", "Token invalid or expire")
                );
              }
            }
          });
        } else {
          PrescriptionController.PharmacyUpdateStatus(req, res);
        }
      }
    });

  /*
   * Api call from by pharmacy begin
   * End
   */

  router.use(function timeLog(req, res, next) {
    TokenSecuriy.CheckTokenRequest(req, res, next);
  });

  router.put("/change-status", function(req, res, next) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(res, false);
      Error.GetError("001", "Request invalid format");
      return;
    }

    PrescriptionController.ChangeStatus(req, res);
  });

  router.route("/find/callOrChat").post(function(req, res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(
        res,
        false, {},
        Error.GetError("001", "Request invalid format")
      );
      return;
    }

    PrescriptionController.FindByCallHistoryOrChat(req, res);
  });

  router
    .route("/stat")
    .get(PrescriptionController.StatPrescriptionByDayMonthYear);
  /*
   *  Func Update Status Order (From His)
   */

  router
    .route("/:id/order/status")
    .get(function(req, res, next) {
      console.log("other order");
    })
    .put(function(req, res) {
      var body = Helper.RequestFormatBody(req);
      if (!body.result) {
        Helper.ResponseFormat(
          res,
          false, {},
          Error.GetError("001", "Request invalid format")
        );
        return;
      }

      PrescriptionController.UpdateStatusOrder(req, res);
    });

  router.route("/havePassword").post(function(req, res) {
    var body = Helper.RequestFormatBody(req);
    if (!body.result) {
      Helper.ResponseFormat(
        res,
        false, {},
        Error.GetError("001", "Request invalid format")
      );
      return;
    }

    PrescriptionController.CreateWithPassword(req, res);
  });

  router
    .route("/")
    .get(PrescriptionController.GetAll)
    .post(function(req, res, next) {
      var body = Helper.RequestFormatBody(req);
      if (!body.result) {
        Helper.ResponseFormat(res, false);
        Error.GetError("001", "Request invalid format");
        return;
      }

      PrescriptionController.Create(req, res);
    })
    .put()
    .delete();

  router
    .route("/:id")
    .get(PrescriptionController.FindOneByID)
    .post()
    // .patch(PrescriptionController.UpdatePres)
    .put(function(req, res, next) {
      var body = Helper.RequestFormatBody(req);
      if (!body.result) {
        Helper.ResponseFormat(res, false);
        Error.GetError("001", "Request invalid format");
        return;
      }

      PrescriptionController.UpdateByID(req, res);
    })
    .delete(PrescriptionController.DeleteByID);

  module.exports = router;
} catch (ex) {
  console.log(ex);
}