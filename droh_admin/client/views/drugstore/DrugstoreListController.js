angular.module("myApp").controller("DrugstoreListController", function ($scope, $window, $mdDialog, DrugstoreService, commonService, ProvinceService, DistrictService, $storageService) {
    $scope.limit = commonService.perpage;
    $scope.current_page = 1
    $scope.total_page = 1
    $scope.pages = [];
    $scope.drugstores = []
    $scope.lstProvince = []
    $scope.isSearch = false
    $scope.sortFeild = null
    $scope.stateSort = 1
    $scope.from = ''
    $scope.to = ''
    $scope.sort = null
    $scope.permission = $storageService.getSessionStorage('permission_by_user');
    $scope.listActive = [
        {
            value: true,
            key: "Hoạt động"
        },
        {
            value: false,
            key: "Không Hoạt động"
        }
    ]
    $scope.lstProvince = [];
    let options = { page: 1 }
    var Init = async function () {
        $scope.isSearch = false;
        assignEvent();
        $scope.drugstores = await getDrugstores();
        if ($scope.drugstores && $scope.drugstores.length !== 0) {
            $scope.pages = getPages($scope.drugstores.length, $scope.limit);
        }
        $scope.lstProvince = await getProvinces();
    }

    Init();
    //*********************************  SEARCH *********************************/
    $scope.Search = async function (type) {
        switch (type) {
            case 'search':
                if (!$scope.search_value) {
                    $mdDialog.show($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Vui lòng nhập tên nhà thuốc.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'))

                }
                options.search = $scope.search_value;
                break;
            case 'filter':
                if (!$scope.from_date || !$scope.to_date) {
                    $mdDialog.show($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Ngày bắt đầu và ngày kết thúc không đúng.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'))
                }
                options.from = new Date($scope.from_date);
                options.to = new Date($scope.to_date);
                break;
        }
        $scope.drugstores = await getDrugstores(options);
        $scope.pages = await getPages(options);
    }
    //*********************************  CREATE DIALOG *********************************/
    $scope.Create = function () {
        $mdDialog.show({
            templateUrl: 'client/views/drugstore/drugstore_addnew.html',
            locals: { lstProvince: $scope.lstProvince },
            controller: function ($scope, locals) {
                $scope.listActive = [{ value: true, key: 'Hoạt động' }, { value: false, key: 'Không hoạt động' }];
                $scope.lstProvince = [];
                $scope.lstDistrict = [];
                $scope.lstWard = [];
                async function Init() {
                    $scope.lstProvince = locals.lstProvince;
                    setDefaultCreateData();
                }

                $scope.Create = function () {
                    DrugstoreService.Create($scope.drugstoreCreate, function (err, result) {
                        let errMessage = "";
                        if (err || result.data === "false") { 
                            console.log(err);
                            errMessage = 'Thêm nhà thuốc thất bại. Vui lòng kiểm tra thông tin đơn thuốc' 
                        }
                        errMessage = 'Thêm nhà thuốc thành công.';
                        $scope.close();
                        $mdDialog.show($mdDialog.alert()
                            .clickOutsideToClose(true)
                            .title('Thông báo')
                            .textContent(errMessage)
                            .ariaLabel('Thông báo')
                            .ok('Đóng'));
                    
                        setDefaultCreateData();
                        
                    });
                }

                $scope.close = function () {
                    $mdDialog.hide();
                };

                $scope.init = () => Init();

                $scope.addProvinceAdress = function (province) {
                    if (!province) { return $scope.lstDistrict = []; }
                    DistrictService.FindByProvince(province.province_id, function (err, result) {
                        if (err || !result.data || !result.data.result || result.data.result == "false") {
                            $mdDialog.show($mdDialog.alert()
                                .clickOutsideToClose(true)
                                .title('Thông báo')
                                .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                                .ariaLabel('Cảnh báo')
                                .ok('Đóng'));
                            if (err) { console.log(err); }
                            return $scope.lstDistrict = [];
                        }
                        $scope.lstDistrict = result.data.one_health_msg;
                    });
                }

                $scope.addDistrictAdress = function (district) {
                    if (!district) { return $scope.lstWard = []; }
                    DistrictService.FindByDistrict(district.district_id, function (err, result) {
                        if (err || !result.data || !result.data.result || result.data.result == "false") {
                            $mdDialog.show($mdDialog.alert()
                                .clickOutsideToClose(true)
                                .title('Thông báo')
                                .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                                .ariaLabel('Cảnh báo')
                                .ok('Đóng'));
                            if (err) { console.log(err); }
                            return $scope.lstWard = [];
                        }
                        $scope.lstWard = result.data.one_health_msg;
                    });
                }

                function setDefaultCreateData() {
                    $scope.drugstoreCreate = {
                        active: false,
                        district: 35659821,
                        province: 100,
                        address: "",
                        address_full: "",
                    }
                }
            }
        }).finally(() => Init());
    }

    //*********************************  EDIT DIALOG *********************************/
    $scope.Edit = function (drugstore) {
        $mdDialog.show({
            templateUrl: 'client/views/drugstore/drugstore_edit.html',
            locals: { drugstore: drugstore, lstProvince: $scope.lstProvince, listActive: $scope.listActive },
            controller: function ($scope, locals) {
                $scope.listActive = locals.listActive;
                $scope.lstProvince = locals.lstProvince || [];
                $scope.lstDistrict = [];
                $scope.lstWard = [];

                $scope.currentDrugstore = locals.drugstore;
                let loctaionCurrent = $scope.currentDrugstore.location || {};
                async function Init() {
                    assignEvent();
                }

                $scope.Update = function () {
                    DrugstoreService.UpdateByID($scope.currentDrugstore._id, $scope.currentDrugstore, function (err, result) {
                        let errMessage = "";
                        if (err || result.data === "false") { 
                            console.log(err);
                            errMessage = 'Cập nhật nhà thuốc thất bại. Vui lòng kiểm tra thông tin đơn thuốc' 
                        }
                        errMessage = 'Cập nhật nhà thuốc thành công.';
                        $scope.close();
                        $mdDialog.show($mdDialog.alert()
                            .clickOutsideToClose(true)
                            .title('Thông báo')
                            .textContent(errMessage)
                            .ariaLabel('Thông báo')
                            .ok('Đóng'));
                    });
                }

                $scope.close = function () {
                    $mdDialog.hide();
                };

                $scope.init = () => Init();

                $scope.addProvinceAdress = function (province) {
                    let lstDistrict = [];
                    if (!province) { return $scope.lstDistrict = lstDistrict; }

                    DistrictService.FindByProvince(province.province_id, function (err, result) {
                        if (err || !result.data || !result.data.result || result.data.result == "false") {
                            $mdDialog.show($mdDialog.alert()
                                .clickOutsideToClose(true)
                                .title('Thông báo')
                                .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                                .ariaLabel('Cảnh báo')
                                .ok('Đóng'));
                            if (err) { console.log(err); }
                            return $scope.lstDistrict = lstDistrict;
                        }
                        lstDistrict = result.data.one_health_msg;
                        $scope.lstDistrict = lstDistrict;
                        setDistrictItem(lstDistrict);
                    });
                }

                $scope.addDistrictAdress = function (district) {
                    let lstWard = [];
                    if (!district) { return $scope.lstWard = lstWard; }
                    DistrictService.FindByDistrict(district.district_id, function (err, result) {
                        if (err || !result.data || !result.data.result || result.data.result == "false") {
                            $mdDialog.show($mdDialog.alert()
                                .clickOutsideToClose(true)
                                .title('Thông báo')
                                .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                                .ariaLabel('Cảnh báo')
                                .ok('Đóng'));
                            if (err) { console.log(err); }
                            return $scope.lstWard = [];
                        }
                        lstWard = result.data.one_health_msg
                        $scope.lstWard = lstWard;
                        setWardItem(lstWard);
                    });
                }

                function setDistrictItem(lstDistrict) {
                    if (lstDistrict.length !== 0) {
                        for (let i = 0; i < lstDistrict.length; i++) {
                            const district = lstDistrict[i];
                            if (loctaionCurrent.district.district_id === district.district_id) {
                                return $scope.currentDrugstore.district = district;
                            }
                        }
                    }
                }

                function setWardItem(lstWard) {
                    if (lstWard.length !== 0) {
                        for (let i = 0; i < lstWard.length; i++) {
                            const ward = lstWard[i];
                            if (loctaionCurrent.ward.ward_id === ward.ward_id) {
                                return $scope.currentDrugstore.ward = ward;
                            }
                        }
                    }
                }

                function setActiveItem(params) {
                    if ($scope.currentDrugstore.active === true) {
                        $scope.currentDrugstore.active = $scope.listActive[0];// Hoạt động 
                    } else {
                        $scope.currentDrugstore.active = $scope.listActive[1];// Không hoạt động
                    }
                }

                function assignEvent() {
                    // Location
                    if (loctaionCurrent.address) {
                        $scope.currentDrugstore.address = loctaionCurrent.address;
                    }
                    if (loctaionCurrent.province) {
                        $scope.addProvinceAdress(loctaionCurrent.province);
                        if ($scope.lstProvince.length !== 0) {
                            for (let i = 0; i < $scope.lstProvince.length; i++) {
                                const province = $scope.lstProvince[i];
                                if (loctaionCurrent.province.province_id === province.province_id) {
                                    $scope.currentDrugstore.province = province;
                                }
                            }
                        }
                    }
                    if (loctaionCurrent.district) {
                        $scope.addDistrictAdress(loctaionCurrent.district);

                    }
                    if (loctaionCurrent.ward) {
                        $scope.addDistrictAdress(loctaionCurrent.ward);
                    }
                    //Active
                    setActiveItem();
                }
            }
        }).finally(() => Init());
    }

    //*********************************  DETAIL DIALOG *********************************/
    $scope.ShowDetail = function (drugstore) {
        $mdDialog.show({
            templateUrl: 'client/views/drugstore/drugstore_detail.html',
            locals: { currentDrugstore: drugstore },
            controller: function ($scope, locals) {
                $scope.currentDrugstore = locals.currentDrugstore;

                $scope.close = function () { $mdDialog.hide(); };

                $scope.init = () => Init();
            }
        }).finally(() => Init());
    }
    //*********************************  DETAIL DIALOG *********************************/

    $scope.SetPage = function (page) {
        $scope.current_page = page;
        options.page = page;
        Init();
    }

    $scope.PreviousPage = function () {
        if ($scope.current_page > 1) {
            $scope.current_page--;
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.NextPage = function () {
        if ($scope.current_page < $scope.total_page) {
            $scope.current_page++;
            $scope.SetPage($scope.current_page)
        }
    }

    $scope.SortFeild = function (sortFeild) {
        if (sortFeild != $scope.sortFeild) {
            $scope.sortFeild = sortFeild
            $scope.stateSort = 1
        } else {
            $scope.stateSort = -1
        }

        options.sortFeild = $scope.sortFeild
        options.sortType = $scope.stateSort
        $scope.SetPage(1)
        Init();
    }

    $scope.close = function () {
        $mdDialog.hide();
    }

    function getDrugstores(options = null) {
        return new Promise((relsove, reject) => {
            let drugstores = [];
            DrugstoreService.GetAll(function (err, result) {
                if (err || !result.data || !result.data.result || result.data.result == "false") {
                    $mdDialog.show($mdDialog.alert().clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent('Xảy ra lỗi cập nhật dữ liệu.')
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                    if (err) {
                        console.log(err);
                        return reject(err);
                    }
                    return relsove(drugstores);
                }
                relsove(result.data.one_health_msg);
            }, options);
        });
    }

    function getPages(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        return commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1)
    }

    function getProvinces() {
        return new Promise((relsove, reject) => {
            ProvinceService.GetList(function (err, result) {
                if (err || !result.data || !result.data.result || result.data.result == "false") {
                    $mdDialog.show($mdDialog.alert().clickOutsideToClose(true).title('Thông báo').textContent('Xảy ra lỗi cập nhật dữ liệu.').ariaLabel('Cảnh báo').ok('Đóng'));
                    if (err) {
                        console.log(err);
                        return reject(err);
                    }
                    return relsove([]);
                }

                relsove(result.data.one_health_msg);
            }, options);
        });
    }

    function assignEvent() {
        $('#from_date').datetimepicker({
            format: 'MM/DD/YYYY', ignoreReadonly: true
        }).on("dp.change", function (e) {
            $('#from_date').data("DateTimePicker").minDate(e.date)
            $scope.from_date = $(this).val()
        })

        $('#to_date').datetimepicker({
            format: 'MM/DD/YYYY', ignoreReadonly: true, useCurrent: false
        }).on("dp.change", function (e) {
            $('#to_date').data("DateTimePicker").maxDate(e.date)
            $scope.to_date = $(this).val()
        })
    }

})