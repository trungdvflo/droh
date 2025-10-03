angular.module("myApp").factory('$storageService',function ($window) {
    return {
        getLocalStorage: function (item) {
            item = $window.localStorage.getItem(item);
            return (item == null) ? {} : JSON.parse(item);
        },
        mergeAndSetLocalStorage: function (item, data) {
            var itemData = this.getLocalStorage(item);
            data = _.extend(itemData, data);
            this.setLocalStorage(item, data);
        },
        setLocalStorage: function (item, data) {
            data = JSON.stringify(data);
            $window.localStorage.setItem(item, data);
        },
        getSessionStorage: function (item) {
            item = $window.sessionStorage.getItem(item);
            return (item == null) ? {} : JSON.parse(item);
        },
        getSessionStorageWithString: function (item) {
            item = $window.sessionStorage.getItem(item);
            return (item == null) ? "" : item;
        },
        mergeAndSetSessionStorage: function (item, data) {
            var itemData = this.sessionStorage(item);
            data = _.extend(itemData, data);
            this.sessionStorage(item, data);
        },
        setSessionStorage: function (item, data) {
            data = JSON.stringify(data);
            $window.sessionStorage.setItem(item, data);
        }
    }
})