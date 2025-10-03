var GET_SETTING = "/dice-game/setting";
var SAVE_SETTING = "/dice-game/setting"
var UPLOAD_IMAGE = "/dice-game/image";
var UPDATE_DAY = "/dice-game/days/:id"
var CREATE_DAY = "/dice-game/days/"
angular.module("myApp").controller("DiceSettingController", function ($scope, $timeout, $document, $http, $window, $mdDialog, DrugstoreService, commonService, ProvinceService, DistrictService, $storageService) {
    $scope.data = {
        "_id": "5de89eba355f6cb585ea1838",
        "total_gift": 100,
        "rate_per_gamer": 30,
        "time_start": "2019-11-30T17:00:00.000Z",
        "time_end": "2019-12-29T17:00:00.000Z",
        "modified_time": "2019-12-05T05:58:58.320Z",
        "created_time": "2019-12-05T05:58:58.320Z",
        "six_face": {
            "face_one": {
                "is_primary": false,
                "url": "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693"
            },
            "face_two": {
                "is_primary": false,
                "url": "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693"
            },
            "face_three": {
                "is_primary": false,
                "url": "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693"
            },
            "face_four": {
                "is_primary": false,
                "url": "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693"
            },
            "face_five": {
                "is_primary": false,
                "url": "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693"
            },
            "face_six": {
                "is_primary": true,
                "url": "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693"
            }
        },
        "day": [
            {
                "_id": "5de8b21e9923aabe1c2a7a24",
                "date": "2019-12-06",
                "modified_time": "2019-12-05T07:29:16.535Z",
                "created_time": "2019-12-05T07:29:16.535Z",
                "level": {
                    "CHUOT_KIM_CUONG": 1,
                    "CHUOT_VANG": 5,
                    "CHUOT_BAC": 10,
                    "CHUOT_DONG": 15,
                    "CHUOT_XAM": 60
                },
                "hour": [
                    {
                        "time": 0,
                        "rate": 0,
                        "_id": "5de8b21e9923aabe1c2a7a3c"
                    },
                    {
                        "time": 1,
                        "rate": 0,
                        "_id": "5de8b21e9923aabe1c2a7a3b"
                    },
                    {
                        "time": 2,
                        "rate": 0,
                        "_id": "5de8b21e9923aabe1c2a7a3a"
                    },
                    {
                        "time": 3,
                        "rate": 0,
                        "_id": "5de8b21e9923aabe1c2a7a39"
                    },
                    {
                        "time": 4,
                        "rate": 0,
                        "_id": "5de8b21e9923aabe1c2a7a38"
                    },
                    {
                        "time": 5,
                        "rate": 0,
                        "_id": "5de8b21e9923aabe1c2a7a37"
                    },
                    {
                        "time": 6,
                        "rate": 0,
                        "_id": "5de8b21e9923aabe1c2a7a36"
                    },
                    {
                        "time": 7,
                        "rate": 0,
                        "_id": "5de8b21e9923aabe1c2a7a35"
                    },
                    {
                        "time": 8,
                        "rate": 10,
                        "_id": "5de8b21e9923aabe1c2a7a34"
                    },
                    {
                        "time": 9,
                        "rate": 20,
                        "_id": "5de8b21e9923aabe1c2a7a33"
                    },
                    {
                        "time": 10,
                        "rate": 10,
                        "_id": "5de8b21e9923aabe1c2a7a32"
                    },
                    {
                        "time": 11,
                        "rate": 10,
                        "_id": "5de8b21e9923aabe1c2a7a31"
                    },
                    {
                        "time": 12,
                        "rate": 0,
                        "_id": "5de8b21e9923aabe1c2a7a30"
                    },
                    {
                        "time": 13,
                        "rate": 10,
                        "_id": "5de8b21e9923aabe1c2a7a2f"
                    },
                    {
                        "time": 14,
                        "rate": 10,
                        "_id": "5de8b21e9923aabe1c2a7a2e"
                    },
                    {
                        "time": 15,
                        "rate": 20,
                        "_id": "5de8b21e9923aabe1c2a7a2d"
                    },
                    {
                        "time": 16,
                        "rate": 10,
                        "_id": "5de8b21e9923aabe1c2a7a2c"
                    },
                    {
                        "time": 17,
                        "rate": 10,
                        "_id": "5de8b21e9923aabe1c2a7a2b"
                    },
                    {
                        "time": 18,
                        "rate": 0,
                        "_id": "5de8b21e9923aabe1c2a7a2a"
                    },
                    {
                        "time": 19,
                        "rate": 0,
                        "_id": "5de8b21e9923aabe1c2a7a29"
                    },
                    {
                        "time": 20,
                        "rate": 0,
                        "_id": "5de8b21e9923aabe1c2a7a28"
                    },
                    {
                        "time": 21,
                        "rate": 0,
                        "_id": "5de8b21e9923aabe1c2a7a27"
                    },
                    {
                        "time": 22,
                        "rate": 0,
                        "_id": "5de8b21e9923aabe1c2a7a26"
                    },
                    {
                        "time": 23,
                        "rate": 0,
                        "_id": "5de8b21e9923aabe1c2a7a25"
                    }
                ],
                "__v": 0,
                "total_gift": 100
            },
            {
                "_id": "5de8b22c9923aabe1c2a7a3d",
                "date": "2019-12-05",
                "modified_time": "2019-12-05T07:29:16.535Z",
                "created_time": "2019-12-05T07:29:16.535Z",
                "level": {
                    "CHUOT_KIM_CUONG": 10,
                    "CHUOT_VANG": 5,
                    "CHUOT_BAC": 10,
                    "CHUOT_DONG": 15,
                    "CHUOT_XAM": 60
                },
                "hour": [
                    {
                        "time": 0,
                        "rate": 0,
                        "_id": "5de8b22c9923aabe1c2a7a55"
                    },
                    {
                        "time": 1,
                        "rate": 0,
                        "_id": "5de8b22c9923aabe1c2a7a54"
                    },
                    {
                        "time": 2,
                        "rate": 0,
                        "_id": "5de8b22c9923aabe1c2a7a53"
                    },
                    {
                        "time": 3,
                        "rate": 0,
                        "_id": "5de8b22c9923aabe1c2a7a52"
                    },
                    {
                        "time": 4,
                        "rate": 0,
                        "_id": "5de8b22c9923aabe1c2a7a51"
                    },
                    {
                        "time": 5,
                        "rate": 0,
                        "_id": "5de8b22c9923aabe1c2a7a50"
                    },
                    {
                        "time": 6,
                        "rate": 0,
                        "_id": "5de8b22c9923aabe1c2a7a4f"
                    },
                    {
                        "time": 7,
                        "rate": 0,
                        "_id": "5de8b22c9923aabe1c2a7a4e"
                    },
                    {
                        "time": 8,
                        "rate": 10,
                        "_id": "5de8b22c9923aabe1c2a7a4d"
                    },
                    {
                        "time": 9,
                        "rate": 20,
                        "_id": "5de8b22c9923aabe1c2a7a4c"
                    },
                    {
                        "time": 10,
                        "rate": 10,
                        "_id": "5de8b22c9923aabe1c2a7a4b"
                    },
                    {
                        "time": 11,
                        "rate": 10,
                        "_id": "5de8b22c9923aabe1c2a7a4a"
                    },
                    {
                        "time": 12,
                        "rate": 0,
                        "_id": "5de8b22c9923aabe1c2a7a49"
                    },
                    {
                        "time": 13,
                        "rate": 10,
                        "_id": "5de8b22c9923aabe1c2a7a48"
                    },
                    {
                        "time": 14,
                        "rate": 10,
                        "_id": "5de8b22c9923aabe1c2a7a47",
                        "total_redeem_gift": 8
                    },
                    {
                        "time": 15,
                        "rate": 20,
                        "_id": "5de8b22c9923aabe1c2a7a46"
                    },
                    {
                        "time": 16,
                        "rate": 10,
                        "_id": "5de8b22c9923aabe1c2a7a45"
                    },
                    {
                        "time": 17,
                        "rate": 10,
                        "_id": "5de8b22c9923aabe1c2a7a44"
                    },
                    {
                        "time": 18,
                        "rate": 0,
                        "_id": "5de8b22c9923aabe1c2a7a43"
                    },
                    {
                        "time": 19,
                        "rate": 0,
                        "_id": "5de8b22c9923aabe1c2a7a42"
                    },
                    {
                        "time": 20,
                        "rate": 0,
                        "_id": "5de8b22c9923aabe1c2a7a41"
                    },
                    {
                        "time": 21,
                        "rate": 0,
                        "_id": "5de8b22c9923aabe1c2a7a40"
                    },
                    {
                        "time": 22,
                        "rate": 0,
                        "_id": "5de8b22c9923aabe1c2a7a3f"
                    },
                    {
                        "time": 23,
                        "rate": 0,
                        "_id": "5de8b22c9923aabe1c2a7a3e"
                    }
                ],
                "__v": 0,
                "total_gift": 100
            }
        ],
        "__v": 0
    }

    $scope.permission = commonService.getPermission() || [];

    $scope.gifts = [
        {
            "key": "5de89d2c355f6cb585ea1833",
            "value": "CHUOT_XAM",
            "quantity": 0
        },
        {
            "key": "5de89dcb355f6cb585ea1834",
            "value": "CHUOT_DONG",
            "quantity": 0
        },
        {
            "key": "5de89de5355f6cb585ea1835",
            "value": "CHUOT_BAC",
            "quantity": 0
        },
        {
            "key": "5de89dfa355f6cb585ea1836",
            "value": "CHUOT_VANG",
            "quantity": 0
        },
        {
            "key": "5de89e22355f6cb585ea1837",
            "value": "CHUOT_KIM_CUONG",
            "quantity": 0
        }
    ]

    $scope.dice = [
        {
            seq: 1,
            key: "face_one",
            name: "Mặt 1",
            is_primary: false,
            url: "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693",
            url_view: [],
            wish: "",
            model: null
        },
        {
            seq: 2,
            key: "face_two",
            name: "Mặt 2",
            is_primary: false,
            url: "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693",
            wish: "",
            url_view: [],
            model: null
        },
        {
            seq: 3,
            key: "face_three",
            name: "Mặt 3",
            is_primary: false,
            url: "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693",
            url_view: [],
            wish: "",
            model: null
        },
        {
            seq: 4,
            key: "face_four",
            name: "Mặt 4",
            is_primary: false,
            url: "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693",
            url_view: [],
            wish: "",
            model: null
        },
        {
            seq: 5,
            key: "face_five",
            name: "Mặt 5",
            is_primary: false,
            url: "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693",
            url_view: [],
            wish: "",
            model: null
        },
        {
            seq: 6,
            key: "face_six",
            name: "Mặt 6",
            is_primary: false,
            url: "/images/service/banner/5d96b3f23625ce07368a3b8b.png?1570157557693",
            url_view: [],
            wish: "",
            model: null
        }
    ]

    $scope.time_slots = [
        {
            key: "0",
            value: "00:00",
            rate: 0
        },
        {
            key: "1",
            value: "01:00",
            rate: 0
        },
        {
            key: "2",
            value: "02:00",
            rate: 0
        },
        {
            key: "3",
            value: "03:00",
            rate: 0
        },
        {
            key: "4",
            value: "04:00",
            rate: 0
        },
        {
            key: "5",
            value: "05:00",
            rate: 0
        },
        {
            key: "6",
            value: "06:00",
            rate: 0
        }
    ]

    $scope.init = function () {
        try {
            $scope.time_slots = [];
            for (let i = 0; i < 24; i++) {
                $scope.time_slots.push({
                    key: i,
                    value: `${i}:00`,
                    rate: 0
                })
            }
            $http({
                url: GET_SETTING,
                method: 'GET',
            }).then(suc => {
                // var data = commonService.Success(suc,true);
                if (!suc)
                    return $scope.errorHandle = {
                        type: 'error',
                        message: 'Tải dữ liệu không thành công.'
                    }

                if (suc.data.result == 'false')
                    return $scope.errorHandle = {
                        type: 'error',
                        message: suc.data.result.error.message
                    }

                $scope.data = suc.data.one_health_msg;
                if ($scope.data.six_face) {
                    for (let k in $scope.data.six_face) {
                        for (let i = 0; i < $scope.dice.length; i++) {
                            if ($scope.dice[i].key == k) {
                                $scope.dice[i].is_primary = $scope.data.six_face[k].Submit;
                                $scope.dice[i].url = $scope.data.six_face[k].url;
                                $scope[k] = $scope.data.six_face[k].is_primary;
                            }


                        }
                    }

                    for (let i = 0; i < $scope.dice.length; i++) {
                        $scope.images[$scope.dice[i].key] = []
                        var id = Math.floor(Math.random() * 9999999999) + 1;
                        var imgBase64 = {
                            id: id,
                            url: $scope.dice[i].url,
                            deletable: true,
                        }
                        $scope.images[$scope.dice[i].key].push(imgBase64)
                    }

                }


            })
        } catch (ex) {
            console.error(ex);
            $scope.errorHandle = {
                type: 'error',
                message: 'Tải dữ liệu không thành công.'
            }
        }
    }

    $scope.settingDetail = function (day, edit) {
        if (!edit) {
            day = {
                date: $scope.dateSelect,
                total_gift: 0,
                level: {
                    CHUOT_KIM_CUONG: 0,
                    CHUOT_VANG: 0,
                    CHUOT_BAC: 0,
                    CHUOT_DONG: 0,
                    CHUOT_XAM: 0
                },
                hour: []
            }
        }
        return $mdDialog.show({
            templateUrl: 'client/views/dice_game/dice_settings/dice_setting.popup.html',
            locals: {
                edit: edit,
                day: day,
                gifts: $scope.gifts,
                time_slots: $scope.time_slots
            },
            controller: function (scope, locals) {
                scope.gifts = locals.gifts;
                scope.day = locals.day;
                scope.edit = locals.edit;
                scope.time_slots = locals.time_slots
                scope.init = function () {
                    // level - gift
                    if (scope.edit) {
                        scope.isEdit = true;
                        for (let k in day.level) {
                            for (let i = 0; i < scope.gifts.length; i++) {
                                if (scope.gifts[i].value == k) {
                                    scope.gifts[i].quantity = day.level[k]
                                }
                            }
                        }

                        // hour 
                        for (let j = 0; j < day.hour.length; j++) {
                            for (let i = 0; i < scope.time_slots.length; i++) {
                                if (scope.time_slots[i].key == day.hour[j].time.toString()) {
                                    scope.time_slots[i].rate = day.hour[j].rate
                                    scope.time_slots[i].total_redeem_gift = day.hour[j].total_redeem_gift
                                }
                            }
                        }
                    }
                }

                scope.AllQuatity = function(){
                   if (scope.allQuality){
                       for (var i = 0; i < scope.time_slots.length;i++){
                            scope.time_slots[i].rate = scope.allQuality
                       }
                   }
                }

                scope.Save = function () {
                    if (scope.isEdit) {
                        var dataUpdate = {
                            date: moment(scope.day.date).format('DD/MM/YYYYs'),
                            total_gift: scope.day.total_gift,
                            level: {
                                CHUOT_KIM_CUONG: 0,
                                CHUOT_VANG: 0,
                                CHUOT_BAC: 0,
                                CHUOT_DONG: 0,
                                CHUOT_XAM: 0
                            },
                            hour: []
                        }

                        if (scope.gifts) {
                            scope.gifts.forEach(item => {
                                dataUpdate.level[item.value] = item.quantity;
                            })
                        }

                        if (scope.time_slots) {
                            scope.time_slots.forEach(item => {
                                dataUpdate.hour.push({
                                    time: parseInt(item.key),
                                    rate: item.rate,
                                    total_redeem_gift: item.total_redeem_gift
                                })
                            })
                        }

                        $http({
                            url: UPDATE_DAY.replace(":id", scope.day._id),
                            method: 'PUT',
                            data: {
                                one_health_msg: dataUpdate
                            }
                        }).then(suc => {
                            try {
                                if (suc.data.result == 'false')
                                    return scope.errorHandle = {
                                        type: 'error',
                                        message: suc.data.error.message
                                    }


                                scope.errorHandle = {
                                    type: 'success',
                                    message: 'Cập nhật thành công'
                                }

                            } catch (ex) {
                                scope.errorHandle = {
                                    type: 'error',
                                    message: 'Đã có lỗi cập nhật.'
                                }
                            }

                        })
                    } else {
                        var dataUpdate = {
                            date: moment(scope.day.date).format('DD/MM/YYYYs'),
                            total_gift: scope.day.total_gift,
                            level: {
                                CHUOT_KIM_CUONG: 0,
                                CHUOT_VANG: 0,
                                CHUOT_BAC: 0,
                                CHUOT_DONG: 0,
                                CHUOT_XAM: 0
                            },
                            hour: []
                        }

                        if (scope.time_slots) {
                            scope.time_slots.forEach(item => {
                                dataUpdate.hour.push({
                                    time: parseInt(item.key),
                                    rate: item.rate
                                })
                            })
                        }

                        $http({
                            url: CREATE_DAY,
                            method: 'POST',
                            data: {
                                one_health_msg: dataUpdate
                            }
                        }).then(suc => {
                            try {
                                if (suc.data.result == 'false')
                                    return scope.errorHandle = {
                                        type: 'error',
                                        message: suc.data.error.message
                                    }


                                scope.errorHandle = {
                                    type: 'success',
                                    message: 'Cập nhật thành công'
                                }

                            } catch (ex) {
                                scope.errorHandle = {
                                    type: 'error',
                                    message: 'Đã có lỗi cập nhật.'
                                }
                            }

                        })
                    }
                }


                scope.close = function () {
                    $mdDialog.hide();
                }

            }
        }).then(function () {
            $scope.Submit()

        })
    }

    $scope.deactiveDay = function (day) {
        var confirm = $mdDialog.confirm()
            .title('Xác nhận khoá.')
            .textContent('Bạn có chắc rằng khoá ngày ' + day.date)
            .ariaLabel('Xác nhận')
            .ok('Đồng ý')
            .cancel('Không');
        $mdDialog.show(confirm).then(function () {
            if (confirm) {
                var dataUpdate = {
                    active: false
                }

                $http({
                    url: UPDATE_DAY.replace(":id", day._id),
                    method: 'PUT',
                    data: {
                        one_health_msg: dataUpdate
                    }
                }).then(suc => {
                    try {
                        if (suc.data.result == 'false')
                            return $scope.errorHandle = {
                                type: 'error',
                                message: suc.data.error.message
                            }


                        $scope.errorHandle = {
                            type: 'success',
                            message: 'Cập nhật thành công'
                        }

                    } catch (ex) {
                        $scope.errorHandle = {
                            type: 'error',
                            message: 'Đã có lỗi cập nhật.'
                        }
                    }

                    $scope.init()
                })
            }
        })
           
    }

    $scope.activeDay  = function (day) {
        var confirm = $mdDialog.confirm()
            .title('Xác nhận khoá.')
            .textContent('Bạn có chắc rằng mở khoá ngày ' + day.date)
            .ariaLabel('Xác nhận')
            .ok('Đồng ý')
            .cancel('Không');
        $mdDialog.show(confirm).then(function () {
            if (confirm) {
                var dataUpdate = {
                    active: true
                }

                $http({
                    url: UPDATE_DAY.replace(":id", day._id),
                    method: 'PUT',
                    data: {
                        one_health_msg: dataUpdate
                    }
                }).then(suc => {
                    try {
                        if (suc.data.result == 'false')
                            return $scope.errorHandle = {
                                type: 'error',
                                message: suc.data.error.message
                            }


                        $scope.errorHandle = {
                            type: 'success',
                            message: 'Cập nhật thành công'
                        }

                    } catch (ex) {
                        $scope.errorHandle = {
                            type: 'error',
                            message: 'Đã có lỗi cập nhật.'
                        }
                    }

                    $scope.init()
                })
            }
        })
           
    }


    $scope.Submit = function () {
                try {
                    if ($scope.data) {
                        var dataUpdate = {
                            total_gift: $scope.data.total_gift,
                            rate_per_gamer: $scope.data.rate_per_gamer,
                            time_start: moment($scope.data.time_start).format('DD/MM/YYYY'),
                            time_end: moment($scope.data.time_end).format('DD/MM/YYYY'),
                            six_face: {
                                face_one: {
                                    is_primary: $scope.face_one ? $scope.face_one : false,
                                    wish: $scope.face_one_wish
                                },
                                face_two: {
                                    is_primary: $scope.face_two ? $scope.face_two : false,
                                    wish: $scope.face_two_wish
                                },
                                face_three: {
                                    is_primary: $scope.face_three ? $scope.face_three : false,
                                    wish: $scope.face_three_wish
                                },
                                face_four: {
                                    is_primary: $scope.face_four ? $scope.face_four : false,
                                    wish: $scope.face_four_wish
                                },
                                face_five: {
                                    is_primary: $scope.face_five ? $scope.face_five : false,
                                    wish: $scope.face_five_wish
                                },
                                face_six: {
                                    is_primary: $scope.face_six ? $scope.face_six : false,
                                    wish: $scope.face_six_wish
                                }
                            }
                        }

                        $http({
                            url: SAVE_SETTING,
                            method: 'POST',
                            data: {
                                one_health_msg: dataUpdate
                            }
                        }).then(suc => {
                            try {
                                if (suc.data.result == 'false')
                                    return $scope.errorHandle = {
                                        type: 'error',
                                        message: suc.data.error.message
                                    }


                                $scope.errorHandle = {
                                    type: 'success',
                                    message: 'Cập nhật thành công'
                                }

                            } catch (ex) {
                                $scope.errorHandle = {
                                    type: 'error',
                                    message: 'Đã có lỗi cập nhật.'
                                }
                            }

                            $scope.init();
                        })


                    }
                    //UploadImageFace();
                    UploadImageFace()
                } catch (ex) {
                    console.error(ex);
                }
            }

    $scope.showDay = function (day) {
                var searchDate = $scope.seach_date || '';

                var show = false;

                if (searchDate == '')
                    show = true;

                if (searchDate != '') {
                    show = false
                    if (day.date.toUpperCase().indexOf(searchDate.toUpperCase()) > -1)
                        show = true
                }

                return show;
            }


    angular.element(document.querySelector('#face_one')).on('change', function () {
                imgChange(this, 'face_one')
            });
        angular.element(document.querySelector('#face_two')).on('change', function () {
            imgChange(this, 'face_two')
        });
        angular.element(document.querySelector('#face_three')).on('change', function () {
            imgChange(this, 'face_three')
        });
        angular.element(document.querySelector('#face_four')).on('change', function () {
            imgChange(this, 'face_four')
        });
        angular.element(document.querySelector('#face_five')).on('change', function () {
            imgChange(this, 'face_five')
        });
        angular.element(document.querySelector('#face_six')).on('change', function () {
            imgChange(this, 'face_six')
        });

        var imgChange = function (evt, key) {
            if (evt.files[0]) {

                var file = evt.files[0];
                console.log(file);
                var reader = new FileReader();
                $scope.images[key] = []
                reader.onload = function (evt) {
                    try {
                        $scope.$apply(function ($scope) {
                            var id = Math.floor(Math.random() * 9999999999) + 1;
                            var imgBase64 = {
                                id: id,
                                url: evt.target.result,
                                deletable: true,
                                edit: true
                            }
                            $scope.images[key].push(imgBase64)
                            console.log($scope.images[key]);
                        });
                    } catch (ex) {

                    }

                };
                reader.readAsDataURL(file);
            }
        };

        function UploadImageFace() {
            // for ($scope.images)
            if ($scope.images) {
                for (let k in $scope.images) {
                    if ($scope.images[k].length > 0 && $scope.images[k][0].edit) {
                        $http({
                            url: UPLOAD_IMAGE,
                            method: 'POST',
                            data: {
                                one_health_msg: {
                                    type: k,
                                    data: $scope.images[k][0].url
                                }
                            }
                        }).then(suc => { })
                    }
                }
            }
        }

    })