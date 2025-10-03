var DETAIL_PRES = '/api/prescription/:id';
var ROTATE_IMAGE = '/api/prescription/rotate-image/:name';
var USAGE_DRUG = '/units/39';
var UNIT_DRUG = '/units/33';
const NEAREST_DRUG_STORE_URL = '/ban-thuoc-qua-toa/nearest-drug-store';
const DRUG_LIST_URL = '/ban-thuoc-qua-toa/list';
const VIEW_MODES = ['DEFAULT', 'SPLIT'];
const SEARCH_MODES = ['DrugName', 'RawDrugName'];
const DROH_CODE_PHA = '248';

angular
  .module('myApp')
  .controller('InputPrescriptionController', function(
    $timeout,
    $scope,
    $http,
    $routeParams,
    $timeout,
    $mdDialog,
    commonService,
    $localStorage,
    $window
  ) {
    $scope.status = [];
    $scope.id = $routeParams.id;
    $scope.root = $localStorage.isRoot;
    $scope.limit = commonService.perpage;
    $scope.current_page = 1;
    $scope.format_date = 'MM/DD/YYYY';
    $scope.format_date_time = 'MM/dd/yyyy HH:mm';
    $scope.units = [];
    $scope.usages = [];
    $scope.viewMode = VIEW_MODES[0];
    $scope.rowDatas = [];
    $scope.shippingInfo = {
      first_name: '',
      last_name: '',
      phone: ''
    };
    $scope.checkAll = false;
    $scope.detailShowKeys = [
      {
        key: 'original_name',
        value: 'Tên thuốc'
      },
      {
        key: 'insurance_name',
        value: 'Biệt dược'
      },
      {
        key: 'priceToString',
        value: 'Giá(VNĐ)'
      },
      {
        key: 'morning',
        value: 'Sáng'
      },
      {
        key: 'afternoon',
        value: 'Trưa'
      },
      {
        key: 'evening',
        value: 'Chiều'
      },
      {
        key: 'night',
        value: 'Tối'
      },
      {
        key: 'total_quantity',
        value: 'Số lượng'
      },
      {
        key: 'unit',
        value: 'Đơn vị'
      },
      {
        key: 'usage',
        value: 'Cách dùng'
      },
      {
        key: 'totalAmount',
        value: 'Tổng tiền(VNĐ)'
      }
    ];

    $scope.init = function() {
      $scope.showUpdateBtn = false;
      //alert($scope.id)
      // UnitDrug();
      // UsageDrug();
      // console.log("$scope1", $scope, $localStorage);
      Detail($scope.id);
      $scope.$watch('drugStores', function(newVal, oldVal) {
        if (!$scope.isTempDrug && !$scope.rowDatas.length && newVal instanceof Array && newVal.length) {
          for (let i = 0; i < 5; i++) {
            $scope.AddRow();
          }
        }
      });
      $scope.$watch(
        'rowDatas',
        function(newVal, oldVal) {
          console.log('watcher_rowDatas', {
            oldVal,
            newVal
          });
          if (newVal.length) {
            const checkAllValid = newVal.every(
              item => typeof item.selectedItem === 'object' && item.selectedItem !== null
            );
            $scope.allRowIsValid = checkAllValid;
            if (checkAllValid === false) {
              $scope.checkAll = false;
              $scope.totalPrice = 0;
              $scope.rowDatas = newVal.map(item => {
                if (!item.selectedItem) {
                  return {
                    ...item,
                    morning: 0,
                    afternoon: 0,
                    evening: 0,
                    night: 0,
                    days: 0,
                    number: 0,
                    price: 0,
                    totalPrice: 0
                  };
                }
                return item;
              });
            } else if (newVal.length !== oldVal.length && !$scope.checkAll) {
              $scope.checkAll = false;
              $scope.totalPrice = 0;
            }
          }
        },
        true
      );
      $scope.$watch('isTempDrug', function(newVal, oldVal) {
        if (!oldVal && newVal) {
          $scope.rowDatas = $scope.rowDatas.filter(item => item.selectedItem && typeof item.selectedItem === 'object');
        }
      });
      $scope.$watch('viewMode', function(newVal, oldVal) {
        if (
          newVal === 'DEFAULT' &&
          oldVal === 'SPLIT' &&
          $scope.indexImg + 1 === $scope.countImg &&
          $scope.prescription.textDrugs.length
        ) {
          $scope.ChangeImg('prev');
        }
      });
      console.log('[init]$scope', $scope, $localStorage);
    };

    $scope.showOrderStatus = function() {
      return (
        $scope.prescription.pres_status_new !== 'draft' &&
        $scope.prescription.pres_status_new !== 'new' &&
        $scope.prescription.pres_status_new !== 'cancel' &&
        $scope.prescription.pres_status_new !== 'refund' &&
        $scope.prescription.pres_status_new !== 'done'
      );
    };

    $scope.statusChange = async newStatus => {
      if ($scope.prescription.pres_status_new === 'draft' && newStatus === 'cancel') {
        $scope.showUpdateBtn = true;
        $scope.canUpdate = true;
      } else if ($scope.prescription.pres_status_new === 'draft' && $scope.prescription.pres_status_new === newStatus) {
        $scope.showUpdateBtn = false;
        $scope.canUpdate = false;
      } else {
        if (newStatus === 'draft' && $scope.prescription.status !== 0) {
          // changeDrugList();
          $scope.prescription.pres_status_new = newStatus;
        } else if (newStatus !== $scope.prescription.pres_status_new) {
          $scope.canUpdate = true;
        } else {
          $scope.canUpdate = false;
        }
      }
    };

    $scope.ChangeImg = function(type) {
      if ($scope.viewMode === 'SPLIT') {
        if (type == 'next') {
          if ($scope.countImg - 1 >= $scope.indexImg) {
            $scope.indexImg++;
          }
        } else if (type == 'prev') {
          if ($scope.indexImg > 0) {
            $scope.indexImg--;
          }
        }
      } else if ($scope.viewMode === 'DEFAULT') {
        if (type == 'next') {
          if ($scope.countImg - 1 > $scope.indexImg) {
            $scope.indexImg++;
          }
        } else if (type == 'prev') {
          if ($scope.indexImg > 0) {
            $scope.indexImg--;
          }
        }
      }

      ChangeHTMLImg($scope.indexImg);
    };

    $scope.SetViewMode = function(newViewMode, element) {
      // let currentClass = $(element).attr("class");
      if ($scope.viewMode === newViewMode) {
        $scope.viewMode = VIEW_MODES[0];
        // let newClass = currentClass.replace("current-view", "");
        // $(element).attr("class", newClass);
      } else {
        $scope.viewMode = newViewMode;
        // $(element).attr("class", `${currentClass} current-view`);
      }
    };

    $scope.AddRow = function() {
      // if (!checkAddress()) {
      //   alert("Địa chỉ giao hàng không được để trống !");
      //   return;
      // } else
      if (!$scope.drugStores) {
        alert('Không tải được danh mục nhà thuốc !');
        return;
      }
      $scope.rowDatas.push(createNewDrug());
      $scope.checkAll = false;
    };

    $scope.searchTextChange = function(text) {
      console.log('$scope', $scope);
    };

    function convertHoatChat(hoatchat) {
      return typeof hoatchat !== 'undefined' && hoatchat !== '' && hoatchat !== 'NULL' && hoatchat !== null
        ? hoatchat
        : 'Không tìm thấy !';
    }

    $scope.selectDrugChange = function(text, index) {
      const firstCond = text && (text.hoat_chat || text.ten_thuoc);
      const secondCond = text && text.ten_thuoc; // Có những thuốc không tồn tại hoạt chất
      if (secondCond) {
        text.hoat_chat = convertHoatChat(text.hoat_chat);
        const checkRawDrug = text.hoat_chat && text.hoat_chat !== '';
        const checkDrugName = text.ten_thuoc && text.ten_thuoc !== '';
        if (checkDrugName || checkRawDrug) {
          // const drugNameIsExisted = $scope["rowDatas"].some(rowDt => {
          //   return (
          //     rowDt["selectedItem"]["ten_thuoc"].trim().toLowerCase() ===
          //     text.ten_thuoc.trim().toLowerCase()
          //   );
          // });
          // console.log("drugNameIsExisted", drugNameIsExisted);
          // console.log('$scope["rowDatas"][index]',$scope["rowDatas"][index]);
          // if (drugNameIsExisted && !$scope["rowDatas"][index]['selectedItem']) {
          //   alert("Tên thuốc đã tồn tại !");
          //   return;
          // }
          $scope['rowDatas'][index]['searchText']['rawDrug'] = text.hoat_chat;
          $scope['rowDatas'][index]['searchText']['drugName'] = text.ten_thuoc;
          $scope['rowDatas'][index]['openInputNumber'] = true;
          // console.log("====> $scope", $scope);
        } else {
          $scope['rowDatas'][index]['selectedItem'] = {};
          $scope['rowDatas'][index]['openInputNumber'] = false;
        }
      } else {
        $scope['rowDatas'][index]['openInputNumber'] = false;
      }
      // console.log("======> selectDrugChange", $scope);
    };

    $scope.SearchRawDrug = function(requestDrug) {
      console.log('[SearchRawDrug] is disabled');
      // return new Promise((resolve, reject) => {
      //   requestDrug = requestDrug.trim().toLowerCase();
      //   $scope["rowDatas"]["searchMode"] = SEARCH_MODES[1];
      //   if (requestDrug && requestDrug !== "") {
      //     requestDrug = requestDrug.trim().toLowerCase();
      //     console.log("requestDrug", requestDrug);
      //     let result = Array.from(
      //       new Set(
      //         $scope.allDrugs
      //           .filter(drug => drug.hoat_chat.toLowerCase().includes(requestDrug))
      //           .map(drug => drug.ma_thuoc)
      //       )
      //     ).map(id => {
      //       const drug = $scope.allDrugs.find(item => item.ma_thuoc === id);
      //       return {
      //         id_thuoc: drug.ma_thuoc,
      //         ten_thuoc: drug.ten_thuoc,
      //         hoat_chat: drug.hoat_chat,
      //         don_vi_tinh: drug.don_vi_tinh,
      //         cach_dung: drug.cach_dung,
      //         so_luong_ton: drug.so_luong_ton,
      //         gia_ban: drug.gia_ban
      //       };
      //     });
      //     setTimeout(function() {
      //       console.log("search raw drug", result);
      //       resolve(result);
      //     }, 1000);
      //   } else {
      //     resolve([]);
      //   }
      // });
    };

    $scope.SearchDrug = function(requestDrug, index) {
      return new Promise((resolve, reject) => {
        requestDrug = requestDrug.trim().toLowerCase();
        $scope['rowDatas'][index]['searchMode'] = SEARCH_MODES[0];
        if (requestDrug && requestDrug !== '') {
          return $http({
            url: `${DRUG_LIST_URL}`,
            method: 'POST',
            data: {
              drug_store_ids: $scope.drugStoreIDs,
              search_key: requestDrug
            }
          }).then(drugList => {
            console.log('====>drugList', drugList);
            let clearList = [];
            let compareArr = [];
            if ($scope.rowDatas && $scope.rowDatas.length) {
              compareArr = [...$scope.rowDatas].reduce((rs, item) => {
                if (item.searchMode === 'DrugName' && item.selectedItem && item.selectedItem.ten_thuoc) {
                  rs.push(item.selectedItem.ten_thuoc.trim().toLowerCase());
                }
                return rs;
              }, []);
            }
            let fetchStatus =
              drugList && drugList.data && drugList.data.result === 'true' && drugList.data.one_health_msg;
            if (fetchStatus) {
              const hisData = drugList.data.one_health_msg.data;
              $scope['rowDatas'][index]['fetchedDrugs'] = hisData;
              clearList = hisData.reduce((finalRs, drugItem) => {
                const checkIncludeItself = finalRs.find(
                  item => item.ten_thuoc.toLowerCase() === drugItem.ten_thuoc.toLowerCase()
                );
                const checkIncludeInCompareArr = compareArr.includes(drugItem.ten_thuoc.trim().toLowerCase());
                if (!checkIncludeItself && !checkIncludeInCompareArr) {
                  finalRs.push({
                    ten_thuoc: drugItem.ten_thuoc,
                    hoat_chat: drugItem.hoat_chat,
                    don_vi_tinh: drugItem.don_vi_tinh,
                    cach_dung: drugItem.cach_dung
                  });
                }
                return finalRs;
              }, []);
            }
            resolve(clearList);
          });
        } else {
          resolve([]);
        }
      });
    };

    $scope.RefreshDrug = function() {
      if ($scope.checkAll) {
        $scope.checkAll = false;
      } else {
        $scope.rowDatas = [...$scope.rowDatas].map(item => {
          const emptyItem = {
            morning: 0,
            afternoon: 0,
            evening: 0,
            night: 0,
            days: 0,
            number: 0,
            price: 0,
            totalPrice: 0,
            openInputNumber: false,
            noteText: '',
            hasError: false
          };
          return emptyItem;
        });
      }
    };

    $scope.NumberChange = function(numberValue, index, key) {
      const except = ['morning', 'afternoon', 'evening', 'night'];
      if (!except.includes(key)) {
        if (isNaN(numberValue)) {
          $scope.rowDatas[index][key] = 0;
        } else {
          let value = parseInt(numberValue);
          // Check value of input
          checkValidValue(value, index, key);
        }
      } else {
        const acceptRegex = /^[0-9.]*$/gm;
        if (!acceptRegex.test(numberValue) || numberValue === '') {
          $scope.rowDatas[index][key] = 0;
        }
      }
    };

    function RequestPromise(url, method, data = {}) {
      return new Promise((resolve, reject) => {
        return $http({
          url,
          method,
          data: {
            one_health_msg: data
          }
        })
          .then(rs => resolve(rs))
          .catch(err => reject(err));
      });
    }

    $scope.safeApply = function(fn) {
      var phase = this.$root.$$phase;
      if (phase == '$apply' || phase == '$digest') {
        if (fn && typeof fn === 'function') {
          fn();
        }
      } else {
        this.$apply(fn);
      }
    };

    async function saveDrugListToTemp() {
      const { rowDatas, prescription, drugStores } = $scope;
      const newRowDatas = rowDatas.map(item => {
        let newItem = {
          ...item
        };
        delete newItem['$$hashKey'];
        delete newItem['fetchedDrugs'];
        // delete newItem['selectedItem']['totalPrice']
        // delete newItem['selectedItem']['gia_ban']
        delete newItem['selectedItem']['gia_ban_to_string'];
        delete newItem['selectedItem']['priceToString'];
        delete newItem['selectedItem']['totalPriceToString'];
        return newItem;
      });
      const tempData = {
        presID: prescription._id,
        drugStores,
        drugStoreIDs: $scope.drugStoreIDs,
        rowDatas: newRowDatas
      };
      return await RequestPromise('/ban-thuoc-qua-toa/save-to-temp', 'POST', tempData);
    }

    async function getTempDrug() {
      const { prescription } = $scope;
      return await RequestPromise('/ban-thuoc-qua-toa/temp-detail/' + prescription._id.toString(), 'GET');
    }

    async function postDataToHis(shippingInfo, prescription) {
      console.log('shippingInfo', shippingInfo, 'prescription', prescription);
      const shipPrice = prescription.shipPrice || 0;
      const originAmount = prescription.originAmount;
      const totalPrice = prescription.totalAmount;
      const invoiceCode = prescription.invoiceCode;
      const presID = prescription._id;
      const paymentType = prescription.paymentType;
      const prescriptionList = prescription.prescription;
      const orderData = {
        billing_first_name: shippingInfo.first_name,
        billing_last_name: shippingInfo.last_name,
        billing_address_1: shippingInfo.delivery_info.ward[0].vi_name || '',
        billing_address_2: shippingInfo.delivery_info.district[0].vi_name || '',
        billing_city: shippingInfo.delivery_info.province[0].vi_name || '',
        billing_email: '',
        billing_phone: shippingInfo.phone,
        shipping_first_name: shippingInfo.first_name,
        shipping_last_name: shippingInfo.last_name,
        shipping_address_1: shippingInfo.address,
        shipping_address_2: shippingInfo.address,
        shipping_city: shippingInfo.delivery_info.province[0].vi_name || '',
        shipping_email: '',
        shipping_phone: shippingInfo.phone,
        order_details: [],
        order_meta: []
      };
      let drugStoreId;
      orderData.order_details = prescriptionList.map(dt => {
        const { drug, total_quantity } = dt;
        // console.log('dt', dt);
        if (!drugStoreId) {
          drugStoreId = parseInt(drug.id_nha_thuoc);
        }
        const drugItem = {
          id: drug.drug_material_id.toString(),
          code: drug.ma_thuoc,
          name: drug.original_name,
          total_original_price: drug.totalPrice,
          unit_original_price: drug.price,
          unit_price: drug.price,
          quantity: total_quantity,
          total_price: drug.totalPrice,
          total_product_price: drug.totalPrice,
          discount: 0
        };
        return drugItem;
      });
      orderData.order_meta = {
        drug_store_id: drugStoreId,
        subtotal_price: originAmount,
        total_price: originAmount,
        total_discount: 0,
        shipping_price: shipPrice,
        order_date: new Date(),
        order_code: invoiceCode,
        third_party_id: presID, // $scope.prescription._id
        note: 'DrOH',
        status: paymentType === 'prepay' ? 'processing' : 'draft',
        trace_number: prescription.invoiceCode,
        trace_date: prescription.created_time
      };
      return await RequestPromise('/prescriptions/post-to-his', 'POST', orderData);
    }

    $scope.getFinalPrice = totalPrice => (Math.ceil((totalPrice / 1000) * 2) / 2) * 1000;

    async function SaveNewDrugList(rowDatas, totalAmount, shipPriceString) {
      try {
        let shipPrice;
        if (typeof shipPriceString === 'string') {
          const clearShipPrice = shipPriceString.replace(/\,/g, '');
          shipPrice = isNaN(parseFloat(clearShipPrice)) ? 0 : parseFloat(clearShipPrice);
        } else {
          shipPrice = isNaN(parseFloat(shipPriceString)) ? 0 : parseFloat(shipPriceString);
        }
        let updateData = {
          status: 2,
          pres_status_new: 'wait_confirm',
          totalAmount: totalAmount + shipPrice,
          originAmount: totalAmount,
          discountAmount: 0,
          shipPrice,
          drugStoreInfo: {
            _id: $scope.selectedDrugStore._id,
            name: $scope.selectedDrugStore.name,
            code_pha: $scope.selectedDrugStore.code_pha
          }
        };
        let newPrescription = rowDatas.map(drug => {
          let { selectedItem, morning, afternoon, evening, night } = drug;
          morning = parseFloat(morning);
          afternoon = parseFloat(afternoon);
          evening = parseFloat(evening);
          night = parseFloat(night);
          const newDrugItem = {
            drug: {
              drug_material_id: parseInt(selectedItem.id),
              id_dc: selectedItem.id_dc,
              id_nha_thuoc: selectedItem.id_nha_thuoc,
              ma_thuoc: selectedItem.ma_thuoc,
              ma_thuoc_dc: selectedItem.ma_thuoc_dc,
              original_name: selectedItem.ten_thuoc,
              price: parseFloat(selectedItem.gia_ban),
              code: selectedItem.ma_thuoc,
              insurance_name: selectedItem.hoat_chat,
              totalPrice: selectedItem.totalPrice
              // code_insurance: String
            },
            total_quantity: selectedItem.totalNumber,
            days: Math.ceil(selectedItem.totalNumber / (morning + afternoon + evening + night)) || 0,
            how_use: {
              morning: {
                quantity: morning,
                note: ''
              },
              afternoon: {
                quantity: afternoon,
                note: ''
              },
              evening: {
                quantity: evening,
                note: ''
              },
              night: {
                quantity: night,
                note: ''
              }
            },
            unit: selectedItem.don_vi_tinh,
            other_use: '',
            usage: selectedItem.cach_dung,
            note: drug.noteText
          };
          return newDrugItem;
        });
        updateData['prescription'] = newPrescription;
        return await RequestPromise(
          `${commonService.PREFIX_SERVER_URL}/api/prescription/${$scope.prescription._id}`,
          'PATCH',
          updateData
        );
      } catch (error) {
        throw new Error(error);
      }
    }

    $scope.convertNumberToPrice = (number, shipPrice = null) => {
      if (!shipPrice) {
        return isNaN(number) === false ? Math.ceil(parseFloat(number)).toLocaleString() : '0';
      }
      let clearShipPrice = shipPrice.replace(/\,/g, '');
      const finalResult = Math.ceil(parseFloat(number) + parseFloat(clearShipPrice));
      return isNaN(finalResult) ? '0' : finalResult.toLocaleString();
    };

    $scope.Submit = async function() {
      const checkAllDrug = $scope['rowDatas'].every(
        item => !item.selectedItem || typeof item.selectedItem !== 'object'
      );
      if (checkAllDrug) {
        alert('Nhập ít nhất 1 thuốc !');
        return;
      }
      $scope['rowDatas'] = [...$scope['rowDatas']].filter(
        item => item.selectedItem && typeof item.selectedItem === 'object' && item.selectedItem !== null
      );
      if (!$scope.checkAll) {
        if (checkValidRowData() === false) {
          return;
        }
        console.log('==========> [Submit] $scope', $scope);
        const allHisDrugStoreIDs = $scope.drugStoreIDs;
        let checkingData = [...$scope.sortedDrugStores].reduce((rs, item) => {
          const key = item.code_pha;
          const newItemData = {
            distance: +parseFloat(item.loc.calculated).toFixed(2),
            location: { ...item.location },
            name: item.name,
            _id: item._id,
            totalMoney: 0
          };
          rs[key] = { ...newItemData };
          return rs;
        }, {});
        let summaryPrice = {};
        let summaryDatas = $scope['rowDatas'].reduce((sumResult, dt, ind) => {
          const { fetchedDrugs, searchMode, selectedItem, number } = dt;
          if (fetchedDrugs instanceof Array && fetchedDrugs.length) {
            let newItem = {
              requestNumber: number
            };
            for (let ind = 0; ind < allHisDrugStoreIDs.length; ind++) {
              const drugID = allHisDrugStoreIDs[ind];
              if (!Object.keys(newItem).includes(drugID.toString())) {
                newItem[drugID] = {};
              }
              if (!Object.keys(summaryPrice).includes(drugID.toString())) {
                summaryPrice[drugID] = {
                  sumAmount: 0,
                  sumAmountToString: '',
                  isNearest: allHisDrugStoreIDs.indexOf(parseInt(drugID)) === 0 ? true : false,
                  isCheapest: false,
                  mostExpensive: false,
                  isEnough: true
                };
              }
            }
            let objectKeySearch = searchMode === 'DrugName' ? 'ten_thuoc' : 'hoat_chat';
            let keyForSum = selectedItem[objectKeySearch].trim().toLowerCase();
            for (let i = 0; i < fetchedDrugs.length; i++) {
              const drugItem = fetchedDrugs[i];
              const searchDrugs = drugItem[objectKeySearch].trim().toLowerCase() === keyForSum ? drugItem : null;
              if (
                searchDrugs &&
                typeof newItem[drugItem.id_nha_thuoc] === 'object' &&
                !Object.keys(newItem[drugItem.id_nha_thuoc]).length
              ) {
                const isDrOH = drugItem.id_nha_thuoc.toString().trim() === DROH_CODE_PHA;
                const afterNumber = isDrOH ? 0 : searchDrugs.so_luong_ton - number;
                if (afterNumber < 0 && summaryPrice[drugItem.id_nha_thuoc]['isEnough']) {
                  summaryPrice[drugItem.id_nha_thuoc]['isEnough'] = false;
                }
                //
                newItem[drugItem.id_nha_thuoc] = {
                  ...searchDrugs, //here
                  hoat_chat: convertHoatChat(searchDrugs.hoat_chat),
                  so_luong_ton: parseInt(searchDrugs.so_luong_ton),
                  gia_ban_to_string: parseFloat(searchDrugs.gia_ban).toLocaleString(),
                  afterNumber,
                  totalPrice: 0,
                  requestNumber: number,
                  priceToString: parseFloat(searchDrugs.gia_ban).toLocaleString()
                };
                let checkTotalNumber =
                  parseInt(searchDrugs.so_luong_ton) >= number || isDrOH ? number : parseInt(searchDrugs.so_luong_ton);
                newItem[drugItem.id_nha_thuoc]['totalNumber'] = checkTotalNumber;
                newItem[drugItem.id_nha_thuoc]['totalPrice'] += checkTotalNumber * parseFloat(searchDrugs.gia_ban);
                checkingData[drugItem.id_nha_thuoc]['totalMoney'] += checkTotalNumber * parseFloat(searchDrugs.gia_ban);
                newItem[drugItem.id_nha_thuoc]['totalPriceToString'] = newItem[drugItem.id_nha_thuoc][
                  'totalPrice'
                ].toLocaleString();
                summaryPrice[drugItem.id_nha_thuoc]['sumAmount'] += newItem[drugItem.id_nha_thuoc]['totalPrice'];
                summaryPrice[drugItem.id_nha_thuoc]['sumAmountToString'] = summaryPrice[drugItem.id_nha_thuoc][
                  'sumAmount'
                ].toLocaleString();
              }
            }
            for (let i = 0; i < allHisDrugStoreIDs.length; i++) {
              const drugID = allHisDrugStoreIDs[i].toString();
              if (!Object.keys(newItem[drugID]).length && summaryPrice[drugID]['isEnough']) {
                summaryPrice[drugID]['isEnough'] = false;
              }
            }
            sumResult.push(newItem);
          }
          return sumResult;
        }, []);
        // console.log('after', summaryDatas, 'rowdata', $scope['rowDatas']);
        let nearestFilterData = [...Object.keys(checkingData)]
          .reduce((rs, drugStoreId) => {
            const item = { ...checkingData[drugStoreId], drug_id: drugStoreId };
            if (item.totalMoney > 0) {
              rs.push(item);
            }
            return rs;
          }, [])
          .sort(function(a, b) {
            return a['distance'] - b['distance'];
          });
        // const finalNearestIds = nearestFilterData.map(item => item.drug_id);
        if (nearestFilterData.length > 3) {
          nearestFilterData = nearestFilterData.slice(0, 3);
        } else if (nearestFilterData.length < 3 && $scope.sortedDrugStores.length) {
          for (let i = 0; i < $scope.sortedDrugStores.length; i++) {
            const incluedIds = nearestFilterData.map(item => item.drug_id);
            const sortedItem = $scope.sortedDrugStores[i];
            if (nearestFilterData.length === 3) {
              break;
            }
            if (!incluedIds.includes(sortedItem.code_pha)) {
              nearestFilterData.push({ ...checkingData[sortedItem.code_pha], drug_id: sortedItem.code_pha });
            }
          }
          nearestFilterData.sort(function(a, b) {
            return a['distance'] - b['distance'];
          });
        }
        const finalNearestIds = nearestFilterData.map(item => item.drug_id);
        summaryDatas = [...summaryDatas].map(sumItem => {
          const newSumItem = Object.keys(sumItem).reduce((rs, sumItemKey) => {
            if (finalNearestIds.includes(sumItemKey)) {
              console.log('----sumItem[sumItemKey]', sumItem[sumItemKey]);
              rs[sumItemKey] = sumItem[sumItemKey];
            } else {
              delete summaryPrice[sumItemKey];
            }
            return rs;
          }, {});
          return newSumItem;
        });
        for (let i = 0; i < nearestFilterData.length; i++) {
          const nearestItem = nearestFilterData[i];
          if (i === 0) {
            summaryPrice[nearestItem.drug_id]['isNearest'] = true;
          } else {
            summaryPrice[nearestItem.drug_id]['isNearest'] = false;
          }
        }
        // console.log('------summaryDatas', summaryDatas);
        // console.log('-------checkingData', checkingData);
        // console.log('-------nearestFilterData', nearestFilterData);
        const maxPrice = Math.max(
          ...[...Object.keys(summaryPrice)]
            .filter(sumKey => summaryPrice[sumKey].sumAmount > 0)
            .map(sumKey => summaryPrice[sumKey].sumAmount)
        );
        const minPrice = Math.min(
          ...[...Object.keys(summaryPrice)]
            .filter(sumKey => summaryPrice[sumKey].sumAmount > 0)
            .map(sumKey => summaryPrice[sumKey].sumAmount)
        );
        // console.log({ minPrice, maxPrice });
        for (let i = 0; i < Object.keys(summaryPrice).length; i++) {
          const sumKey = Object.keys(summaryPrice)[i];
          if (summaryPrice[sumKey].sumAmount === maxPrice) {
            summaryPrice[sumKey]['mostExpensive'] = true;
          }
          if (summaryPrice[sumKey].sumAmount === minPrice) {
            summaryPrice[sumKey]['isCheapest'] = true;
          }
        }
        try {
          await saveDrugListToTemp();
        } catch (error) {
          console.log('=====>[saveDrugListToTemp] has error', error.message);
        }
        return $mdDialog
          .show({
            locals: {
              summaryDatas,
              sortedDrugStores: [...$scope.sortedDrugStores],
              allHisDrugStoreIDs: finalNearestIds,
              hisDrugDetails: $scope.drugStores,
              summaryPrice,
              prescription: $scope.prescription,
              indexData: $scope['rowDatas'].map(item => ({
                so_luong: item.number,
                ten_thuoc: item.selectedItem.ten_thuoc,
                hoat_chat: item.selectedItem.hoat_chat
              }))
            },
            templateUrl: 'client/views/sale_prescription/drug_summary.html',
            controller: function(scope, locals) {
              const SHOW_DRUG_STORE = 3;
              function Init() {
                scope.drugStoreInfo;
                scope.showKeys = [
                  {
                    key: 'ten_thuoc',
                    value: 'Tên Thuốc'
                  },
                  {
                    key: 'hoat_chat',
                    value: 'Hoạt Chất'
                  },
                  {
                    key: 'gia_ban_to_string',
                    value: 'Giá Bán'
                  },
                  {
                    key: 'so_luong_ton',
                    value: 'Số Lượng Tồn Kho'
                  },
                  {
                    key: 'totalPriceToString',
                    value: 'Thành Tiền(VNĐ)'
                  }
                ];
                scope.allDrugStore = locals.allHisDrugStoreIDs;
                scope.previewResult = locals.summaryDatas;
                scope.summary = locals.summaryPrice;
                scope.drugStoreDetail = [...locals.allHisDrugStoreIDs].reduce((rs, item) => {
                  for (let i = 0; i < locals.hisDrugDetails.length; i++) {
                    const lcItem = locals.hisDrugDetails[i];
                    if (lcItem.code_pha === item.toString()) {
                      rs[lcItem.code_pha] = lcItem;
                      if (rs[lcItem.code_pha]['loc'] && rs[lcItem.code_pha]['loc']['calculated']) {
                        rs[lcItem.code_pha]['loc']['calculated'] = parseFloat(
                          rs[lcItem.code_pha]['loc']['calculated']
                        ).toFixed(2);
                      }
                    }
                  }
                  return rs;
                }, {});
                scope.prescription = locals.prescription;
                scope.indexData = locals.indexData;
                scope.optionDrugStore = {
                  name: '',
                  searchText: '',
                  data: [],
                  totalPrice: 0,
                  totalPriceToString: '',
                  disabledBtn: true
                };
                scope.drugLoading = false;
                scope.disableBtns = locals.summaryDatas.reduce((rs, currentItem) => {
                  for (const drugID in currentItem) {
                    if (!Object.keys(rs).includes(drugID)) {
                      rs[drugID] = true;
                    }
                    if (Object.keys(currentItem[drugID]).length > 0) {
                      rs[drugID] = false;
                    }
                  }
                  return rs;
                }, {});

                // scope.$watch('drugLoading', function(newValue, oldValue) {
                //   console.log('drugLoading', {
                //     newValue,
                //     oldValue
                //   });
                // });

                scope.$watch('optionDrugStore.searchText', function(newValue, oldValue) {
                  if (newValue === '' && oldValue !== '') {
                    scope.optionDrugStore = {
                      ...scope.optionDrugStore,
                      name: '',
                      data: [],
                      totalPrice: 0,
                      totalPriceToString: '',
                      selectedItem: null,
                      isEnough: false,
                      isCheaper: false,
                      disabledBtn: true
                    };
                  } else if (newValue !== oldValue) {
                    scope.optionDrugStore = {
                      ...scope.optionDrugStore,
                      data: []
                    };
                  }
                });
                console.log('======>init scope', scope);
              }

              scope.safeApply = function(fn) {
                var phase = this.$root.$$phase;
                if (phase == '$apply' || phase == '$digest') {
                  if (fn && typeof fn === 'function') {
                    fn();
                  }
                } else {
                  this.$apply(fn);
                }
              };

              scope.IsEmptyObject = function(obj) {
                return Object.keys(obj).length === 0;
              };

              async function getDrugByDrugStore(drugStoreID, drugName) {
                try {
                  const drugList = await RequestPromise(`${commonService.PREFIX_ROOT_SERVER}${DRUG_LIST_URL}`, 'POST', {
                    drug_store_ids: [parseInt(drugStoreID)],
                    search_key: drugName
                  });
                  let fetchStatus =
                    drugList && drugList.data && drugList.data.result === 'true' && drugList.data.one_health_msg;
                  if (fetchStatus) {
                    const hisData = drugList.data.one_health_msg.data;
                    if (hisData && hisData.length === 1) {
                      return hisData[0];
                    } else if (hisData && hisData.length > 1) {
                      const result = hisData.find(
                        hisItem => hisItem && hisItem.ten_thuoc.trim().toLowerCase() === drugName.trim().toLowerCase()
                      );
                      return result;
                    } else {
                      return null;
                    }
                  }
                  return null;
                } catch (error) {
                  console.error(error.message);
                  return null;
                }
              }

              function convertDataForOptionDrug(indDataItem, optionItem) {
                const result = {};
                result['requestNumber'] = indDataItem.so_luong;
                result['totalNumber'] = optionItem['isEnough'] ? indDataItem.so_luong : optionItem['totalNumber'];
                result['afterNumber'] = result['totalNumber'] - result['requestNumber'];
                result['cach_dung'] = optionItem['cach_dung'];
                result['don_vi_tinh'] = optionItem['don_vi_tinh'];
                result['gia_ban'] = optionItem['gia_ban'];
                result['gia_ban_to_string'] = optionItem['priceToString'];
                result['hoat_chat'] = indDataItem['hoat_chat'];
                result['id'] = optionItem['id'];
                result['id_dc'] = optionItem['id_dc'];
                result['id_nha_thuoc'] = optionItem['id_nha_thuoc'];
                result['ma_thuoc'] = optionItem['ma_thuoc'];
                result['ma_thuoc_dc'] = optionItem['ma_thuoc_dc'];
                result['priceToString'] = optionItem['priceToString'];
                result['so_luong_ton'] = optionItem['totalNumber'];
                result['ten_thuoc'] = optionItem['ten_thuoc'];
                result['ten_thuoc_dc'] = optionItem['ten_thuoc_dc'];
                result['totalPrice'] = optionItem['totalAmount'];
                result['totalPriceToString'] = optionItem['totalAmountToString'];
                return result;
              }

              function updateSummary() {
                const { summary, optionDrugStore, indexData } = scope;
                if (optionDrugStore.data.length) {
                  const isCheaper = Object.keys(summary).every(
                    key => summary[key]['sumAmount'] > optionDrugStore['totalPrice']
                  );
                  const isEnough =
                    indexData.length === optionDrugStore.data.length &&
                    optionDrugStore.data.every(item => item && item.isEnough);
                  scope.optionDrugStore['isCheaper'] = isCheaper;
                  scope.optionDrugStore['isEnough'] = isEnough;
                }
              }

              scope.selectDrugStoreChange = async function(drugInfo) {
                try {
                  for (let i = 0; i < locals.sortedDrugStores.length; i++) {
                    const sortedDrugItem = locals.sortedDrugStores[i];
                    if (
                      scope.optionDrugStore &&
                      scope.optionDrugStore.selectedItem &&
                      sortedDrugItem.code_pha === scope.optionDrugStore.selectedItem.code_pha
                    ) {
                      scope.optionDrugStore.selectedItem.distance = +parseFloat(sortedDrugItem.loc.calculated).toFixed(
                        2
                      );
                    }
                  }
                  if (drugInfo) {
                    scope.drugLoading = true;

                    scope.optionDrugStore.totalPrice = 0;
                    let promiseArr = scope.indexData.map(indexItem =>
                      getDrugByDrugStore(drugInfo.code_pha, indexItem.ten_thuoc)
                    );
                    const rawData = await Promise.all(promiseArr);

                    const allDataNull = rawData.every(item => !item);
                    if (allDataNull) {
                      scope.drugLoading = false;
                      scope.optionDrugStore.disabledBtn = true;
                      updateSummary();
                      $scope.safeApply(function() {
                        console.log('Refreshing UI !');
                      });
                    } else {
                      scope.optionDrugStore.disabledBtn = false;
                      scope.optionDrugStore.data = rawData.map((newItem, ind) => {
                        if (!newItem) {
                          return null;
                        }

                        const temp = {
                          ...newItem,
                          hoat_chat: convertHoatChat(newItem.hoat_chat)
                        };
                        const priceToString = parseFloat(temp.gia_ban).toLocaleString();
                        const totalNumber = parseInt(temp.so_luong_ton);
                        let totalAmount = parseFloat(temp.gia_ban) * scope.indexData[ind].so_luong;
                        let isEnough = true;
                        if (scope.indexData[ind].so_luong > totalNumber && newItem.id_nha_thuoc !== DROH_CODE_PHA) {
                          isEnough = false;
                          totalAmount = parseFloat(temp.gia_ban) * totalNumber;
                        }
                        const totalAmountToString = totalAmount.toLocaleString();
                        const originAmountToString = totalAmount.toLocaleString();
                        scope.optionDrugStore.totalPrice += totalAmount;
                        return {
                          ...temp,
                          priceToString,
                          totalNumber,
                          totalAmount,
                          totalAmountToString,
                          originAmountToString,
                          isEnough
                        };
                      });
                      scope.optionDrugStore.totalPriceToString = scope.optionDrugStore.totalPrice.toLocaleString();
                      scope.drugLoading = false;
                      updateSummary();
                      $scope.safeApply(function() {
                        console.log('Refreshing UI !');
                      });
                      console.log('-------> stop loading', scope);
                    }
                    scope.drugStoreInfo = drugInfo;
                  }
                } catch (error) {
                  console.error(error);
                }
              };

              scope.getDrugStore = async function(searchName) {
                try {
                  if (!searchName || searchName === '') {
                    return [];
                  } else {
                    const fetchData = await RequestPromise(
                      `${commonService.PREFIX_SERVER_URL}/api/drug_stores/searching?name=${searchName}`,
                      'GET'
                    );
                    if (fetchData.data.result === 'true') {
                      return fetchData.data.one_health_msg;
                    }
                    return [];
                  }
                } catch (error) {
                  console.error(error.message);
                  return [];
                }
              };

              scope.close = function(drugID) {
                if (drugID === 'cancel') {
                  return $mdDialog.hide(drugID);
                }
                let totalPrice = 0;
                let finalDrugs;
                if (drugID === 'optionStore') {
                  finalDrugs = scope.indexData.reduce((rs, indDataItem, ind) => {
                    const optionItem = scope.optionDrugStore.data[ind];
                    if (optionItem) {
                      totalPrice += optionItem['totalAmount'];
                      const rsItem = convertDataForOptionDrug(indDataItem, optionItem);
                      rs.push(rsItem);
                    }
                    return rs;
                  }, []);
                } else {
                  finalDrugs = scope.previewResult.reduce((rs, item) => {
                    if (item && item[drugID] && typeof item[drugID] === 'object' && Object.keys(item[drugID]).length) {
                      totalPrice += item[drugID]['totalPrice'];
                      item[drugID]['hoat_chat'] = convertHoatChat(item[drugID]['hoat_chat']);
                      rs.push(item[drugID]);
                    }
                    return rs;
                  }, []);
                  scope.drugStoreInfo = locals.hisDrugDetails.find(item => item.code_pha === drugID.toString());
                }

                $mdDialog.hide({
                  finalList: finalDrugs,
                  totalPrice,
                  drugStoreInfo: scope.drugStoreInfo
                });
              };

              scope.init = () => Init();
              console.log('end', scope);
            }
          })
          .then(
            ({ finalList, totalPrice, drugStoreInfo }) => {
              if (!!(typeof finalList === 'object' && finalList.length)) {
                if (finalList.length < $scope['rowDatas'].length) {
                  $scope['rowDatas'] = [...$scope['rowDatas']].filter(item => {
                    const isValid =
                      item.searchMode === 'DrugName'
                        ? finalList.find(_item => _item.ten_thuoc === item.selectedItem.ten_thuoc)
                        : finalList.find(_item => _item.hoat_chat === item.selectedItem.hoat_chat);
                    return isValid;
                  });
                }
                for (let i = 0; i < finalList.length; i++) {
                  const isValid =
                    typeof finalList[i] === 'object' &&
                    Object.keys(finalList[i]).length > 4 &&
                    finalList[i].hasOwnProperty('totalPrice')
                      ? true
                      : false;
                  if (isValid) {
                    const drugItem = { ...finalList[i] };
                    $scope['rowDatas'][i]['selectedItem'] = { ...drugItem };
                    $scope['rowDatas'][i]['number'] = drugItem['totalNumber'];
                  }
                }
                $scope.checkAll = true;
                $scope.totalPrice = totalPrice;
                $scope.selectedDrugStore = drugStoreInfo;
                // console.log("====> $scope", $scope);
              } else if (typeof finalList === 'string' && finalList === 'cancle') {
                $scope.checkAll = false;
              }
            },
            deny => {
              console.log('deny', deny);
            }
          );
      } else {
        let shipPrice;
        if ($scope.shipPrice) {
          shipPrice = $scope.shipPrice;
        } else if ($scope.prescription && $scope.prescription.shipPrice) {
          shipPrice = $scope.prescription.shipPrice;
        }
        if (!shipPrice || shipPrice === '') {
          alert('Nhập giá giao hàng !');
          return;
        }
        await SaveNewDrugList($scope.rowDatas, $scope.totalPrice, shipPrice);
        // console.log('=====>updateDrugList', updateDrugList);
        $window.location.reload();
        // $window.location.href = '#!/prescription-list';
      }
    };

    function updateLocation(lat, long) {
      return $http({
        url: `${NEAREST_DRUG_STORE_URL}?lat=${lat}&long=${long}`,
        method: 'GET'
      }).then(res => {
        let fetchStoreStatus = res && res.data && res.data.result === 'true' && res.data.one_health_msg ? true : false;
        if (fetchStoreStatus) {
          $scope.sortedDrugStores = [...res.data.one_health_msg];
          $scope.drugStores = [];
          $scope.drugStoreIDs = [];
          res.data.one_health_msg.forEach((item, ind) => {
            const newDrugStoreItem = {
              ...item,
              nearest: ind === 0
            };
            $scope.drugStores.push(newDrugStoreItem);
            $scope.drugStoreIDs.push(parseInt(newDrugStoreItem.code_pha));
          });
          // $scope.drugStores = res.data.one_health_msg.map((item, ind) => ({
          //   ...item,
          //   nearest: ind === 0
          // }));
          // $scope.drugStoreIDs = $scope.drugStores.map(item => parseInt(item.code_pha));
        }
      });
    }

    $scope.getLatLongFromAddress = function(address) {
      return new Promise((resolve, reject) => {
        let result = [];
        const encodeAddress = encodeURIComponent(address);
        const REQUEST_URL = `/get-location?address=${encodeAddress}`;
        if (address && address !== '') {
          return $http({
            url: REQUEST_URL,
            method: 'GET'
          }).then(res => {
            //console.log("[getLatLongFromAddress] res", res);
            if (res.data.results && res.data.results.length) {
              result = res.data.results.map(mapInfo => {
                return {
                  lat: mapInfo['geometry']['lat'],
                  long: mapInfo['geometry']['lng'],
                  state: mapInfo['geometry']['state'],
                  suggestAddress: mapInfo['formatted']
                };
              });
            }
            resolve(result);
          });
        } else {
          return resolve(result);
        }
      });
    };

    $scope.UpdateOrderStatus = async function() {
      try {
        console.log('$scope', $scope);
        if ($scope.currentStatus === 'confirmed') {
          const requestData = {
            presId: $scope.prescription._id,
            ownerUserId: $scope.prescription.patient._id,
            paymentType: 'postpaid',
            pres_status_new: 'confirmed'
          };
          await RequestPromise(
            `${commonService.PREFIX_SERVER_URL}/api/prescription/${$scope.prescription._id}`,
            'PATCH',
            requestData
          );
          // $window.location.href = '#!/prescription-list';
          $window.location.reload();
          // return $mdDialog
          //   .show({
          //     locals: {
          //       presId: $scope.prescription._id,
          //       ownerUserId: $scope.prescription.patient._id
          //     },
          //     templateUrl: 'client/views/sale_prescription/confirm_by_admin.html',
          //     controller: function(scope, locals) {
          //       function Init() {
          //         console.log('init');
          //       }
          //       scope.close = function() {
          //         $mdDialog.hide({
          //           ...locals,
          //           paymentType: scope.paymentType
          //         });
          //       };
          //       scope.init = () => Init();
          //     }
          //   })
          //   .then(
          //     requestData => {
          //       console.log('requestData', requestData);
          //     },
          //     deny => {
          //       console.log('deny', deny);
          //     }
          //   );
        } else if ($scope.currentStatus === 'delivery') {
          $scope.shippingInfo['first_name'] = $scope.prescription.patient.first_name;
          $scope.shippingInfo['last_name'] = $scope.prescription.patient.last_name;
          $scope.shippingInfo['phone'] = $scope.prescription.patient.username;
          $scope.shippingInfo['address'] = $scope.prescription.address;
          $scope.shippingInfo['delivery_info'] = $scope.prescription.delivery_info;
          const { shippingInfo, prescription } = $scope;
          const postToHisStatus = await postDataToHis(shippingInfo, prescription);
          if (postToHisStatus.data.result === 'true' && postToHisStatus.data.one_health_msg.success) {
            const updateData = {
              his_order_info: postToHisStatus.data.one_health_msg.data,
              pres_status_new: $scope.currentStatus
            };
            await RequestPromise(
              `${commonService.PREFIX_SERVER_URL}/api/prescription/${prescription._id}`,
              'PATCH',
              updateData
            );
            // $window.location.href = '#!/prescription-list';
            $window.location.reload();
          } else {
            console.log('[UpdateState] postToHisStatus', postToHisStatus);
            alert('Có lỗi xảy ra !');
          }
        } else {
          const updateData = {
            pres_status_new: $scope.currentStatus
          };
          const promiseArr = [];
          if ($scope.currentStatus === 'cancel') {
            if (
              $scope.prescription.pres_status_new === 'delivery' &&
              $scope.prescription.hasOwnProperty('his_order_info') &&
              $scope.prescription.his_order_info.hasOwnProperty('order_code')
            ) {
              const hisOrderCode = $scope.prescription.his_order_info.order_code;
              const cancelFromHis = await RequestPromise('/prescriptions/cancel-from-his/' + hisOrderCode, 'GET');
              // CONTINUE
            }
            const updateOrderPromise = RequestPromise(
              `${commonService.PREFIX_SERVER_URL}/order/${$scope.prescription.orderId}`,
              'PUT',
              {
                one_health_msg: {
                  status: 3
                }
              }
            );
            promiseArr.push(updateOrderPromise);
          }
          const updatePresPromise = RequestPromise(
            `${commonService.PREFIX_SERVER_URL}/api/prescription/${$scope.prescription._id}`,
            'PATCH',
            updateData
          );
          promiseArr.push(updatePresPromise);
          // await RequestPromise(
          //   `${commonService.PREFIX_SERVER_URL}/api/prescription/${$scope.prescription._id}`,
          //   'PATCH',
          //   updateData
          // );
          let finalResult;
          if (promiseArr.length > 0) {
            finalResult = await Promise.all(promiseArr);
          }
          // $window.location.href = '#!/prescription-list';
          $window.location.reload();
        }
      } catch (error) {
        console.log('[UpdateState] has error', error.message);
        alert('Có lỗi xảy ra !');
      }
    };

    function checkValidValue(value, index, key) {
      if (value > 0) {
        $scope['rowDatas'][index][key] = value;
      } else {
        $scope['rowDatas'][index][key] = 0;
      }
    }

    // function checkSoLuongTon(value, soLuongTon, index, key) {
    //   if (key === "number") {
    //     if (value <= soLuongTon) {
    //       const totalPrice =
    //         value *
    //         parseFloat($scope["rowDatas"][index]["selectedItem"]["gia_ban"]);
    //       $scope["rowDatas"][index]["totalPrice"] = totalPrice;
    //     } else {
    //       alert("Số lượng tồn kho không đủ !");
    //       $scope["rowDatas"][index][key] = 0;
    //       $scope["rowDatas"][index]["totalPrice"] = 0;
    //     }
    //   }
    // }

    function checkValidRowData() {
      let result = true;
      for (let index = 0, dataLength = $scope['rowDatas'].length; index < dataLength; index++) {
        const item = $scope['rowDatas'][index];
        const morning = parseFloat(item['morning']);
        const afternoon = parseFloat(item['afternoon']);
        const evening = parseFloat(item['evening']);
        const night = parseFloat(item['night']);
        const number = item['number'];
        if (!item.selectedItem || !item.selectedItem.ten_thuoc || item.selectedItem.ten_thuoc === '') {
          alert('Tên thuốc không được để trống !');
          result = false;
          $scope['rowDatas'][index]['hasError'] = true;
          break;
        }
        if (!number) {
          alert('Vui lòng cho biết số lượng thuốc !');
          result = false;
          $scope['rowDatas'][index]['hasError'] = true;
          break;
        }
        if ((morning || afternoon || evening || night) && morning + afternoon + evening + night > number) {
          alert('Số lượng thuốc không hợp lệ !');
          result = false;
          $scope['rowDatas'][index]['hasError'] = true;
          break;
        }
        $scope['rowDatas'][index]['hasError'] = false;
      }
      return result;
    }

    function checkAllInput() {
      let result = true;
      for (let index = 0; index < $scope['rowDatas'].length; index++) {
        const item = $scope['rowDatas'][index];
        // if (
        //   !item.selectedItem ||
        //   !item.selectedItem.hoat_chat ||
        //   item.selectedItem.hoat_chat === "" ||
        //   !item.selectedItem.ten_thuoc ||
        //   item.selectedItem.ten_thuoc === ""
        // ) {
        //   alert("Tên thuốc và hoạt chất không được để trống !");
        //   result = false;
        //   $scope["rowDatas"][index]["hasError"] = true;
        //   break;
        // }
        if (!item.selectedItem || !item.selectedItem.ten_thuoc || item.selectedItem.ten_thuoc === '') {
          alert('Tên thuốc không được để trống !');
          result = false;
          $scope['rowDatas'][index]['hasError'] = true;
          break;
        }
        $scope['rowDatas'][index]['hasError'] = false;
      }
      return result;
    }

    function checkAllNumber() {
      let result = true;
      for (let index = 0; index < $scope['rowDatas'].length; index++) {
        const morning = parseFloat($scope['rowDatas'][index]['morning']);
        const afternoon = parseFloat($scope['rowDatas'][index]['afternoon']);
        const evening = parseFloat($scope['rowDatas'][index]['evening']);
        const night = parseFloat($scope['rowDatas'][index]['night']);
        const number = $scope['rowDatas'][index]['number'];
        if (!number) {
          alert('Vui lòng cho biết số lượng thuốc !');
          result = false;
          $scope['rowDatas'][index]['hasError'] = true;
          break;
        }
        if ((morning || afternoon || evening || night) && morning + afternoon + evening + night > number) {
          alert('Số lượng thuốc không hợp lệ !');
          result = false;
          $scope['rowDatas'][index]['hasError'] = true;
          break;
        }
        // if (!morning && !afternoon && !evening && !night) {
        //   alert("Vui lòng cho biết liều lượng uống !");
        //   result = false;
        //   $scope["rowDatas"][index]["hasError"] = true;
        //   break;
        // } else if (!number) {
        //   alert("Vui lòng cho biết số lượng thuốc !");
        //   result = false;
        //   $scope["rowDatas"][index]["hasError"] = true;
        //   break;
        // } else if (morning + afternoon + evening + night > number) {
        //   alert("Số lượng thuốc không hợp lệ !");
        //   result = false;
        //   $scope["rowDatas"][index]["hasError"] = true;
        //   break;
        // }
        $scope['rowDatas'][index]['hasError'] = false;
      }
      return result;
    }

    function getStatusList() {
      const allStatus = [
        {
          // 0
          name: 'Chờ liên hệ',
          value: 'new'
        },
        {
          // 1
          name: 'Chờ nhập thuốc',
          value: 'draft'
        },
        {
          // 2
          name: 'Chờ xác nhận',
          value: 'wait_confirm'
        },
        {
          // 3
          name: 'Đã xác nhận',
          value: 'confirmed'
        },
        {
          // 4
          name: 'Chờ giao hàng',
          value: 'delivery'
        },
        {
          // 5
          name: 'Hoàn thành',
          value: 'done'
        },
        {
          // 6
          name: 'Huỷ',
          value: 'cancel'
        },
        {
          // 7
          name: 'Hoàn tiền',
          value: 'refund'
        }
      ];
      const currentInd = allStatus.findIndex(item => item.value === $scope.prescription.pres_status_new);
      let result;
      switch (currentInd) {
        case 0: {
          result = [...allStatus].filter((_v, _i) => _i === 0 || _i === 1 || _i === 6);
          break;
        }
        case 1: {
          result = [...allStatus].filter((_v, _i) => _i === 6 || _i === 1);
          break;
        }
        case 2: {
          result = [...allStatus].filter((_v, _i) => [1, 2, 3, 6].includes(_i));
          break;
        }
        case 3: {
          if ($scope.prescription.hasOwnProperty('paymentType') && $scope.prescription.paymentType === 'postpaid') {
            result = [...allStatus].filter((_v, _i) => [1, 3, 4, 6].includes(_i));
            break;
          } else {
            result = [...allStatus].filter((_v, _i) => [3, 4, 6].includes(_i));
            break;
          }
        }
        case 4: {
          result = [...allStatus].filter((_v, _i) => [4, 5, 6].includes(_i));
          break;
        }
        case 5: {
          result = [...allStatus].filter((_v, _i) => _i === 5);
          break;
        }
        case 6: {
          result = [...allStatus].filter((_v, _i) => _i === 6);
          break;
        }
        case 7: {
          result = [...allStatus].filter((_v, _i) => _i === 7);
          break;
        }
        default: {
          result = [];
        }
      }
      return result;
    }

    $scope.RotateImage = function() {
      const currentIndex = $scope.indexImg;
      const currentImageLink = $scope.prescription.images[currentIndex].url;
      const imageName =
        currentImageLink.indexOf('/api/prescription/image/') > -1
          ? currentImageLink.split('/api/prescription/image/')[1]
          : '';
      if (typeof imageName === 'string' && imageName.trim() !== '') {
        $http({
          url: `${commonService.PREFIX_SERVER_URL}${ROTATE_IMAGE.replace(':name', imageName)}`,
          method: 'GET'
        }).then(async suc => {
          if (suc && suc.data && suc.data.result == 'true') {
            // $("#presImage").attr("src", "");
            // ChangeHTMLImg(currentIndex);
            // const targetImage = $("#presImage").magnify();
            // targetImage.destroy();
            // $("#presImage").magnify();
            // window.location.reload(true);
            ChangeHTMLImg(currentIndex);
            return;
          } else {
            alert('Có lỗi xảy ra, vui lòng thử lại !');
            return;
          }
        });
      }
    };

    $scope.DownloadImage = function() {
      const currentIndex = $scope.indexImg;
      if ($scope.prescription && $scope.prescription.images && $scope.prescription.images[currentIndex]) {
        const currentImageLink = $scope.prescription.images[currentIndex].url + '?oh_token=' + $localStorage.token;
        return $http({
          url: currentImageLink,
          method: 'GET',
          responseType: 'arraybuffer'
        }).then(data => {
          let anchor = angular.element('<a/>');
          let blob = new Blob([data.data]);
          anchor
            .attr({
              href: window.URL.createObjectURL(blob),
              target: '_blank',
              download: 'hinh_anh_toa_thuoc.png'
            })[0]
            .click();
        });
      }
    };

    function Detail(id) {
      $scope.indexImg = 0;
      $scope.imgHTML = 'Đang load ảnh...';
      return $http({
        url: `${commonService.PREFIX_SERVER_URL}${DETAIL_PRES.replace(':id', id)}`,
        method: 'GET'
      }).then(async suc => {
        if (suc && suc.data && suc.data.result == 'true') {
          const oneHealthData = suc.data.one_health_msg;
          $scope.prescription = oneHealthData;
          $scope.countImg = $scope.prescription.images.length;
          $scope.currentStatus = $scope.prescription.pres_status_new;
          $scope.status = getStatusList();
          if ($scope.prescription.pres_status_new !== 'draft') {
            const tempDrug = await getTempDrug();
            if (tempDrug && tempDrug.data.result === 'true' && tempDrug.data.one_health_msg) {
              $scope['rowDatas'] = [...tempDrug.data.one_health_msg.rowDatas];
              $scope['drugStoreIDs'] = tempDrug.data.one_health_msg.drugStoreIDs;
              $scope['drugStores'] = tempDrug.data.one_health_msg.drugStores;
              $scope.checkAll = false;
            }
            $scope['presDetails'] = [...oneHealthData.prescription].reduce((rs, rowData) => {
              let newItem = {
                ...rowData
              };
              newItem['morning'] = parseFloat(newItem['how_use']['morning']['quantity']);
              newItem['afternoon'] = parseFloat(newItem['how_use']['afternoon']['quantity']);
              newItem['evening'] = parseFloat(newItem['how_use']['evening']['quantity']);
              newItem['night'] = parseFloat(newItem['how_use']['night']['quantity']);
              newItem['insurance_name'] = newItem['drug']['insurance_name'];
              newItem['original_name'] = newItem['drug']['original_name'];
              newItem['price'] = newItem['drug']['price'];
              newItem['priceToString'] = newItem['drug']['price'].toLocaleString();
              newItem['totalAmount'] = (
                parseFloat(newItem['drug']['price']) * parseInt(newItem['total_quantity'])
              ).toLocaleString();
              rs.push(newItem);
              return rs;
            }, []);
            $scope.prescription['totalAmountToString'] = $scope.prescription['totalAmount']
              ? $scope.prescription['totalAmount'].toLocaleString()
              : 0;
            $scope.prescription['originAmountToString'] = $scope.prescription['originAmount']
              ? $scope.prescription['originAmount'].toLocaleString()
              : 0;
          } else {
            const tempDrug = await getTempDrug();
            if (tempDrug && tempDrug.data.result === 'true' && tempDrug.data.one_health_msg) {
              $scope.isTempDrug = true;
              $scope['rowDatas'] = [...tempDrug.data.one_health_msg.rowDatas];
              $scope['drugStoreIDs'] = tempDrug.data.one_health_msg.drugStoreIDs;
              $scope['drugStores'] = tempDrug.data.one_health_msg.drugStores;
              $scope.checkAll = false;
            }
          }
          ChangeHTMLImg($scope.indexImg);
          // $timeout(function() {
          //   ChangeHTMLImg($scope.indexImg);
          // }, 100);
          updateLocation(oneHealthData.coordinate.lat, oneHealthData.coordinate.long);
        } else {
          alert('Có lỗi xảy ra !');
        }
      });
    }

    function ChangeHTMLImg(index) {
      // console.log(
      //   "index",
      //   index,
      //   "countImg",
      //   $scope.countImg,
      //   "$scope.prescription.textDrugs",
      //   $scope.prescription.textDrugs,
      //   "$scope.viewMode",
      //   $scope.viewMode
      // );
      // ------------ scan toa thuoc
      // const imageLink = $scope.prescription.images[index].url + '?oh_token=' + $localStorage.token;
      // RequestPromise(`${imageLink.replace('/image/', '/scan-image/')}`, 'GET')
      //   .then(scanData => {
      //     console.log('------> scanData', scanData);
      //   })
      //   .catch(err => {
      //     console.log('------> scanData error', err);
      //   });

      if ($scope.prescription.textDrugs.length) {
        const tableData = $scope.prescription.textDrugs.map(textDrugItem => {
          return `<tr style="text-align: center; font-weight: bold">
          <td>${textDrugItem['name']}</td>
          <td>${textDrugItem['quantity']}</td>
        </tr>`;
        });
        $scope.textDrug = `<table class="table table-striped b-t b-light" style="max-width: 500px;min-width: 300px">
      <thead>
        <tr>
          <th>Tên Thuốc</th>
          <th>Số Lượng</th>
        </tr>
      </thead>
      <tbody>
        ${tableData}
      </tbody>
    </table>`;
      }

      if (index === $scope.countImg && $scope.prescription.textDrugs.length && $scope.viewMode === 'SPLIT') {
        $('.magnify').hide();
        $('#textDrugSplit').show();
        const tableData = $scope.prescription.textDrugs.map(textDrugItem => {
          return `<tr style="text-align: center; font-weight: bold">
            <td>${textDrugItem['name']}</td>
            <td>${textDrugItem['quantity']}</td>
          </tr>`;
        });
        $scope.textDrugSplit = `<table class="table table-striped b-t b-light" style="max-width: 500px;min-width: 300px">
        <thead>
          <tr>
            <th>Tên Thuốc</th>
            <th>Số Lượng</th>
          </tr>
        </thead>
        <tbody>
          ${tableData}
        </tbody>
      </table>`;
      } else {
        $('#textDrugSplit').hide();
        $('.magnify').show();
      }
      // console.log("----test", $scope);
      if ($scope.prescription && $scope.prescription.images && $scope.prescription.images[index]) {
        let imgClass = 'prescriptionImage';
        if ($scope.viewMode === 'SPLIT') {
          imgClass = 'prescriptionImage-split';
        }
        const imageLink =
          $scope.prescription.images[index].url + '?oh_token=' + $localStorage.token + '&_ts=' + Date.now();
        $scope.currentImageLink = imageLink;
        // $("#presImage").attr("src", imageLink);
        $('#presImage').attr('data-magnify-src', imageLink);
        $('#presImage').addClass(imgClass);
        $('#presImage').magnify();
      } else {
        $scope.imgHTML = '<h4>Không tìm thấy ảnh !</h4>';
      }
      //alert($scope.imgHTML);
    }

    function createNewDrug() {
      return {
        morning: 0,
        afternoon: 0,
        evening: 0,
        night: 0,
        days: 0,
        number: 0,
        price: 0,
        totalPrice: 0,
        openInputNumber: false,
        noteText: '',
        hasError: false
      };
    }

    $scope.shipPriceChanged = function() {
      let newValue = $scope.shipPrice.replace(/\,/g, '');
      $scope.shipPrice = isNaN(parseFloat(newValue)) ? '0' : parseFloat(newValue).toLocaleString();
    };
  });

