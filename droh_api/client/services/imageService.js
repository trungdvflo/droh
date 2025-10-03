/**
 * Created by Admin on 5/17/2017.
 */
angular.module("myApp").factory('imageService', function($http) {
    var Create = function (imgData,type,id,callback) {
        try{
            var data = {
                one_health_msg : {
                    image: {
                        data : imgData,
                        type : type,
                        user : {
                            id : id
                        }
                    }
                }
            }

            if (type == 2){ // question
                data.one_health_msg.image.question = {
                    id : id
                }
            }

            $http({
                method : "POST",
                url : "/images",
                data : data
            }).then(function Success(res) {
                console.log(res);
                callback(null,res);
            },function fail(err) {
                console.log(err);
                callback(err);
            });

        }catch (ex){
            console.log(ex);
            callback(ex);
        }
    }

    return {
        Create : Create
    }
})