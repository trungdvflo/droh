angular
  .module("myApp")
  .controller("VoucherDetailCtrl", function(
    $scope,
    $window,
    $http,
    $location,
    $filter,
    commonService,
    $routeParams,
    $cookies,
    $mdDialog,
    $timeout,
    $localStorage
  ) {
    $scope.id = $routeParams.id;
    //init

    var PREFIX = commonService.PREFIX_SERVER_URL;
    var UPDATE_VOUCHER = PREFIX + "/api/voucher/update",
      VOUCHER_TYPE_API = PREFIX + "/api/voucher-type";
    (DETAIL_VOUCHER = PREFIX + "/api/voucher/"),
      (API_UPLOAD_IMG = PREFIX + "/images/create-image"),
      (API_LIST_PROMOTION_ACTIVE = PREFIX + "/api/promotion/list"),
      (API_LIST_GROUP = PREFIX + "/api/user/groups"),
      (API_LIST_POINT_TYPE = PREFIX + "/api/pointAccount/types");

    $scope.init = function() {
      init($scope.id);

      getVoucherTypes();
      getPromotion();
      initTypePoints();

      $scope.headers = {
        oh_token: $localStorage.token
      };
      initListGroups($scope.headers);
      $scope.banner_img = [];

      $scope.conf = {
        thumbnails: true,
        inline: false,
        bubbles: true,
        imgBubbles: true,
        bgClose: false
      };
      $scope.methodBanner = {};
    };

    $scope.cancel = function() {
      $location.path("/voucher");
    };
    $scope.changePromotion = function(promoId) {
      if (promoId) $scope.voucher.codeThirdParty = null;
    };
    $scope.changeVoucherType = function(voucherTypeId) {
      console.log("======> VoucherTypeId", voucherTypeId);
    };

    //image
    $scope.AddImageBanner = function(event) {
      $timeout(function() {
        angular.element("#imgVoucher").trigger("click");
      }, 50);
    };
    angular
      .element(document.querySelector("#imgVoucher"))
      .on("change", imgaVoucher);
    $scope.delete = function(img, cb) {
      cb();
    };
    // gallery methods
    $scope.openGallery = function() {
      $scope.methodBanner.open();
    };
    // Similar to above function
    $scope.closeGallery = function() {
      $scope.methodBanner.close();
    };
    $scope.nextImg = function() {
      $scope.methodBanner.next();
    };
    $scope.prevImg = function() {
      $scope.methodBanner.prev();
    };

    //end imgae

    $scope.changeGroup = function(groupId) {
      $scope.group = groupId;
    };
    $scope.addUserGroup = function() {
      if ($scope.group && $scope.voucher.userGroups.indexOf($scope.group) < 0) {
        $scope.voucher.userGroups.push($scope.group);
      }
    };
    $scope.removeGroup = function(groupId) {
      var index = $scope.voucher.userGroups.indexOf(groupId);
      $scope.voucher.userGroups.splice(index, 1);
    };

    $scope.save = function() {
      var start = $("#voucherStart").val() || null;
      var end = $("#voucherEnd").val() || null;

      if (start && start.length <= 10)
        $scope.voucher.start = moment(start, "MM-DD-YYYY");
      else if (start) $scope.voucher.start = start;

      if (end && end.length <= 10)
        $scope.voucher.end = moment(end, "MM-DD-YYYY");
      else if (end) $scope.voucher.end = end;

      $scope.voucher.content = $(".editorcontent").htmlarea("html");
      if (!$scope.voucher.voucherTypeId) {
        alert("Vui lòng chọn loại voucher");
      } else {
        $http({
          method: "PATCH",
          headers: $scope.headers,
          url: UPDATE_VOUCHER,
          data: {
            one_health_msg: $scope.voucher
          }
        }).then(
          function(success) {
            // Add Image to Voucher.
            var createId =
              success.data &&
              success.data.one_health_msg &&
              success.data.one_health_msg._id;
            var editId = $scope.voucher._id;

            if (
              $scope.banner_img.length > 0 &&
              $scope.banner_img[0].url &&
              (createId || (editId && $scope.addNewBanner))
            ) {
              $http({
                method: "POST",
                url: API_UPLOAD_IMG,
                data: {
                  one_health_msg: {
                    image: $scope.banner_img[0].url,
                    imgType: "voucher",
                    voucherId: createId || editId
                  }
                }
              }).then(function(success) {});
            }

            $scope.cancel();
          },
          function(err) {
            error(err);
          }
        );
      }
    };

    //   $http({
    //     method: "PATCH",
    //     headers: $scope.headers,
    //     url: UPDATE_VOUCHER,
    //     data: {
    //       one_health_msg: $scope.voucher
    //     }
    //   }).then(
    //     function(success) {
    //       // Add Image to Voucher.
    //       var createId =
    //         success.data &&
    //         success.data.one_health_msg &&
    //         success.data.one_health_msg._id;
    //       var editId = $scope.voucher._id;

    //       if (
    //         $scope.banner_img.length > 0 &&
    //         $scope.banner_img[0].url &&
    //         (createId || (editId && $scope.addNewBanner))
    //       ) {
    //         $http({
    //           method: "POST",
    //           url: API_UPLOAD_IMG,
    //           data: {
    //             one_health_msg: {
    //               image: $scope.banner_img[0].url,
    //               imgType: "voucher",
    //               voucherId: createId || editId
    //             }
    //           }
    //         }).then(function(success) {});
    //       }

    //       $scope.cancel();
    //     },
    //     function(err) {
    //       error(err);
    //     }
    //   );
    // };

    function error(error) {
      $mdDialog.show(
        $mdDialog
          .alert()
          .clickOutsideToClose(true)
          .title("Thông báo")
          .textContent(error)
          .ariaLabel("Cảnh báo")
          .ok("Đóng")
      );
    }

    function imgaVoucher(evt) {
      if (evt.currentTarget.files[0]) {
        $scope.addNewBanner = true;
        var file = evt.currentTarget.files[0];
        var reader = new FileReader();
        $scope.banner_img = [];
        reader.onload = function(evt) {
          try {
            $scope.$apply(function($scope) {
              var id = Math.floor(Math.random() * 9999999999) + 1;
              var imgBase64 = {
                id: id,
                url: evt.target.result,
                deletable: true
              };
              $scope.banner_img.push(imgBase64);
            });
          } catch (ex) {}
        };
        reader.readAsDataURL(file);
      }
    }

    function getPromotion() {
      var headers = {
        oh_token: $localStorage.token,
        limit: 1000,
        sort: {
          created_time: "DESC"
        }
      };
      var enday = moment()
        .hours(0)
        .minutes(00)
        .seconds(01);
      var query = {
        active: true,
        delete: false,
        end: {
          $gte: new Date(enday)
        },
        options: "only one"
      };

      $http({
        method: "GET",
        url: API_LIST_PROMOTION_ACTIVE + "?query=" + JSON.stringify(query),
        headers: headers
      }).then(
        function(success) {
          if (success.data && success.data.one_health_msg) {
            $scope.promotions = success.data.one_health_msg.result;
          }
        },
        function(err) {}
      );
    }

    function getVoucherTypes() {
      var headers = {
        oh_token: $localStorage.token
      };
      $http({
        method: "GET",
        url: VOUCHER_TYPE_API + "/all",
        headers: headers
      }).then(
        function(success) {
          if (success.data && success.data.one_health_msg) {
            $scope.voucherTypes = success.data.one_health_msg;
          }
        },
        function(err) {}
      );
    }

    function init(id) {
      $scope.voucher = {
        start: "",
        end: ""
      };

      if (id !== "create") {
        $scope.path = "Chi Tiết";

        $http({
          method: "GET",
          url: DETAIL_VOUCHER + id
        }).then(function(success) {
          // console.log("=====>success", JSON.stringify(success));
          if (success.data) {
            $scope.voucher = success.data.one_health_msg;
            $scope.content = $scope.voucher.content;
            var img = {};
            if ($scope.voucher.imageUrl) {
              img = {
                id: $scope.voucher._id,
                url: $scope.voucher.imageUrl,
                deletable: true
              };
              delete $scope.voucher.imageUrl;
            }
            if (img.url) $scope.banner_img.push(img);
          }
        });
      } else {
        $scope.path = "Tạo Mới";
        $scope.voucher = {
          userGroups: []
        };
      }
    }

    function initListGroups(headers) {
      headers["limit"] = 1000;
      $http({
        method: "GET",
        url: API_LIST_GROUP,
        headers: headers
      }).then(
        function(success) {
          if (success.data) {
            $scope.groups = success.data.one_health_msg.result;
          }
        },
        function(err) {
          console.log("err", err);
        }
      );
    }

    function initTypePoints() {
      $http({
        url: API_LIST_POINT_TYPE,
        method: "GET"
      }).then(success => {
        if (success.data.result && success.data.result == "true") {
          $scope.pointTypes = success.data.one_health_msg;
          $scope.pointTypes.unshift({
            value: "Tất cả",
            key: null
          });
        }
      });
    }
  });
