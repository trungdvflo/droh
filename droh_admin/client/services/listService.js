angular.module("myApp").factory('listService', function ($window, $timeout, commonService) {
    return {
        margin: 5,
        item_per_page: 25,
        filePath: '/file/',
        doSort: function($scope, $event) {
            $scope.current_page = 1
            commonService.doSort($event, function(data) {
                data.direction = (data.direction=='up') ? 1 : -1
                $scope.sort = data
                $scope.Search(null, 1)
            })
        },
        printElement: function($scope, obj, url) {
            obj = '.table_to_print'
            var options = commonService.getSearchOption($scope)
            options = { one_health_msg : options }
            commonService.sendRequestWithPermission('get.to.print', options, url, 'POST', function (result) {
                if(!result.data || !result.data.result || result.data.result == "false")
                    return
                $scope.printlist = result.data.one_health_msg
                $timeout(function() {
                    commonService.printElement(obj)
                }, 300)
            })
        },
        Export: function($scope, filename, url) {
            var me = this
            var options = commonService.getSearchOption($scope)
            options = { one_health_msg : options }
            commonService.sendRequestWithPermission('get.to.export', options, url, 'POST', function (result) {
                if(!result.data || !result.data.result || result.data.result == "false")
                    return
                $window.open(me.filePath + filename +'.xlsx', '_blank', '')
            })
        },
        Search: function($scope, url) {
            var me = this
            var options = commonService.getSearchOption($scope)
            options = { one_health_msg : options }
            // get list and count element
            commonService.sendRequestWithPermission('get.to.find', options, url, 'POST', function (result) {
                if(!result.data || !result.data.result || result.data.result == "false")
                    return
                var data = result.data.one_health_msg
                $scope.list = data.list
                $scope.paging = commonService.pagination(data.pages, me.item_per_page, me.margin, $scope.current_page)
            })
        },
        ChangeSearch: function($scope) {
            if($window.searchTimeout)
                $window.clearTimeout($window.searchTimeout)
            $window.searchTimeout = $window.setTimeout(function(){
                $scope.Search(null, 1)
            }, 500)
        }
    }
})