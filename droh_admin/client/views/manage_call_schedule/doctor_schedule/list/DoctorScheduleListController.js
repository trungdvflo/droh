/**
 * Created by Admin on 5/9/2017.
 */
var LIST_DOCTOR = '/video-call-schedule/doctor'; 
angular.module("myApp").controller("DoctorScheduleListController",function ($scope,$http,$location,$cookies,$routeParams,UserService,$mdDialog, commonService) {

    $scope.limit = 25;
    $scope.current_page = 1;
    $scope.total_page = 1
    $scope.isSearch = false;
    $scope.pages  = []
    $scope.currentLoadTime = (new Date).getTime();
    var options = {
        "page"  : 1
    }

    $scope.statuses = [
      {
          key : "Chờ điền thông tin",
          value : -1
      },
      {
          key : "Chờ Xử Lý",
          value : 1
      },
      {
          key : "Đã Hoạt Động",
          value : 2
      },
      {
          key : "Không Hoạt Động",
          value : 3
      }
  ]
    
    $scope.Init = function () {
        console.log("init ***");
        $scope.Search(null, 1);
    }

    $scope.Search = function (evt, page) {
        let params = {};
        params.page = page || 1;
        params.limit = $scope.limit;
        if ($scope.statusSelected &&  $scope.statusSelected != ""){
            params.status = $scope.statusSelected;
        }

        if ($scope.username &&  $scope.username != "") params.username = $scope.username;
        return $http({
            url: commonService.PREFIX_SERVER_URL + LIST_DOCTOR,
            params: params,
            method: "GET"
        }).then(success => {
            var data = commonService.Success(success);
            console.log("data ", data)
            $scope.list = data.list;
            $scope.report = data.report;

            CallPage(data.report.total, $scope.limit);
          })
    }

    $scope.ShowPopupDetail = function (doctor) {
        $mdDialog
            .show({
                templateUrl: "client/views/manage_call_schedule/doctor_schedule/list/popup.html",
                locals: {
                    doctor: doctor,
                    commonService: commonService
                },
                controller: function (scope, locals) {
                    scope.doctor = locals.doctor;
                    scope.commonService = locals.commonService;
                    scope.selectedTab = 'info';
                    scope.Close = function () {
                        $mdDialog.hide();
                    };
                    scope.alias = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
                    scope.week = {
                      monday: {"status": true, "day_of_week" : 1, blocks: []},
                      tuesday: {"status": false, "day_of_week" : 2, blocks: []},
                      wednesday: {"status": false, "day_of_week" : 3, blocks: []},
                      thursday: {"status": false, "day_of_week" : 4, blocks: []},
                      friday: {"status": false, "day_of_week" : 5, blocks: []},
                      saturday: {"status": false, "day_of_week" : 6, blocks: []},
                      sunday: {"status": false, "day_of_week" : 0, blocks: []},
                    }

                    scope.add_date = "";
                    scope.custom_date = [];
                    scope.DURATION_OF_BLOCK = 15;
                    scope.price = 100000;
                    scope.SET_DOCTOR_SCHEDULE = '/video-call-schedule/doctor/set-schedules';
                    scope.GET_DOCTOR_SCHEDULE = '/video-call-schedule/doctor/:doctorId/schedule';
                    function Init() {
                        return $http({
                            url: commonService.PREFIX_SERVER_URL + scope.GET_DOCTOR_SCHEDULE.replace(":doctorId", scope.doctor._id),
                            method: "GET"
                        }).then(success => {
                            var data = commonService.Success(success);
                            console.log("data ", data)
                            scope.doctor_schedule =  data;
                            scope.doctor_schedule.price = scope.doctor_schedule.price ? scope.doctor_schedule.price : scope.price;
                            scope.initWeek(scope.doctor_schedule.day_of_weeks)
                            scope.custom_date = scope.doctor_schedule.custom_date
                        })
                    }
                    scope.selectedDateIndex = function(index){
                      scope.selectedDate = scope.selectedDate != index ? scope.selectedDate == index : -1;
                    }

                    scope.selectedAddHourIndex = function(index){
                      scope.selectedAddHour = scope.selectedAddHour != index ? scope.selectedAddHour == index : -1;
                    }

                    scope.initWeek = function(list){
                      for (var i = 0; i < list.length; i++) {
                        let item = list[i];
                        let name_day_of_week = scope.alias[item.day_of_week];
                        let blocks = item.blocks;
                        item.status =  item.blocks.length >0 ? true: false;
                        for (let j = 0; j < blocks.length; j++) {
                          let element = blocks[j];
                          let childs = _genBlocks(element.start_time, element.end_time);
                          item.blocks[j].childs = childs;
                          
                        }
                        scope.week[name_day_of_week] = item;
                      }
                      console.log("scope.week", scope.week);
                    }

                    scope.changeDayofWeekStatus = function(day_of_week){
                      scope.week[day_of_week]['status'] = !scope.week[day_of_week].status;
                    }

                    Init();

                    scope.TabHandle = function(type){
                        scope.selectedTab = type;
                        console.log(scope.selectedTab);
                    }

                    scope.setDoctorSchedule = function(){
                      let data = {
                        "doctor": "id",
                      }
                    }

                    scope.addBlocks = function(dayOfWeekStr, startTime, endTime){
                      console.log("startTime", startTime);
                      console.log("endTime", endTime);
                      let blocks = scope.week[dayOfWeekStr].blocks;
                      for (let index = 0; index < blocks.length; index++) {
                        let block = blocks[index];
                        if((endTime > block.start_time && endTime < block.end_time)
                        || (startTime > block.start_time && startTime < block.end_time)
                        || (block.start_time > startTime && block.start_time < endTime)
                        || (block.end_time > startTime && block.end_time < endTime)
                        )
                        {
                           return window.alert("Khung giờ bị trùng lắp");
                        }
                      };
                      let childs = _genBlocks(startTime, endTime);
                      scope.week[dayOfWeekStr].blocks.push({
                        start_time: startTime,
                        end_time:endTime,
                        childs: childs
                      });
                    }

                    scope.removeBlocks = function(dayOfWeekStr, index){
                      let blocks = scope.week[dayOfWeekStr].blocks;
                      scope.week[dayOfWeekStr].blocks = blocks.filter((item, i) => i != index);
                    }

                    scope.setSchedule = function(evt){
                      console.log("scope.doctor_schedule ****", scope.doctor_schedule);
                      scope.errorHandle = {};
                      evt.preventDefault();
                      let data = {
                        doctor: scope.doctor_schedule.doctor,
                        active: scope.doctor_schedule.active,
                        price: scope.doctor_schedule.price,
                        custom_dates:[]
                      }
                      if(scope.doctor_schedule.day_of_weeks){
                        data.day_of_weeks = JSON.parse(JSON.stringify(scope.doctor_schedule.day_of_weeks));
                      }
                      if(!data.doctor) {
                        window.alert('Invalid data');
                        return scope.errorHandle = {
                            type: 'error',
                            message: 'Vui lòng kiểm tra lại thông tin.'
                        } 
                      }
                      
                      for (var i = 0; i < data.day_of_weeks.length; i++) {
                        let item = data.day_of_weeks[i];
                        if(!item.status)  data.day_of_weeks[i].blocks = [];
                      }
                      console.log("data ***", data);
                      return $http({
                          url: commonService.PREFIX_SERVER_URL + scope.SET_DOCTOR_SCHEDULE,
                          data: {one_health_msg: data},
                          method: "POST"
                      }).then(success => {
                          var data = commonService.Success(success);
                          console.log("data ", data)
                          if (success.data.result == "false") {
                              return scope.errorHandle = {
                                  type: 'error',
                                  message: success.data.error.message ? success.data.error.message : 'Vui lòng kiểm tra lại thông tin.'
                              }   
                          }
                          
                          return scope.errorHandle = {
                              type: 'success',
                              message: 'Cập nhật thành công'
                          }

                          Init();
                          return data;
                      })
                    }

                    function getBlockTimeInfo(rawString) {
                      const regex = RegExp(/\d{1,2}:\d{1,2}/gim);
                      const result = {
                        hour: 0,
                        minute: 0
                      };
                      const date = rawString
                        .toString()
                        .trim()
                        .match(regex);
                      if (!date) {
                        alert('Start time or end time must is HH:mm format !');
                        throw new Error('Start time or end time must is HH:mm format !');
                      }
                      result['hour'] = parseInt(date[0].split(':')[0]);
                      result['minute'] = parseInt(date[0].split(':')[1]);
                      return result;
                    };

                    function _genBlocks (startTime, endTime){
                      startTime = getBlockTimeInfo(startTime);
                      endTime = getBlockTimeInfo(endTime);
                      let startHour = startTime.hour;
                      let startMinute = startTime.minute;
                      let num_block = ((endTime.hour - startTime.hour) * 60 - startTime.minute + endTime.minute) / scope.DURATION_OF_BLOCK;
                      let result = [];
                      for (let i = 0; i < num_block; i++) {
                        if (i > 0) {
                          startMinute += scope.DURATION_OF_BLOCK;
                          const newStartBlockTime = _getBlockTime(startHour, startMinute);
                          startHour = newStartBlockTime.hour;
                          startMinute = newStartBlockTime.minute;
                        }
                        let endMinute = startMinute + scope.DURATION_OF_BLOCK;
                        const newEndBlockTime = _getBlockTime(startHour, endMinute);
                        endMinute = newEndBlockTime.minute;
                        endHour = newEndBlockTime.hour;
                        const start_time = `${_cvtNumToDateStr(startHour)}:${_cvtNumToDateStr(startMinute)}`;
                        const end_time = `${_cvtNumToDateStr(endHour)}:${_cvtNumToDateStr(endMinute)}`;
                        const name = `${start_time} - ${end_time}`;
                        result.push({start_time, end_time});
                      }
                      return result;
                    };

                    function _cvtNumToDateStr(rawNumber){
                      let result = '';
                      if (rawNumber < 10) {
                        result = `0${rawNumber}`;
                      } else {
                        result = rawNumber + '';
                      }
                      return result;
                    };

                    function _getBlockTime(hour, minute){
                      let _hour, _minute;
                      if (minute < 60) {
                        _hour = hour;
                        _minute = minute;
                      } else if (minute === 60) {
                        _hour = hour + 1;
                        _minute = 0;
                      } else {
                        _hour = hour + 1;
                        _minute = minute - 60;
                      }
                      return {
                        hour: _hour,
                        minute: _minute
                      };
                    };
                }
            })
            .finally(() => {
                $scope.Search();
            });
    }

    function CallPage(total, limit) {
        $scope.total_page = Math.ceil(total / limit);
        $scope.paging = commonService.pagination($scope.total_page, limit, 3, $scope.current_page || 1);
        console.log("$scope.paging", $scope.paging);
    }

})