angular.module('myApp').controller('DrugItemController', function($scope) {
  $scope.$watch(
    'dt',
    function(newVal, oldVal) {
      const dayNumberChanged = ['morning', 'afternoon', 'evening', 'night'].some(item => newVal[item] !== oldVal[item]);
      const daysChanged = newVal['days'] !== oldVal['days'];
      const numberChanged = newVal['number'] !== oldVal['number'];
      const firstCond = ['morning', 'afternoon', 'evening', 'night'].some(
        item => typeof parseFloat(newVal[item]) === 'number' && parseFloat(newVal[item]) > 0
      );
      const daysValid = typeof newVal['days'] === 'number' && newVal['days'] > 0;
      const numberValid = typeof newVal['number'] === 'number' && newVal['number'] > 0;
      const perDay = ['morning', 'afternoon', 'evening', 'night'].reduce((rs, currentItem) => {
        rs += parseFloat(newVal[currentItem]);
        return rs;
      }, 0);
      console.log('watcher_dt', {
        oldVal,
        newVal
      });
      // let searchTextChaged = false;
      // if (newVal.searchText && newVal.searchText)
      if (dayNumberChanged && firstCond && daysValid && numberValid && !daysChanged && !numberChanged) {
        // searchTextChaged = newVal.searchText.drugName !== oldVal.searchText.drugName || newVal.searchText.rawDrug !== oldVal.searchText.rawDrug;
        // console.log('->TEST1', JSON.stringify({
        //   perDay,
        //   newNumber: newVal['number'],
        //   scopeNumber: $scope['dt']['number'],
        //   newDays: newVal['days'],
        //   scopeDays: $scope['dt']['days']
        // }, null, 2));
        $scope['dt']['days'] = 0;
        $scope['dt']['number'] = 0;
      } else if (firstCond && daysChanged && !$scope['dayChangeByNumber']) {
        // console.log('->TEST2', JSON.stringify({
        //   perDay,
        //   newNumber: newVal['number'],
        //   scopeNumber: $scope['dt']['number'],
        //   newDays: newVal['days'],
        //   scopeDays: $scope['dt']['days']
        // }, null, 2));
        $scope['dt']['number'] = Math.ceil(perDay * newVal['days']);
        $scope['numberChangeByDays'] = true;
        return;
      } else if (firstCond && numberChanged && !$scope['numberChangeByDays']) {
        // console.log('->TEST3', JSON.stringify({
        //   perDay,
        //   newNumber: newVal['number'],
        //   scopeNumber: $scope['dt']['number'],
        //   newDays: newVal['days'],
        //   scopeDays: $scope['dt']['days']
        // }, null, 2));
        $scope['dt']['days'] = Math.ceil(newVal['number'] / perDay);
        $scope['dayChangeByNumber'] = true;
        return;
      }
      $scope['dayChangeByNumber'] = false;
      $scope['numberChangeByDays'] = false;
    },
    true
  );
});
