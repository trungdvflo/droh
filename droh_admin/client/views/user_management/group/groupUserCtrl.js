/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("GroupUserListCtrl", function ($scope, $http, $localStorage, $location, $routeParams, UserService, $mdDialog, commonService) {

    var API_LIST_GROUP = commonService.PREFIX_SERVER_URL + '/api/user/groups';
    var API_DELETE = commonService.PREFIX_SERVER_URL + '/api/user/group'


    $scope.init = function () {
        $scope.headers = {
            'oh_token': $localStorage.token,
            limit: 20,
            sort: {
                created_time: 'DESC'
            }
        };
        $scope.current_page = 1;
        init($scope.headers, $scope.current_page)
    };


    $scope.createNewGroupUser = function (data = null) {
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/user_management/group/_puGroups.html',
            locals: {
                data: data
            },
            controller: function ($scope, locals, $localStorage, $http, commonService) {
                var PREFIX = commonService.PREFIX_SERVER_URL;
                var API_CreateGroup = PREFIX + '/api/user/group'
                $scope.init = function () {
                    $scope.group = locals.data || {};
                    $scope.headers = {
                        'oh_token': $localStorage.token
                    }
                };

                $scope.save = function () {
                    $http({
                        method: 'POST',
                        url: API_CreateGroup,
                        data: {
                            'one_health_msg': $scope.group
                        },
                        headers: $scope.headers
                    }).then(function (success) {
                        $scope.close()
                    }, function (err) {
                        console.log('err', err)
                        error('Có lỗi xảy ra, vui lòng thử lại')
                    });
                };


                function error(error) {
                    $mdDialog.show($mdDialog.alert()
                        .clickOutsideToClose(true)
                        .title('Thông báo')
                        .textContent(error)
                        .ariaLabel('Cảnh báo')
                        .ok('Đóng'));
                };

                $scope.close = function () {
                    $mdDialog.hide()
                }
            }
        });
        mdModal.finally(function () {
            $scope.init()
        })
    };
    $scope.EditGroup = function (group) {

        $scope.createNewGroupUser(group);
    }

    $scope.SetPage = function (page) {
        $scope.current_page = page;
        init($scope.headers, page);
    }


    $scope.PreviousPage = function () {
        if ($scope.current_page > 1) {
            $scope.current_page--;
            $scope.SetPage($scope.current_page)
        }
    };

    $scope.NextPage = function () {
        if ($scope.current_page < $scope.total_page) {
            $scope.current_page++;
            $scope.SetPage($scope.current_page)
        }
    };

    $scope.ShowDetailUserInGroup = function (group) {
        $location.path('/user/in-group/' + group._id)
    };
    $scope.DeleteGroup = function (group) {
        $http({
            method: 'DELETE',
            url: API_DELETE + '/' + group._id,
            data: {
                'one_health_msg': group
            },
            headers: $scope.headers
        }).then(function (success) {
            $scope.init()
        }, function (err) {
            error('Có lỗi xảy ra, vui lòng thử lại')
        });
    };


    function error(error) {
        $mdDialog.show($mdDialog.alert()
            .clickOutsideToClose(true)
            .title('Thông báo')
            .textContent(error)
            .ariaLabel('Cảnh báo')
            .ok('Đóng'));
    };

    function init(headers, page) {
        $scope.pages = [];

        if (page)
            headers['page'] = page
        // if (active == true || active == false)
        //     headers['active'] = active
        // if (startDate && endDate) {
        //     headers['start'] = startDate;
        //     headers['end'] = endDate
        // } else {
        //     delete headers['start']; delete headers['end']
        // };
        $http({
            method: 'GET',
            url: API_LIST_GROUP,
            headers: headers
        }).then(function (success) {
            console.log('suc', success)
            if (success.data) {
                $scope.groups = success.data.one_health_msg.result;
                var page = Math.ceil(success.data.one_health_msg.totals / 20);
                var i = 1
                while (i <= page) {
                    $scope.pages.push(i);
                    i++
                };
                $scope.total_page = $scope.pages.length

            }

        }, function (err) {
            console.log('err', err)

        });
    }

})