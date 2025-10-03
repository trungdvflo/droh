angular
  .module("myApp")
  .controller("VoucherTypeDetailCtrl", function(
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
    var VOUCHER_TYPE_API = PREFIX + "/api/voucher-type",
      DETAIL_VOUCHER = PREFIX + "/api/voucher-type/",
      API_UPLOAD_IMG = PREFIX + "/images/create-image",
      API_LIST_PROMOTION_ACTIVE = PREFIX + "/api/promotion/list",
      API_LIST_GROUP = PREFIX + "/api/user/groups",
      API_LIST_POINT_TYPE = PREFIX + "/api/pointAccount/types";

    $scope.init = function() {
      init($scope.id);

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
      $location.path("/voucher-type");
    };
    $scope.changePromotion = function(promoId) {
      if (promoId) $scope.voucher.codeThirdParty = null;
    };

    //image
    $scope.AddImageBanner = function(event) {
      $timeout(function() {
        angular
          .element(document.querySelector("#imgVoucherType"))
          .trigger("click");
      }, 50);
    };
    angular
      .element(document.querySelector("#imgVoucherType"))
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
      console.log("$scope", $scope);
      let method = "";
      let requestApi = VOUCHER_TYPE_API;
      if ($scope.id === "create") {
        method = "POST";
      } else {
        method = "PUT";
        requestApi += "/" + $scope.id;
      }
      $http({
        method,
        headers: $scope.headers,
        url: requestApi,
        data: {
          one_health_msg: $scope.voucher
        }
      }).then(
        function(success) {
          if (success.data.error) {
            alert(`Has Error: ${success.data.error}`);
          } else {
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
                    imgType: "voucherType",
                    voucherTypeId: createId || editId
                  }
                }
              }).then(function(success) {});
            }

            $scope.cancel();
          }
        },
        function(err) {
          error(err);
        }
      );
      // $http({
      //   method: "PATCH",
      //   headers: $scope.headers,
      //   url: UPDATE_VOUCHER,
      //   data: {
      //     one_health_msg: $scope.voucher
      //   }
      // }).then(
      //   function(success) {
      //     // Add Image to Voucher.
      //     var createId =
      //       success.data &&
      //       success.data.one_health_msg &&
      //       success.data.one_health_msg._id;
      //     var editId = $scope.voucher._id;

      //     if (
      //       $scope.banner_img.length > 0 &&
      //       $scope.banner_img[0].url &&
      //       (createId || (editId && $scope.addNewBanner))
      //     ) {
      //       $http({
      //         method: "POST",
      //         url: API_UPLOAD_IMG,
      //         data: {
      //           one_health_msg: {
      //             image: $scope.banner_img[0].url,
      //             imgType: "voucher",
      //             voucherId: createId || editId
      //           }
      //         }
      //       }).then(function(success) {});
      //     }

      //     $scope.cancel();
      //   },
      //   function(err) {
      //     error(err);
      //   }
      // );
    };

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
          } catch (ex) {
            console.log("Something went wrong !", ex);
          }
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

    function init(id) {
      $scope.voucher = {};

      if (id !== "create") {
        $scope.path = "Chi Tiết";
        $http({
          method: "GET",
          url: DETAIL_VOUCHER + id
        }).then(function(success) {
          if (success.data) {
            let {
              isUrBox,
              name,
              urBoxId,
              active
            } = success.data.one_health_msg;
            $scope.voucher.title = name;
            $scope.voucher.isUrBox = isUrBox;
            $scope.voucher.idUrBox = urBoxId;
            $scope.voucher.active = active;
            // var img = {};
            // if ($scope.voucher.imageUrl) {
            //   img = {
            //     id: $scope.voucher._id,
            //     url: $scope.voucher.imageUrl,
            //     deletable: true
            //   };
            //   delete $scope.voucher.imageUrl;
            // }
            // if (img.url) $scope.banner_img.push(img);
          }
        });
      } else {
        $scope.path = "Tạo Mới";
        $scope.voucher.active = true;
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
