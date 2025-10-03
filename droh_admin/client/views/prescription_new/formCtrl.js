angular
  .module("myApp")
  .controller("DetailPrescriptionCtrl", function(
    $filter,
    $localStorage,
    $scope,
    $http,
    $location,
    commonService,
    $routeParams,
    PromotionCodeService,
    $cookies,
    $mdDialog
  ) {
    var PREFIX_URL = commonService.PREFIX_SERVER_URL;
    var API_GET_DETAIL = PREFIX_URL + "/api/prescription/";
    var API_GET_USER = PREFIX_URL + "/users/username/";
    var API_SEARCH_MEDICINE = PREFIX_URL + "/drugs/find-original-name";
    var API_DELIVERY = PREFIX_URL + "/api/prescription/delivery/";
    $scope.init = function() {
      $scope.showModal = false;
      $scope.image = $scope.devImg;
      $scope.headers = {
        oh_token: $localStorage.token
      };
      $scope.medicine = {};
      $scope.id = $scope.id = $routeParams.id;
      if ($scope.id.length >= 24) {
        getDetail($scope.id, $scope.headers);
      } else {
        $scope.new = true;
        $scope.pres = {
          amount: "",
          medicines: [],
          phone: ""
        };
      }
    };
    $scope.usage = [
      "Dán",
      "Đặt",
      "Đeo",
      "Hít",
      "Khí",
      "dung",
      "Lăn",
      "Mũi",
      "Ngậm",
      "Nhai",
      "Nhỏ",
      "Rửa",
      "Súc",
      "Thoa",
      "Thụt",
      "Tiêm",
      "Truyền",
      "Uống",
      "Xịt"
    ];

    $scope.units = [
      "Bình",
      "Ống",
      "Chai",
      "Đĩa",
      "Gram",
      "Hộp",
      "Túi",
      "Thùng",
      "Bọc",
      "Viên",
      "ml",
      "Gói",
      "Tuýp",
      "Lọ",
      "Ống hít",
      "Thỏi",
      "Vỉ",
      "Giọt"
    ];
    $scope.viewImg = function(url) {
      if (url) $scope.image = url;
    };
    $scope.addMedicine = function() {
      console.log("=============>", $scope);
      if ($scope.medicine) {
        let exist = ($scope.pres.medicines || []).some(item => {
          return item.id === $scope.medicine.id;
        });
        if (exist) {
          alert("Thuốc này đã có trong danh sách !");
        } else {
          let medicalInfo = $scope.medicine._med;
          let totalInput = $scope.medicine.total;
          let totalMoney = medicalInfo.price * totalInput;
          let currentMoney = "0";
          if ($scope.pres.amount && $scope.pres.amount !== "") {
            currentMoney = $scope.pres.amount.replace(/,/g, "");
          }
          $scope.pres.amount = (
            (isNaN(parseFloat(currentMoney)) ? 0 : parseFloat(currentMoney)) +
            totalMoney
          ).toLocaleString();
          $scope.pres.medicines.push(angular.copy($scope.medicine));
        }
      }
    };
    $scope.search = function() {
      if ($scope.pres.phone) {
        $http({
          method: "GET",
          url: API_GET_USER + $scope.pres.phone,
          headers: $scope.headers
        }).then(function(success) {
          if (
            success &&
            success.data &&
            success.data.one_health_msg &&
            success.data.one_health_msg[0]
          ) {
            $scope.user = success.data.one_health_msg[0];
            $scope.pres.buyer = $scope.user._id;
          }
        });
      }
    };
    $scope.save = function() {
      if ($scope.pres) {
        if (!$scope.pres.amount || $scope.pres.amount < 0) {
          error("Vui lòng nhập số tiền");
          return;
        }
        // if ($scope.pres._id && $scope.pres.status == "NEW")
        $scope.pres.status = "WAITING";
        let data = { ...$scope.pres };
        data["amount"] = Math.ceil(
          parseFloat(data["amount"].replace(/\,/g, ""))
        );
        saveData(data, $scope.headers);
      }
    };
    $scope.back = function() {
      $location.path(`/new-prescription`);
    };
    function saveData(pres, headers) {
      $http({
        method: "PATCH",
        url: API_GET_DETAIL,
        headers: headers,
        data: {
          one_health_msg: pres
        }
      }).then(
        function(success) {
          console.log("??", success);
          $location.path(`/new-prescription`);
        },
        function(err) {
          console.log("Err", err);
        }
      );
    }
    $scope.changeMed = function(name) {
      searchMedicine(name);
    };
    $scope.choose = function(item) {
      if (item) {
        $scope.medicine.name = item.proprietary_name;
        $scope.medicine.id = item.drug_material_id;
        $scope.medicine._med = item;
        $scope.medicines = [];
      }
    };
    $scope.delivery = function() {
      $http({
        method: "POST",
        url: `${API_DELIVERY}${$scope.pres._id}`,
        headers: $scope.headers
      }).then(
        function(success) {
          if (success && success.data && success.data.one_health_msg) {
            console.log("asa", success);
            $scope.pres.status = "DELIVERING";
          }
        },
        function(err) {
          console.log("Err", err);
        }
      );
    };
    $scope.removeMedicine = function(item, index) {
      let subPrice = item._med.price * item.total;
      let currentMoney;
      if ($scope.pres.amount && $scope.pres.amount !== "") {
        currentMoney = $scope.pres.amount.replace(/,/g, "");
      }
      $scope.pres.amount = (
        parseFloat(currentMoney) - subPrice
      ).toLocaleString();
      $scope.pres.medicines.splice(index, 1);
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

    function searchMedicine(name) {
      $http({
        method: "POST",
        url: API_SEARCH_MEDICINE,
        data: {
          one_health_msg: {
            original_search: name
          }
        },
        headers: $scope.headers
      }).then(
        function(success) {
          if (success && success.data && success.data.one_health_msg) {
            console.log("asa", success);
            $scope.medicines = success.data.one_health_msg.splice(0, 10);
          }
        },
        function(err) {
          console.log("Err", err);
        }
      );
    }

    function getDetail(id, headers) {
      $http({
        method: "GET",
        url: API_GET_DETAIL + id,
        headers: headers
      }).then(
        function(success) {
          if (success && success.data && success.data.one_health_msg) {
            $scope.pres = success.data.one_health_msg;
            $scope.user = $scope.pres.buyer;
            $scope.address = $scope.pres.address;
            $scope.info = $scope.pres.info;
            $scope.images = $scope.pres.images.map(e => {
              e = e + `?oh_token=${$localStorage.token}`;
              return e;
            });
            $scope.pres.medicines = $scope.pres.medicines || [];
            console.log("pres", $scope.pres);
          }
        },
        function(err) {
          console.log("Err", err);
        }
      );
    }
  });
