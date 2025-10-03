/**
 * Created by Admin on 5/9/2017.
 */
angular.module("myApp").controller("ListUserInGroups", function ($scope, $http, $localStorage, $location, $routeParams, UserService, $mdDialog, commonService) {
    $scope.id = $routeParams.id;
    var API_LIST_GROUP = commonService.PREFIX_SERVER_URL + '/api/user/in_groups/' + $routeParams.id;
    var API_REMOVE_GROUP = commonService.PREFIX_SERVER_URL + '/api/user/in_group/'
    $scope.init = function () {

        console.log('$routeParams.id', $scope.id)

        $scope.headers = {
            'oh_token': $localStorage.token,
            limit: 20,
            skip: 0,
            sort: {
                created_time: -1
            }
        };
        $scope.current_page = 1
        getList($scope.headers, $scope.current_page = 1)
    };



    $scope.Import = function () {
        var mdModal = $mdDialog.show({
            templateUrl: 'client/views/user_management/group/_puImportUser.html',
            locals: {
                id: $scope.id
            },
            controller: function ($scope, $localStorage, $http, locals, commonService) {
                var API_ADD_USER_TO_GROUP = commonService.PREFIX_SERVER_URL + '/api/user/in_group/' + locals.id;

                $scope.init = function () {
                    $scope.phones = [];
                    $scope.headers = {
                        "oh_token": $localStorage.token
                    };
                    $scope.views = '';
                };
                $scope.chooseFile = function () {
                    $('input[type=file]').click();
                };
                $scope.importFile = function (result) {
                    if (result) {
                        if (result.data) {
                            result.data.map(function (item) {
                                $scope.phones.push(item['phone'])
                            });
                            $scope.views = $scope.phones.join(', ');
                        }
                    }
                };
                $scope.addPhone = function () {
                    $scope.phones.push($scope.text);
                    $scope.views = $scope.views ? $scope.views += ', ' + $scope.text : $scope.text;
                    $scope.text = '';
                };
                $scope.keyDown = function (e) {
                    if (e.key == 'Enter')
                        $scope.addPhone()
                }
                $scope.save = function () {
                    $http({
                        method: 'PUT',
                        url: API_ADD_USER_TO_GROUP,
                        headers: $scope.headers,
                        data: {
                            "one_health_msg": {
                                phones: $scope.phones
                            }
                        }
                    }).then(function (success) {
                        $scope.close()
                    }, function (err) {
                        console.log('err', err)
                        error('Có lỗi xảy ra, vui lòng thử lại')
                    });
                }

                $scope.close = function () {
                    $mdDialog.hide()
                };

            }
        });
        mdModal.finally(function () {
            $scope.init()
        })
    }








    $scope.SetPage = function (page) {
        $scope.current_page = page;
        getList($scope.headers, page);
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
    $scope.RemoveGroup = function (item) {
        $http({
            method: 'DELETE',
            url: API_REMOVE_GROUP + $routeParams.id + "/" + item.user._id,
            data: {
                "one_health_msg": {

                }
            },
            headers: $scope.headers
        }).then(function (sucess) {
            getList($scope.headers, $scope.current_page)
        }, function (err) {
            console.log('err', err)

        });
    }


    function getList(headers, page) {
        $scope.pages = [];

        if (page)
            headers['page'] = page

        $http({
            method: 'GET',
            url: API_LIST_GROUP,
            headers: headers
        }).then(function (success) {
            console.log('suc', success)
            if (success.data) {
                $scope.info = success.data.one_health_msg.info;
                $scope.data = success.data.one_health_msg.result;
                $scope.totals = success.data.one_health_msg.totals;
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