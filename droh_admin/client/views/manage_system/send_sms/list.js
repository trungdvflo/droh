/**
 * Created by Admin on 5/9/2017.
 */
angular
  .module("myApp")
  .controller("SendSMSController", function(
    $scope,
    $http,
    $location,
    $routeParams,
    UserService,
    $timeout,
    $mdDialog,
    GroupUserService,
    commonService
  ) {
    const PREFIX = "/order-notify";
    const API_ENDPOINT = `${commonService.PREFIX_SERVER_URL}${PREFIX}`;
    const LIMIT_RECORD = 10;
    $scope.current_page = 1;

    $scope.$watch("current_page", async function(newVal, oldVal) {
      if (newVal !== oldVal) {
        await getGroupList();
      }
    });

    function callApi(url, method, data = {}) {
      return new Promise((resolve, reject) => {
        if (typeof url !== "string" || url === "") {
          return reject(new Error("url không hợp lệ !"));
        }
        const allowMethods = ["get", "post", "put", "patch", "delete"];
        if (
          typeof method !== "string" ||
          !allowMethods.includes(method.toLowerCase())
        ) {
          return reject(new Error("method không hợp lệ !"));
        }
        return $http({
          url,
          method: method.toUpperCase(),
          data
        })
          .then(suc => {
            const checkResFromServer = suc && suc.status === 200;
            const checkOHApiSuccess =
              typeof suc.data === "object" &&
              suc.data !== null &&
              suc.data.result == "true" &&
              suc.data.status == 200;
            const checkHasData = suc.data.hasOwnProperty("one_health_msg");
            if (checkResFromServer && checkOHApiSuccess && checkHasData) {
              return resolve(suc.data.one_health_msg);
            }
            if (
              suc.data.hasOwnProperty("error") &&
              typeof suc.data.error.description === "string" &&
              suc.data.error.description !== ""
            ) {
              return reject(new Error(suc.data.error.description));
            }
            reject(suc);
          })
          .catch(err => {
            reject(err);
          });
      });
    }

    async function Init() {
      await getGroupList();
    }

    async function getGroupList() {
      const queryString = getQueryString();
      try {
        $scope.list = await callApi(API_ENDPOINT + queryString, "GET");
        if ($scope.list && $scope.list.hasOwnProperty("total")) {
          pagination($scope.list.total);
        }
        $scope.$apply();
      } catch (error) {
        console.error("[Init] Error ", error);
        alert("Có lỗi xảy ra !");
      }
    }

    async function getOrderStatusByType(orderType) {
      let result = [];
      try {
        const requestUrl = API_ENDPOINT + `/get-status/${orderType}`;
        const method = "GET";
        const fetchData = await callApi(requestUrl, method);
        if (fetchData instanceof Array && fetchData.length > 0) {
          result = [...fetchData];
        }
      } catch (error) {
        console.error("[getOrderStatusByType]", error);
      }
      return result;
    }

    function getOrderTypeSelector() {
      return $scope.list.orderType.reduce((rs, item) => {
        const newItem = {
          key: item,
          value: $scope.getClearOrderType(item)
        };
        rs.push(newItem);
        return rs;
      }, []);
    }

    function getOrderStatusSelector(source = []) {
      if (source instanceof Array && source.length > 0) {
        return source.reduce((rs, item) => {
          const newItem = {
            key: item,
            value: $scope.getClearOrderStatus(item)
          };
          rs.push(newItem);
          return rs;
        }, []);
      }
      return $scope.list.orderStatus.reduce((rs, item) => {
        const newItem = {
          key: item,
          value: $scope.getClearOrderStatus(item)
        };
        rs.push(newItem);
        return rs;
      }, []);
    }

    function getQueryString() {
      const targetPhone = $scope.txtSearchPhone;
      const targetGroup = $scope.txtSearchGroupName;
      let result = `?page=${$scope.current_page}&limit=${LIMIT_RECORD}`;
      if (targetPhone && targetPhone !== "") {
        result += `&phone_number=${targetPhone}`;
      }
      if (targetGroup && targetGroup !== "") {
        result += `&group_name=${targetGroup}`;
      }
      return result;
    }

    function pagination(total) {
      $scope.total_page = Math.ceil(total / LIMIT_RECORD);
      $scope.paging = commonService.pagination(
        $scope.total_page,
        LIMIT_RECORD,
        3,
        $scope.current_page || 1
      );
    }

    function refreshUI() {
      $timeout(function() {
        $scope.$apply();
      }, 0);
    }

    $scope.convertDateToString = function(isoDate) {
      let result = "";
      const date = new Date(isoDate);
      result += `${date.getDate()}/${date.getMonth() +
        1}/${date.getFullYear()} ${date.getHours()}:${date.getMinutes()}`;
      return result;
    };

    $scope.getClearOrderType = function(rawType) {
      // ['examination', 'normal', 'request_paraclinical', 'prescription', 'sale_prescription', 'take_blood']
      let result = "";
      switch (rawType) {
        case "sale_prescription": {
          result = "Bán thuốc qua toa";
          break;
        }
        case "take_blood": {
          result = "Lấy máu tại nhà";
          break;
        }
        default: {
          result = "Không xác định";
        }
      }
      return result;
    };

    $scope.getClearOrderStatus = function(rawStatus) {
      // ['draft','expired','wait_regis','call_regis','registed','reg_locus','cancel','refund','done']
      let result = "";
      switch (rawStatus) {
        case "draft": {
          result = "Mới tạo";
          break;
        }
        case "wait_regis": {
          result = "Đợi xác nhận";
          break;
        }
        case "call_regis": {
          result = "Gọi xác nhận";
          break;
        }
        case "registed": {
          result = "Đã xác nhận";
          break;
        }
        case "reg_locus": {
          result = "Locus";
          break;
        }
        case "cancel": {
          result = "Đã huỷ";
          break;
        }
        case "refund": {
          result = "Đã hoàn tiền";
          break;
        }
        case "done": {
          result = "Hoàn thành";
          break;
        }
        case "expired": {
          result = "Đã hết hạn";
          break;
        }
        default: {
          result = "Không xác định";
        }
      }
      return result;
    };

    $scope.createOrUpdatePopup = function(index, groupId) {
      const isUpdate = index !== undefined && groupId;
      const popupSetting = {
        title: "Thêm nhóm mới",
        successBtn: "Tạo"
      };
      if (isUpdate) {
        popupSetting["title"] = "Thông tin chi tiết";
        popupSetting["successBtn"] = "Cập nhật";
        popupSetting["groupDetail"] = { ...$scope.list.data[index] };
      }

      return $mdDialog
        .show({
          locals: {
            popupSetting,
            orderTypes: getOrderTypeSelector()
          },
          templateUrl:
            "client/views/manage_system/send_sms/popups/create_or_update.html",
          controller: function(scope, locals) {
            function isSearching() {
              return scope.txtSearchPhone !== "" &&
                scope.hasOwnProperty("allPhones")
                ? true
                : false;
            }

            scope.$watch("newGroupData.type", async function(newVal, oldVal) {
              try {
                if (!newVal) {
                  scope.orderStatuses = [];
                } else if (newVal !== oldVal) {
                  const orderType = scope.newGroupData.type;
                  const orderStatus = await getOrderStatusByType(orderType);
                  if (orderStatus instanceof Array && orderStatus.length > 0) {
                    scope.orderStatuses = [
                      ...getOrderStatusSelector(orderStatus)
                    ];
                  }
                }
                refreshUI();
              } catch (error) {
                console.error("$watch newGroupData.type", error);
              }
            });

            scope.init = async function() {
              try {
                scope.orderTypes = [...locals.orderTypes];
                scope.orderStatuses = [];
                scope.popupSetting = { ...locals.popupSetting };
                scope.newGroupData = {
                  name: "",
                  active: true,
                  phones: []
                };
                if (scope.popupSetting.hasOwnProperty("groupDetail")) {
                  const {
                    active,
                    groupName,
                    orderStatus,
                    orderType,
                    phones
                  } = scope.popupSetting.groupDetail;
                  scope.newGroupData["name"] = groupName;
                  scope.newGroupData["active"] = active;
                  scope.newGroupData["phones"] = phones;
                  scope.newGroupData["status"] = orderStatus;
                  scope.newGroupData["type"] = orderType;
                  const fetchOrder = await getOrderStatusByType(orderType);
                  if (fetchOrder instanceof Array && fetchOrder.length > 0) {
                    scope.orderStatuses = [
                      ...getOrderStatusSelector(fetchOrder)
                    ];
                  }
                  refreshUI();
                }
              } catch (error) {
                console.error("scope.init ", error);
              }
            };

            scope.addPhone = function() {
              const regexPhone = /[0-9]{10,11}/gm;
              const newPhone = scope.newPhoneNumber;
              if (regexPhone.test(newPhone) === false) {
                alert("Số điện thoại không hợp lệ !");
                return;
              }
              let targetList = isSearching()
                ? scope.allPhones
                : scope.newGroupData.phones;
              const isExists = targetList.find(
                phoneItem => phoneItem === newPhone
              );
              if (isExists) {
                alert("Số điện thoại đã tồn tại !");
                return;
              }
              if (isSearching()) {
                scope.allPhones.push(newPhone);
              }
              scope.newGroupData.phones.push(newPhone);
              scope.newPhoneNumber = "";
            };

            scope.removePhone = function(ind) {
              if (isSearching()) {
                const removePhone = scope.newGroupData.phones[ind];
                scope.allPhones = [...scope.allPhones].filter(
                  phone => phone !== removePhone
                );
              }
              scope.newGroupData.phones.splice(ind, 1);
            };

            scope.searchPhone = function() {
              const targetPhone = scope.txtSearchPhone;
              const searchInputValid =
                targetPhone && targetPhone !== "" ? true : false;
              const clearSearch =
                typeof targetPhone === "string" &&
                targetPhone === "" &&
                scope.hasOwnProperty("allPhones")
                  ? true
                  : false;
              if (searchInputValid) {
                const isFirstCharacter =
                  scope.hasOwnProperty("allPhones") === false ||
                  scope.allPhones.length === 0
                    ? true
                    : false;
                if (isFirstCharacter) {
                  scope.allPhones = [...scope.newGroupData.phones];
                }
                scope.newGroupData.phones = [...scope.allPhones].filter(
                  phone => phone.indexOf(targetPhone) >= 0
                );
              } else if (clearSearch) {
                scope.newGroupData.phones = [...scope.allPhones];
                delete scope["allPhones"];
              }
            };

            scope.close = async function(action) {
              if (action === "save") {
                if (
                  !scope.newGroupData.type ||
                  scope.newGroupData.type === ""
                ) {
                  alert("Hãy chọn loại hoá đơn !");
                  return;
                }
                if (
                  !scope.newGroupData.status ||
                  scope.newGroupData.status === ""
                ) {
                  alert("Hãy chọn trạng thái hoá đơn !");
                  return;
                }
                const {
                  name,
                  type,
                  status,
                  active,
                  phones
                } = scope.newGroupData;
                const newGroupData = {
                  one_health_msg: {
                    groupName: name,
                    orderType: type,
                    orderStatus: status,
                    active,
                    phones: isSearching() ? scope.allPhones : phones
                  }
                };
                let addNewStatus;
                try {
                  if (scope.popupSetting.hasOwnProperty("groupDetail")) {
                    addNewStatus = await callApi(
                      API_ENDPOINT + `/${scope.popupSetting.groupDetail._id}`,
                      "PUT",
                      newGroupData
                    );
                  } else {
                    addNewStatus = await callApi(
                      API_ENDPOINT,
                      "POST",
                      newGroupData
                    );
                  }
                } catch (error) {
                  console.error("Request Error ", error);
                  if (error.message) {
                    alert(error.message);
                    return;
                  }
                  alert("Có lỗi xảy ra !");
                  return;
                }
                return $mdDialog.hide(addNewStatus);
              }
              return $mdDialog.hide(null);
            };
          }
        })
        .then(
          closeData => {
            if (closeData) {
              if (isUpdate) {
                $scope.list.data[index] = closeData;
              } else {
                $scope.list.data.push(closeData);
              }
            }
          },
          deny => {
            console.log("deny", deny);
          }
        )
        .catch(err => {
          console.error("[openCreateNewPopUp]", err);
        });
    };

    $scope.openDetailPopup = function(index, groupId) {
      return $mdDialog
        .show({
          locals: {
            groupDetail: $scope.list.data[index]
          },
          templateUrl:
            "client/views/manage_system/send_sms/popups/detail_and_update.html",
          controller: function(scope, locals) {
            scope.init = function() {
              scope.groupDetail = { ...locals.groupDetail };
            };

            scope.close = function(action) {
              return $mdDialog.hide(null);
            };

            console.log("scope", scope);
          }
        })
        .then(
          closeData => {
            if (closeData) {
              // do something
            }
          },
          deny => {
            console.log("deny", deny);
          }
        )
        .catch(err => {
          console.error("[openDetailPopup]", err);
        });
    };

    $scope.deleteGroup = async function(index, groupId) {
      return $mdDialog
        .show({
          locals: {
            title: "Xoá nhóm",
            message: "Bạn có chắc muốn xoá ?"
          },
          templateUrl:
            "client/views/manage_system/send_sms/popups/confirm_popup.html",
          controller: function(scope, locals) {
            scope.init = function() {
              scope.title = locals.title;
              scope.message = locals.message;
            };

            scope.close = async function(action) {
              try {
                if (action === "accept") {
                  const deleteRequest = await callApi(
                    API_ENDPOINT + `/${groupId}`,
                    "DELETE"
                  );
                  return $mdDialog.hide(deleteRequest);
                }
                return $mdDialog.hide(null);
              } catch (error) {
                console.error("[deleteGroup]", error);
                alert("Có lỗi xảy ra !");
              }
            };
          }
        })
        .then(
          closeData => {
            if (closeData) {
              $scope.list.data.splice(index, 1);
            }
          },
          deny => {
            console.log("deny", deny);
          }
        )
        .catch(err => {
          console.error("[deleteGroup]", err);
        });
    };

    $scope.searchGroup = async function() {
      $scope.current_page = 1;
      try {
        await getGroupList();
      } catch (error) {
        console.error("[searchGroupByPhone] Error ", error);
        alert("Có lỗi xảy ra !");
      }
    };

    Init();
  });
