angular
  .module("myApp")
  .factory("commonService", function(
    $http,
    $routeParams,
    $window,
    $location,
    $mdDialog,
    $storageService,
    $localStorage,
    $cookies
  ) {
    var showLoading = function() {
      $(".processing-modal").show();
    };
    var hideLoading = function() {
      $(".processing-modal").hide();
    };

    var uri = "data:application/vnd.ms-excel;base64,",
      template =
        '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>{worksheet}</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head><body><table>{table}</table></body></html>',
      base64 = function(s) {
        return $window.btoa(unescape(encodeURIComponent(s)));
      },
      format = function(s, c) {
        return s.replace(/{(\w+)}/g, function(m, p) {
          return c[p];
        });
      };

    function Success(result, notShowAlert) {
      var respData = result.data;
      var returnData = {};
      if (!respData && !notShowAlert) {
        ErrorHandle("Đã có lỗi xảy ra");
        return false;
      }

      if (respData.result == "false" && !notShowAlert) {
        returnData.error = respData.error;
        ErrorHandle("Đã có lỗi xảy ra");
        return false;
      }

      return respData.one_health_msg;
    }

    function ErrorHandle(msg) {
      // Use model popup
      alert(msg);
    }

    function checkSearchURL(scopeInput) {
      var search = $location.search();
      if (search.page) scopeInput.current_page = search.page;

      if (search.keyword) scopeInput.search = search.keyword;

      if (search.from) scopeInput.from = search.from;

      if (search.to) scopeInput.to = search.to;

      if (search.status) scopeInputs.status = search.status;
    }
    return {
      PREFIX_SERVER_URL: "https://dev-mobile.droh.co/droh-api", //https://dev-mobile.droh.co/droh-api
      PREFIX_SERVER_REPORT: "http://localhost:3300", //"https://dev-mobile.onehealth.vn:3300"
      PAYMENT_SERVER_URL: "https://dev-mobile.droh.co/payment",
      // PREFIX_HIS_URL: "https://api.onehealth.vn",
      PREFIX_ROOT_SERVER: "https://dev-mobile.droh.co",
      NOTI_URL: "https://dev-mobile.droh.co/notification",
      SOCIAL_URL: "https://dev-mobile.droh.co/droh-social",
      perpage: 25,
      format_date_time: "dd/MM/yyyy hh:mm",
      TIME_CLEAR_PHONE_RECHAGRE: 30000,
      callPage: function(total, limit, $scope) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = this.pagination(
          $scope.total_page,
          limit,
          3,
          $scope.current_page || 1
        );

        return $scope;
      },
      sendData: function(data, url, method, callback) {
        method = method || "POST";
        var params = {
          method: method,
          url: url
        };
        if (method == "GET" || method == "DELETE") {
          params.params = data;
        } else {
          params.data = data;
        }
        if (url.indexOf("/chat/count") > -1 && data.fake) {
          params.headers = {
            fake: true
          };
        }
        showLoading();
        return $http(params).then(
          function(result) {
            (callback || angular.noop)(null, result);
            hideLoading();
          },
          function(err) {
            (callback || angular.noop)(err);
            hideLoading();
          }
        );
      },
      sendRequest: function(data, url, method, callback) {
        var me = this;
        method = method || "POST";
        var params = {
          method: method,
          url: url
        };
        if (method == "GET" || method == "DELETE") {
          params.params = data;
        } else {
          params.data = data;
        }
        showLoading();
        return $http(params).then(
          function(result) {
            (callback || angular.noop)(result);
            hideLoading();
          },
          function(err) {
            (callback || angular.noop)(err);
            hideLoading();
          }
        );
      },
      sendDataWithPermission: function(
        permission,
        data,
        url,
        method,
        callback
      ) {
        data.permission = permission;
        return this.sendData(data, url, method, callback);
      },
      sendRequestWithPermission: function(
        permission,
        data,
        url,
        method,
        callback
      ) {
        data.permission = permission;
        return this.sendRequest(data, url, method, callback);
      },
      setPagination: function(itemlink, totalitem) {
        var me = this;
        var totalpage = Math.ceil(totalitem / me.perpage);
        return {
          totalitem: totalitem,
          perpage: me.perpage,
          totalpage: totalpage,
          link: itemlink
        };
      },
      addGlobalParam: function(params) {
        var page = $routeParams.page || 0;
        params.page = page;
        return params;
      },
      doSort: function($event, callback) {
        var $me = $($event.target).find("span.arrow");
        var data = $me.data();
        if (!data.field) return;
        var $parent = $me.closest("table");
        var direction =
          typeof data.direction == "undefined" ||
          data.direction == null ||
          data.direction == "down"
            ? "up"
            : "down";
        $parent
          .find("span.arrow")
          .data("direction", null)
          .removeClass("up down");
        $me.data("direction", direction).addClass(direction);
        callback({
          direction: direction,
          field: data.field
        });
      },
      genParamsURL: function(params) {
        var urlParam = params || {};
        var strParam = "";
        var symbol = "";
        for (key in urlParam) {
          if (urlParam[key]) {
            strParam += symbol + key + "=" + urlParam[key];
            symbol = "&";
          }
        }
        if (strParam > "") {
          strParam = "?" + strParam;
        }
        return strParam;
      },
      imageToBase64: function(file, callback) {
        var coolFile = {};

        function readerOnload(e) {
          var base64 = btoa(e.target.result);
          coolFile.base64 = base64;
          callback(coolFile);
        }

        var reader = new FileReader();
        reader.onload = readerOnload;

        //var file = file[0].files[0];
        coolFile.filetype = file.type;
        coolFile.size = file.size;
        coolFile.filename = file.name;
        reader.readAsBinaryString(file);
      },
      printElement: function(obj) {
        var mywindow = $window.open("", "", "");
        var str =
          "<html>" +
          '<head><meta charset="utf-8" />' +
          '<link rel="stylesheet" href="assets/css/print.css" type="text/css" media="all" />' +
          "<title>Doctor OH</title></head>" +
          "<body>" +
          '<div class="print-container">' +
          '<div style="text-align:center"><img src="/assets/img/logo.png" /></div>' +
          $(obj).html() +
          "</div>" +
          '<script type="text/javascript">window.print(); window.close()</script>' +
          "</body></html>";
        mywindow.document.write(str);
        mywindow.focus();
        return true;
      },
      getSearchOption: function(obj) {
        return {
          page: obj.current_page || 1,
          sort: obj.sort || null,
          name: obj.search_value || null,
          from: obj.from || null,
          to: obj.to || null,
          status: obj.status || null
        };
      },
      pagination: function(totalpage, perpage, margin, curpage) {
        function getList(curpage) {
          var start = curpage - margin - 1;
          var end = curpage + margin;
          if (start < 0) start = 0;
          if (end > totalpage) end = totalpage;
          var pages = [];
          for (var i = start; i < end; i++) {
            pages.push(i + 1);
          }
          return pages;
        }

        function getButtons() {
          return {
            havePrev: curpage - margin > 0 ? true : false,
            haveFirst: curpage - margin > 0 ? true : false,
            haveNext: curpage + margin <= totalpage ? true : false,
            haveLast: curpage + margin < totalpage ? true : false,
            haveMorePrev: curpage - margin - 1 > 0 ? true : false,
            haveMoreNext: curpage + margin + 1 < totalpage ? true : false
          };
        }

        function getParams(totalpage, perpage, margin, curpage) {
          var next = function(curpage) {
            var curpage = curpage + 1;
            if (curpage > totalpage) curpage = totalpage;
            return curpage;
          };
          var previous = function(curpage) {
            var curpage = curpage - 1;
            if (curpage < 0) curpage = 0;
            return curpage;
          };
          var morenext = function(curpage) {
            var curpage = curpage + margin * 2 + 1;
            if (curpage > totalpage) curpage = totalpage;
            return curpage;
          };
          var moreprevious = function(curpage) {
            var curpage = curpage - margin * 2 - 1;
            if (curpage < 1) curpage = 1;
            return curpage;
          };
          var content = function(curpage) {
            return getList(curpage);
          };
          return {
            curpage: curpage,
            totalpage: totalpage, //Math.ceil(total/perpage),
            first: 1,
            last: totalpage,
            next: next(curpage),
            previous: previous(curpage),
            morenext: morenext(curpage),
            moreprevious: moreprevious(curpage),
            content: content(curpage)
          };
        }
        return {
          button: getButtons(),
          page: getParams(totalpage, perpage, margin, curpage)
        };
      },
      showLoading: showLoading,
      hideLoading: hideLoading,
      checkSearchURL: checkSearchURL,
      Success: Success,
      ErrorHandel: ErrorHandle,
      ShowALert: function(msg) {
        $mdDialog.show(
          $mdDialog
            .alert()
            .parent(angular.element(document.querySelector("#dialogContainer")))
            .clickOutsideToClose(true)
            .title("Cảnh báo")
            .textContent(msg)
            .ok("Ok!")
        );
      },
      tableToExcel: function(tableId, worksheetName) {
        var table = $(tableId),
          ctx = {
            worksheet: worksheetName,
            table: table.html()
          },
          href = uri + base64(format(template, ctx));
        return href;
      },
      MONEY_PER_POINT: 20000,
      makeid: function() {
        var text = "";
        var possible =
          "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

        for (var i = 0; i < 16; i++)
          text += possible.charAt(Math.floor(Math.random() * possible.length));

        return text;
      },
      formatTime(strdate, format) {
        strdate = moment.utc(strdate, format);
        strdate = moment(strdate).add(3, "hours");
        return new Date(strdate);
        //return new Date(strdate).toUTCString();
      },
      invoiceType(invoiceType) {
        switch (invoiceType) {
          case "prescription":
            return "Toa thuốc";
          case "paraclinical":
            return "Cận lâm sàn";
          case "service":
            return "Dịch vụ";
          case "appointment":
            return "Lịch khám";
          case "chat":
            return "Chat";
          case "call_his":
            return "Gọi thoại";
          case "top-up":
            return "Top up";
          case "one_pay":
            return "Nạp thẻ cào";
          case "napas":
            return "Nạp thẻ ATM/Visa";
          case "oh_card":
            return "Nạp OH Card";
          case "epay_bank":
            return "Nạp thẻ Epay";
          case "nganluong":
            return "Nạp thẻ bằng tài khoản Ngân lượng";
          case "oh_foundation":
            return "Nạp thẻ DR.OH";
          case "schedule_appointment":
            return "đặt lịch khám bệnh viện";
          case "refund_schedule_appointment":
            return "Hoàn tiền đặt lịch khám bệnh viện";
          case "refund_prescription":
            return "Hoàn tiền toa thuốc";
          case "refund_paraclinical":
            return "Hoàn tiền cận lâm sàn";
          case "refund_service":
            return "Hoàn tiền dịch vụ";
          case "refund_appointment":
            return "Hoàn tiền lich khám";
          case "refund_other":
            return "Hoàn tiền khác";
          case "lixi":
            return "Lì xì";
          case "debit":
            return "Thu hồi điểm";
          case "promotion":
            return "Khuyến mãi";
          case "his_thuho_ngoaitru":
            return "Thu hộ ngoại trú";
          case "his_tamung_noitru":
            return "Tạm ứng nội trú";
          case "refund_from_his":
            return "Hoàn tiền từ his";
          case "his_thuho_toathuoc":
            return "Thu hộ toa thuốc";
          case "refund_his_thuho_toathuoc":
            return "Hoàn tiền thu hộ toa thuốc";
          case "refund_his_tamung_noitru":
            return "Hoàn tiền tạm ứng nội trú";
          case "refund_his_thuho_ngoaitru":
            return "Hoàn tiền thu hộ ngoại trú";
          default:
            return "";
        }
      },
      accoutingType(accoutingType) {
        switch (accoutingType) {
          case "revenue":
            return "Thu";
          case "expenditure":
            return "Chi";
          case "accreditative_mb_bank":
            return "Uỷ nhiệm chi MB bank";
          case "accreditative_vcb_bank":
            return "Uỷ nhiệm chi Vietcom bank";
          default:
            return "";
        }
      },
      orderStatus(input) {
        switch (input) {
          case "draft":
            return "Chờ xác nhận";
          case "wait_regis":
            return "Chờ ĐK";
          case "registed":
            return "Đã ĐK";
          case "cancel":
            return "Hủy";
          default:
            return "";
        }
      },
      ExchageVoucherStatus(exchageVoucherStatus) {
        switch (exchageVoucherStatus) {
          case "new":
            return "Mới";
          case "used":
            return "Đã sử dụng";
          case "expire":
            return "Hết hạn";
          default:
            return "";
        }
      },
      getCurrentUserId() {
        let cookie = $cookies.get("user");
        return cookie;
      },
      convertMoneyToText(SoTien) {
        let _this = this;
        var Tien = new Array(
          "",
          " nghìn",
          " triệu",
          " tỷ",
          " nghìn tỷ",
          " triệu tỷ"
        );
        var lan = 0;
        var i = 0;
        var so = 0;
        var KetQua = "";
        var tmp = "";
        var ViTri = new Array();
        if (SoTien < 0) return "Số tiền âm !";
        if (SoTien == 0) return "Không đồng !";
        if (SoTien > 0) {
          so = SoTien;
        } else {
          so = -SoTien;
        }
        if (SoTien > 8999999999999999) {
          //SoTien = 0;
          return "Số quá lớn!";
        }
        ViTri[5] = Math.floor(so / 1000000000000000);
        if (isNaN(ViTri[5])) ViTri[5] = "0";
        so = so - parseFloat(ViTri[5].toString()) * 1000000000000000;
        ViTri[4] = Math.floor(so / 1000000000000);
        if (isNaN(ViTri[4])) ViTri[4] = "0";
        so = so - parseFloat(ViTri[4].toString()) * 1000000000000;
        ViTri[3] = Math.floor(so / 1000000000);
        if (isNaN(ViTri[3])) ViTri[3] = "0";
        so = so - parseFloat(ViTri[3].toString()) * 1000000000;
        ViTri[2] = parseInt(so / 1000000);
        if (isNaN(ViTri[2])) ViTri[2] = "0";
        ViTri[1] = parseInt((so % 1000000) / 1000);
        if (isNaN(ViTri[1])) ViTri[1] = "0";
        ViTri[0] = parseInt(so % 1000);
        if (isNaN(ViTri[0])) ViTri[0] = "0";
        if (ViTri[5] > 0) {
          lan = 5;
        } else if (ViTri[4] > 0) {
          lan = 4;
        } else if (ViTri[3] > 0) {
          lan = 3;
        } else if (ViTri[2] > 0) {
          lan = 2;
        } else if (ViTri[1] > 0) {
          lan = 1;
        } else {
          lan = 0;
        }
        for (i = lan; i >= 0; i--) {
          tmp = _this.DocSo3ChuSo(ViTri[i]);
          KetQua += tmp;
          if (ViTri[i] > 0) KetQua += Tien[i];
          if (i > 0 && tmp.length > 0) KetQua += ","; //&& (!string.IsNullOrEmpty(tmp))
        }
        if (KetQua.substring(KetQua.length - 1) == ",") {
          KetQua = KetQua.substring(0, KetQua.length - 1);
        }
        KetQua = KetQua.substring(1, 2).toUpperCase() + KetQua.substring(2);

        KetQua = KetQua.replace(",", "");
        return KetQua; //.substring(0, 1);//.toUpperCase();// + KetQua.substring(1);
      },
      DocSo3ChuSo(baso) {
        var tram;
        var chuc;
        var donvi;
        var KetQua = "";
        var ChuSo = new Array(
          " không ",
          " một ",
          " hai ",
          " ba ",
          " bốn ",
          " năm ",
          " sáu ",
          " bảy ",
          " tám ",
          " chín "
        );

        tram = parseInt(baso / 100);
        chuc = parseInt((baso % 100) / 10);
        donvi = baso % 10;
        if (tram == 0 && chuc == 0 && donvi == 0) return "";
        if (tram != 0) {
          KetQua += ChuSo[tram] + " trăm ";
          if (chuc == 0 && donvi != 0) KetQua += " linh ";
        }
        if (chuc != 0 && chuc != 1) {
          KetQua += ChuSo[chuc] + " mươi";
          if (chuc == 0 && donvi != 0) KetQua = KetQua + " linh ";
        }
        if (chuc == 1) KetQua += " mười ";
        switch (donvi) {
          case 1:
            if (chuc != 0 && chuc != 1) {
              KetQua += " mốt ";
            } else {
              KetQua += ChuSo[donvi];
            }
            break;
          case 5:
            if (chuc == 0) {
              KetQua += ChuSo[donvi];
            } else {
              KetQua += " lăm ";
            }
            break;
          default:
            if (donvi != 0) {
              KetQua += ChuSo[donvi];
            }
            break;
        }
        return KetQua;
      },
      getPermission() {
        return $storageService.getSessionStorage("permission_by_user");
      },
      getLocalStorageByKey(key) {
        if (!key) {
          return null;
        }
        return window.localStorage.getItem(key);
      },
      setLocalStorageByKey(key, value) {
        if (!key || !value) {
          return null;
        }
        return window.localStorage.setItem(key, value);
      },
      templateExportName(input) {
        switch (input) {
          case "revenue":
            return "ACCOUNTING_PDF";
          case "expenditure":
            return "EXPENDITURE_PDF";
          case "accreditative_mb_bank":
            return "ACCREDITATIVE_MB_PDF";
          case "accreditative_vcb_bank":
            return "ACCREDITATIVE_VCB_PDF";
        }
      },
      convertToMinus(miliseconds) {
        if (isNaN(miliseconds) || miliseconds == 0 || miliseconds < 0) {
          return 0;
        }
        return miliseconds / 1000;
      },
      ExportServer(url, params, exportType) {
        return new Promise(resolve => {
          params.export = exportType;
          if (Array.isArray(params.invoiceType)) {
            params.invoiceType = JSON.stringify(params.invoiceType);
          }
          let exportURL = url + "?";
          let symbol = "";
          for (let key in params) {
            exportURL += symbol + key + "=" + params[key];
            symbol = "&";
          }
          return resolve(
            (exportURL += symbol + "oh_token=" + $localStorage.token)
          );
        });
      },
      MilisecondsToTime(duration) {
        var milliseconds = parseInt((duration % 1000) / 100),
          seconds = parseInt((duration / 1000) % 60),
          minutes = parseInt((duration / (1000 * 60)) % 60),
          hours = parseInt((duration / (1000 * 60 * 60)) % 24);

        hours = hours < 10 ? 0 + hours : hours;
        minutes = minutes < 10 ? 1 + minutes : minutes;
        seconds = seconds < 10 ? 0 + seconds : seconds;

        return {
          hours: hours,
          minutes: minutes,
          seconds: seconds,
          miliseconds: milliseconds
        };
      },
      ListVoucherStatus() {
        return [
          {
            key: "",
            value: "Tất cả"
          },
          {
            key: "used",
            value: "Đã sử dụng"
          },
          {
            key: "expire",
            value: "Hết hạn"
          },
          {
            key: "new",
            value: "Mới"
          }
        ];
      }
    };
  });
