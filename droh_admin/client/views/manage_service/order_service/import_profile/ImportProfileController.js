var GET_BY_PHONE    = '/users/phones/:phone'
var CREATE_PROFILE  = "/profiles"
var SEARCH_PROVINCE = "/provinces";
var SEARCH_DISTRICT = "/districts";
var SEARCH_WARD     = "/wards";
var FILTER_PROFILES = "/import/filter-profile";
var SEARCH_EXAM     = "/healthService";
var SERIES_EXAM     = "/series_exam";
var CHECK_PROMOTION = "/order/price_register";
var APPLY_PROMOTION = "/api/exchange/apply/promotion";
var CREATE_ORDER	= "/import/order";
var DEV_DELETE_USER = "/import/user/";
var SIGN_UP         = "/import/user";
//var SIGN_UP         = "/users/no_password";
angular.module('myApp')
    app.controller('ImportProfileController', function ($filter, $scope, $window, $http, $location, $routeParams, $cookies, $mdDialog, commonService, $localStorage, $storageService) {
		$scope.init = () => {
			$scope.error         = 0;
			$scope.success       = false;
			$scope.selectedTab   = 0;
			$scope.importFails   = [];
			$scope.importSuccess = [];
			$scope.orderFails    = [];
			$scope.orderSuccess  = [];
			$scope.serviceReg    = {};
			$scope.processBar    = false;
			$scope.orderBar    	 = false;
			$scope.debug		 = $cookies.get('debug');
			$scope.phone	 	 = '';
		}

		$scope.reset = () => {
			$scope.error         = 0;
			$scope.success       = false;
			$scope.importFails   = [];
			$scope.importSuccess = [];
			$scope.orderFails    = [];
			$scope.orderSuccess  = [];
			$scope.serviceReg    = {};
			$scope.processBar    = false;
			$scope.orderBar    	 = false;
		}

        $scope.relation = [
	        {
	            key: 'Chọn mối quan hệ',
	            value: ''
	        },
	        {
	            key: "Chủ tài khoản",
	            value: 'owner'
	        },
	        {
	            key: "Chồng",
	            value: 'husband'
	        },
	        {
	            key: "Vợ",
	            value: 'wife',
	        },
	        {
	            key: "Mẹ",
	            value: "mother"
	        },
	        {
	            key: "Ba",
	            value: "father"
	        },
	        {
	            key: "Con trai",
	            value: "son"
	        },
	        {
	            key: "Con gái",
	            value: "daughter"
	        },
	        {
	            key: "Chị gái",
	            value: "sister"
	        },
	        {
	            key: "Em gái",
	            value: "younger_sister"
	        },
	        {
	            key: "Anh trai",
	            value: "brother"
	        },
	        {
	            key: "Em trai",
	            value: "younger_brother"
	        },
	        {
	            key: "Ông bà ngoại",
	            value: 'grandmother'
	        },
	        {
	            key: "Ông bà nội",
	            value: "grandfather"
	        },
	        {
	            key: "Chú",
	            value: "uncle"
	        },
	        {
	            key: "Cô",
	            value: "aunt"
	        }
	    ];

	    /*
	     * Tab Handle
	     */
	    $scope.TabHandle = function(type){
			$scope.selectedTab = type;
			$scope.reset();
	    }

        $scope.SelectFile = function (file) {
            $scope.SelectedFile = file;
            $scope.Upload();

        };
        $scope.Upload = function() {
            var regex = /^([a-zA-Z0-9À-ỹ\s_\\.\-\(\):])+(.xls|.xlsx)$/;
            if (regex.test($scope.SelectedFile.name.toLowerCase())) {
                if (typeof (FileReader) != "undefined") {
                    var reader = new FileReader();
                    //For Browsers other than IE.
                    if (reader.readAsBinaryString) {
                        reader.onload = function (e) {
                            $scope.ProcessExcel(e.target.result);
                        };
                        reader.readAsBinaryString($scope.SelectedFile);
                    } else {
                        //For IE Browser.
                        reader.onload = function (e) {
                            var data = "";
                            var bytes = new Uint8Array(e.target.result);
                            for (var i = 0; i < bytes.byteLength; i++) {
                                data += String.fromCharCode(bytes[i]);
                            }
                            $scope.ProcessExcel(data);
                        };
                        reader.readAsArrayBuffer($scope.SelectedFile);
                    }
                } else {
                    $window.alert("This browser does not support HTML5.");
                }
            } else {
                $window.alert("Please upload a valid Excel file.");
            }
        };
 
        $scope.ProcessExcel = async function (data) {
            //Read the Excel File data.
            var workbook = XLSX.read(data, {type:'binary', cellDates:true, cellNF: false, cellText:false});
 
            //Fetch the name of First Sheet.
            var firstSheet = workbook.SheetNames[0];
 
            //Read all rows from First Sheet into an JSON array.
            //var excelRows = XLSX.utils.sheet_to_row_object_array(workbook.Sheets[firstSheet]);
            //var excelRows = XLSX.utils.sheet_to_json(workbook.Sheets[firstSheet], {dateNF:"DD/MM/YYYY"})
            var excelRows = XLSX.utils.sheet_to_row_object_array(workbook.Sheets[firstSheet], {dateNF:"DD/MM/YYYY"})
            
            //var customers = [];

            // for(var i=0; i < excelRows.length; i++){
            // 	var customer = await checkRowInfo(excelRows[i]);
            // 	customers.push(customer);
            // }

            //Get validate info by server
            //var customers = await filterDataInfo(excelRows);

            //Display the data from Excel file in Table.
            $scope.IsVisible = true;
   //          $scope.Customers = [];
			// $scope.Fails     = [];
			// $scope.Alls		 = $filter('orderBy')($scope.Customers.concat($scope.Fails), 'Id');
			var customers = [];
			var fails     = [];

            let dataLength = excelRows.length;
            if(dataLength > 300){
            	alert("Tính năng này chỉ hỗ trợ cho số lượng ít hơn 300 hồ sơ");
            	return false;
            }

            let totalPage = dataLength/25;
            console.log('totalPage', totalPage);


			let promises = [];
			let p = Promise.resolve();
			for (let i = 0; i < totalPage; i++) {
				let offset = i*25;
				let offset_end = offset+25;
				if(offset_end > dataLength){ 
					offset_end = dataLength;
				}

				let resData = excelRows.slice(offset, offset_end);
			    promises.push(
			    	filterDataInfo(resData)
			    	.then((response) => {
				    	customers = customers.concat(response['success']);
				    	fails = fails.concat(response['error']);
			    	})
			    );
			}

			Promise.all(promises).then(() => {
				$scope.$apply(function () {
					$scope.Customers = customers;
					$scope.Fails     = fails;
					$scope.Alls		 = $filter('orderBy')($scope.Customers.concat($scope.Fails), 'Id');
	            });
			});
        };

        $scope.ExportExcel = function(type ='Fails'){
			/* starting from this data */
			var data = $scope[type];
			if(data.length == 0){
				alert('Không có dữ liệu');
				return false;
			}

			results = [];

			for(var i=0; i<data.length ; i++){
				let row = {};
					row['Id']           = i + 1;
					row['Name']         = data[i].Name;
					row['Code']         = data[i].Code;
					row['Sex']          = data[i].Sex;
					row['Birthday']     = data[i].Birthday;
					row['Relationship'] = data[i].Relationship;
					row['Phone']        = data[i].Phone;
					row['Province']     = data[i].Province;
					row['District']     = data[i].District;
					row['Ward']         = data[i].Ward;
					row['Address']      = data[i].Address;
				if(data[i].Error){
					row['Error']      	= data[i].Error;
				}

				if(data[i].OrderError){
					row['ServiceRegError']     = data[i].OrderError;
				}

				results.push(row);
			}

			/* generate a worksheet */
			var ws = XLSX.utils.json_to_sheet(results);

			/* add to workbook */
			var wb = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(wb, ws, "Presidents");

			let name = type;
			switch(type){
				case 'Fails':
					name = 'ho-so-loi';
					break;
				case 'importFails':
					name = 'ho-so-dang-ky-bi-loi';
					break;
				default:
					break;
			}

			/* write workbook and force a download */
			XLSX.writeFile(wb, name + ".xlsx");
        }

        $scope.AllsExportTest = function(){	
			/* starting from this data */
			var data = $scope.Alls;
			if(data.length == 0){
				alert('Không có dữ liệu');
				return false;
			}

			results = [];
			let index = 1;

			for(var i=0; i<300 ; i++){
				let row = {};
				if(i > 5){
					row['Id']           = index++;
					row['Name']         = data[0].Name;
					row['Code']         = data[0].Code;
					row['Sex']          = data[0].Sex;
					row['Birthday']     = data[0].Birthday;
					row['Relationship'] = data[0].Relationship;
					row['Phone']        = data[0].Phone;
					row['Province']     = data[0].Province;
					row['District']     = data[0].District;
					row['Ward']         = data[0].Ward;
					row['Address']      = data[0].Address;
				}else{
					row['Id']           = index++;
					row['Name']         = data[i].Name;
					row['Code']         = data[i].Code;
					row['Sex']          = data[i].Sex;
					row['Birthday']     = data[i].Birthday;
					row['Relationship'] = data[i].Relationship;
					row['Phone']        = data[i].Phone;
					row['Province']     = data[i].Province;
					row['District']     = data[i].District;
					row['Ward']         = data[i].Ward;
					row['Address']      = data[i].Address;
				}

				results.push(row);
			}

			if(results.length == 0){
				alert('Không có dữ liệu');
				return false;
			}

			/* generate a worksheet */
			var ws = XLSX.utils.json_to_sheet(results);

			/* add to workbook */
			var wb = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(wb, ws, "Presidents");

			/* write workbook and force a download */
			XLSX.writeFile(wb, 'ho-so-loi-test-300' + ".xlsx");
        }

        /**
          * Export for $scope Alls
          * Include @scope Customes & Fails
          * @ 3-type: Correct, Fail And All
          **/
        $scope.AllsExport = function(type = 'All'){
			/* starting from this data */
			var data = $scope.Alls;
			if(data.length == 0){
				alert('Không có dữ liệu');
				return false;
			}

			results = [];
			let index = 1;

			for(var i=0; i<data.length ; i++){

				//If type = Correct
				if((!data[i].real.Sex.status
        			|| !data[i].real.Birthday.status
	        		|| !data[i].real.Phone.status
	        		|| !data[i].real.Province
	        		|| !data[i].real.District
	        		|| !data[i].real.Ward
	        		|| !data[i].real.Relation) 
	        		&& type == 'Correct')
				continue;

				//IF type = Fail
				if((data[i].real.Sex.status
        			&& data[i].real.Birthday.status
	        		&& data[i].real.Phone.status
	        		&& data[i].real.Province
	        		&& data[i].real.District
	        		&& data[i].real.Ward
	        		&& data[i].real.Relation) 
					&& type == 'Fail')
				continue;

				let row = {};
					row['Id']           = index++;
					row['Name']         = data[i].Name;
					row['Code']         = data[i].Code;
					row['Sex']          = data[i].Sex;
					row['Birthday']     = data[i].Birthday;
					row['Relationship'] = data[i].Relationship;
					row['Phone']        = data[i].Phone;
					row['Province']     = data[i].Province;
					row['District']     = data[i].District;
					row['Ward']         = data[i].Ward;
					row['Address']      = data[i].Address;
					row['Error']		= '';

				if(!data[i].real.Sex.status){
					row['Error']      	+= 'Giới tính,';
				}

				if(!data[i].real.Birthday.status){
					row['Error']      	+= 'Ngày sinh,';
				}

				if(!data[i].real.Phone.status){
					row['Error']      	+= 'Số điện thoại,';
				}

				if(!data[i].real.Province){
					row['Error']      	+= 'Tỉnh/Thành,';
				}

				if(!data[i].real.Ward){
					row['Error']      	+= 'Phường/Xã,';
				}

				if(!data[i].real.District){
					row['Error']      	+= 'Huyện/Quận,';
				}

				if(!data[i].real.Relation){
					row['Error']      	+= 'Mối quan hệ,';
				}

					row['Error'] = row['Error'].length > 0 ? 'Các cột sau không hợp lệ: ' + row['Error'].slice(0,-1): '';
				results.push(row);
			}

			if(results.length == 0){
				alert('Không có dữ liệu');
				return false;
			}

			/* generate a worksheet */
			var ws = XLSX.utils.json_to_sheet(results);

			/* add to workbook */
			var wb = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(wb, ws, "Presidents");

			let name = type;
			switch(type){
				case 'Fail':
					name = 'ho-so-loi';
					break;
				case 'Correct':
					name = 'ho-so-hop-le';
					break;
				case 'All':
					name = 'toan-bo-ho-so';
					break;
				default:
					break;
			}

			/* write workbook and force a download */
			XLSX.writeFile(wb, name + ".xlsx");
        }

        $scope.Import = async function(type ='Customers')	{
        	console.log("=============== type ===========================", type);
        	//Check error before send request
        	if(checkError(type)) return false;

        	$scope.success = false;

        	$scope.processBar = {
        		current:0,
        		width:0,
        		total:$scope[type].length
        	};

        	//Send request
        	//Import Service
        	//await importService(type);
			$scope.importFails   = [];
			$scope.importSuccess = [];
			$scope.processBar.current       = 0;

			let promises = [];
			let p = Promise.resolve();
			let timeout = $scope[type].length > 10 ? 1500 : 2500;
			for (let i = 0; i < $scope[type].length; i++) {
				(function (i) {
					setTimeout(() => 	{
						p.then(
					    	importService($scope[type][i])
					    	.then((resData) => {
					    		//Update $scope.processBar.current bar
					    		$scope.processBar.current++;
					    		$scope.processBar.width = $scope.processBar.current*100/$scope.processBar.total;
					    		console.log("$scope.processBar", $scope.processBar);

					    		let errMsg = '';
					    		if(resData.result == "false" || !resData.result){
					    			errMsg = resData.error.message;
					    		}
						     	$scope[type][i].Done = resData.result && resData.result != "false" ? 1 : 2;
						     	$scope[type][i]['Error'] = errMsg;

						     	if($scope[type][i].Done !=1){
						     		$scope.importFails.push($scope[type][i]);
						     	}else{
						     		$scope.importSuccess.push($scope[type][i]);
						     	}

						     	//Finally
						     	if(i == $scope[type].length -1){
						     		console.log("==== Finally -> Begin register Service order=====");
						     		setTimeout(() => 	{
						     			createOrders(type);
						     		}, 2000);
						     	}
						    })
				    	);
			        }, timeout*i);	
			    })(i);        
			}

		}	

		function checkError(type){
			$scope.error = 0;
        	for(var i=0; i < $scope[type].length; i++){
        		if(!$scope[type][i].real.Sex.status) $scope.error ++;
        		if(!$scope[type][i].real.Birthday.status) $scope.error ++;
        		if(!$scope[type][i].real.Phone.status) $scope.error ++;
        		if(!$scope[type][i].real.Province) $scope.error ++;
        		if(!$scope[type][i].real.District) $scope.error ++;
        		if(!$scope[type][i].real.Ward) $scope.error ++;
        		if(!$scope[type][i].real.Relation) $scope.error ++;
        	}

        	if( $scope.error > 0) return true;
        	return false;
		}

        function importService(customer){
        	var dataReq = {};
        	dataReq['user']						  = customer.real.user_id;
			dataReq['name']                       = customer.Name;
			dataReq['username']                   = customer.real.Phone.data;
			dataReq['phone']					  = customer.real.Phone.data;
			dataReq['sex']                        = (customer.real.Sex.data == "Male" || customer.real.Sex.data == "Nam") ? 1 : 2;
			dataReq['birthday']                   = commonService.formatTime(customer.real.Birthday.data, 'DD/MM/YYYY');
			dataReq['relationship']				  = 'owner';
			dataReq['province']                   = {};

			dataReq['province']['province_id']    = customer.real.Province.province_id;
			;
			dataReq['province']['vi_name']        = customer.real.Province.vi_name;
			dataReq['province']['en_name']        = customer.real.Province.en_name;
			dataReq['province']['code']           = customer.real.Province.code;
			dataReq['province']['ub_id']          = customer.real.Province.ub_id;
			dataReq['province']['nd_id']          = customer.real.Province.nd_id;
			
			dataReq['district']                   = {};
			dataReq['district']['district_id']    = customer.real.District.district_id;
			dataReq['district']['province_id']    = customer.real.District.province_id;
			dataReq['district']['vi_name']        = customer.real.District.vi_name;
			dataReq['district']['en_name']        = customer.real.District.en_name;
			dataReq['district']['ub_id']          = customer.real.District.ub_id;
			dataReq['district']['ub_province_id'] = customer.real.District.ub_province_id;
			dataReq['district']['nd_id']          = customer.real.District.nd_id;
			
			dataReq['ward']                       = {};
			dataReq['ward']['ward_id']            = customer.real.Ward.ward_id;
			dataReq['ward']['district_id']        = customer.real.Ward.district_id;
			dataReq['ward']['auto_suggest_code']  = customer.real.Ward.auto_suggest_code;
			dataReq['ward']['vi_name']            = customer.real.Ward.vi_name;
			dataReq['ward']['en_name']            = customer.real.Ward.en_name;
			dataReq['ward']['ub_id']              = customer.real.Ward.ub_id;
			dataReq['ward']['ub_district_id']     = customer.real.Ward.ub_district_id;
			
			dataReq['address']                    = customer.Address;
        	//If register service
        	// if($scope.serviceReg.service){
        	// 	return createOrder(dataReq);
        	// }

        	//if not register service
        	if(!dataReq['user']){
        		return signUp(dataReq);
        	}else{
        		return newProfile(dataReq);
        	}	
        }

        function createOrders(type){
        	console.log("$scope.serviceReg", $scope.serviceReg);
        	if(!$scope.serviceReg.service) return false;
        	$scope.orderBar = {
        		current:0,
        		width:0,
        		total:$scope[type].length
        	};

        	//Send request
        	//Import Service
        	//await importService(type);
			$scope.orderFails   = [];
			$scope.orderSuccess = [];

        	let p = Promise.resolve();
        	let timeout = $scope[type].length > 10 ? 5000 : 7000;
        	for (let i = 0; i < $scope[type].length; i++) {
        		(function (i) {
					setTimeout(() => 	{
						p.then(
		        			createOrder($scope[type][i])
		        			.then((resData) => {
			        			//Update $scope.processBar.current bar
					    		$scope.orderBar.current++;
					    		$scope.orderBar.width = $scope.orderBar.current*100/$scope.orderBar.total;

					    		let errMsg = '';
					    		if(resData.result == "false" || !resData.result){
					    			errMsg = resData.error.message;
					    		}

						     	$scope[type][i].OrderDone 	= resData.result && resData.result != "false" ? 1 : 2;
						     	$scope[type][i].OrderError 	= errMsg;
						     	$scope[type][i].OrderCode 	= resData.result && resData.result != "false" ? resData.one_health_msg.code: '';

						     	if($scope[type][i].OrderDone != 1){
						     		$scope.orderFails.push($scope[type][i]);
						     	}else{
						     		$scope.orderSuccess.push($scope[type][i]);
						     	}
		        		}));
			        }, timeout*i);	
			    })(i);        
        	}
        }

        function createOrder(customer){
        	var profile = {};
        	profile['user']						  = customer.real.user_id;
			profile['name']                       = customer.Name;
			profile['username']                   = customer.real.Phone.data;
			profile['phone']					  = customer.real.Phone.data;
			profile['sex']                        = (customer.real.Sex.data == "Male" || customer.real.Sex.data == "Nam") ? 1 : 2;
			profile['birthday']                   = commonService.formatTime(customer.real.Birthday.data, 'DD/MM/YYYY'),
			profile['province']                   = {};

			profile['province']['province_id']    = customer.real.Province.province_id;
			;
			profile['province']['vi_name']        = customer.real.Province.vi_name;
			profile['province']['en_name']        = customer.real.Province.en_name;
			profile['province']['code']           = customer.real.Province.code;
			profile['province']['ub_id']          = customer.real.Province.ub_id;
			profile['province']['nd_id']          = customer.real.Province.nd_id;
			
			profile['district']                   = {};
			profile['district']['district_id']    = customer.real.District.district_id;
			profile['district']['province_id']    = customer.real.District.province_id;
			profile['district']['vi_name']        = customer.real.District.vi_name;
			profile['district']['en_name']        = customer.real.District.en_name;
			profile['district']['ub_id']          = customer.real.District.ub_id;
			profile['district']['ub_province_id'] = customer.real.District.ub_province_id;
			profile['district']['nd_id']          = customer.real.District.nd_id;
			
			profile['ward']                       = {};
			profile['ward']['ward_id']            = customer.real.Ward.ward_id;
			profile['ward']['district_id']        = customer.real.Ward.district_id;
			profile['ward']['auto_suggest_code']  = customer.real.Ward.auto_suggest_code;
			profile['ward']['vi_name']            = customer.real.Ward.vi_name;
			profile['ward']['en_name']            = customer.real.Ward.en_name;
			profile['ward']['ub_id']              = customer.real.Ward.ub_id;
			profile['ward']['ub_district_id']     = customer.real.Ward.ub_district_id;
			
			profile['address']                    = customer.Address;

    		dataReq = {};
			dataReq['service']      = $scope.serviceReg.service;
			dataReq['serial_exam']  = $scope.serviceReg.serial_exam;
			dataReq['services_reg'] = $scope.serviceReg.services_reg;
			dataReq['profile']		= profile;

        	return $http({
	            url: CREATE_ORDER,
	            params: {},
	            data:{one_health_msg:dataReq},
	            method: "POST"
	        }).then(success => {
	            var respData = success.data;
	            return respData;
	        });
        }

        function signUp(dataReq){
        	delete dataReq['phone'];
        	delete dataReq['user'];

			return $http({
	            url: SIGN_UP,
	            params: {},
	            data:{one_health_msg:dataReq},
	            method: "POST"
	        }).then(success => {
	            var respData = success.data;
	            return respData;
	        });

        }

        function newProfile(dataReq){
        	delete dataReq['username'];
        	dataReq['sex'] = dataReq['sex'] == 1 ? 'male' : 'female';

			return $http({
	            url: CREATE_PROFILE,
	            params: {},
	            data:{one_health_msg:dataReq},
	            method: "POST"
	        }).then(success => {
	            var respData = success.data;
	            return respData;
	        });
        }

        function filterDataInfo(data){
        	return $http({
	            url: FILTER_PROFILES,
	            method: "POST",
	            headers: {
				   'Content-Type': 'application/json'
				 },
				 data: data
	        }).then(success => {
	            var respData = success.data;
				if (respData.result == "false"){
					return false;
				}

				return respData.one_health_msg;
	        })
        }

        async function checkRowInfo(row){
			//Check province
			var province            = await $scope.searchProvince(row.Province);
			
			row['real']             = {};
			row['real']['Province'] = province && province.length > 0 ? province[0]: false;
			
			//Check district
			var district            = await $scope.SearchDistrict(row.District, row['real']['Province']);
			row['real']['District'] = district && district.length > 0 ? district[0]: false;
			
			//Check ward
			var ward                = await $scope.SearchWard(row.Ward, row['real']['District']);
			row['real']['Ward']     = ward && ward.length >0 ? ward[0] : false;
			
			//UserID
			row['real']['user_id']  = await $scope.findUser(row.Phone);
			
			//Check Phone
			row['real']['Phone']    = $scope.validateField.getPhone(row.Phone);
			
			//Check Birht day
			row['real']['Birthday'] = $scope.validateField.getBirthday(row.Birthday);
			
			//Check Sex
			row['real']['Sex']      = $scope.validateField.getSex(row.Sex);
			
			//Check Relation
			row['real']['Relation'] = $scope.validateField.getRelation(row.Relationship);
			
			console.log(row);

        	return row;	
        }

        $scope.findUser = function(phone){
        	if(phone =='' || !phone) return false;

        	phone = phone.replace('(+84)', '0');
    		phone = phone.replace('+84', '0');
    		if(phone.match(/^\d{9}/) && phone[0] != 0){
    			phone = '0' + phone;
    		}

    		if(phone.match(/^\d{11}/) && phone[0] == 8 && phone[1] == 4){
    			phone = phone.splice(2);
    		}


    		if(!phone.match(/^\d{10}/)) return false;

	        return $http({
	            url: GET_BY_PHONE.replace(':phone', phone),
	            method: 'GET',
	            params: {
	                get_profile: true
	            }
	        }).then(success => {
	        	if (success.data.result == "false") return false;

	        	return success.data.one_health_msg._id;
	        });
        }

        $scope.searchProvince = function (text) {
	        //alert(text);
	        var params = {
	            search: text
	        }

	        return $http({
	            url: SEARCH_PROVINCE,
	            params: params,
	            method: "GET"
	        }).then(success => {
	            var respData = success.data;
				if (respData.result == "false"){
					return false;
				}

				return respData.one_health_msg;
	        });
	    }

	    $scope.limit = 10;
	    $scope.loadMore = function (last, inview) {
		    if (last && inview) {
		        $scope.limit += 10
		    }   
		}

	    $scope.SearchDistrict = function (text, province) {
	        //alert(text);
	        var params = {
	            search: text
	        }

	        $scope.selectedWard = null;
	        if (province && province.province_id > 0)
	            params.province_id = province.province_id;
	        return $http({
	            url: SEARCH_DISTRICT,
	            params: params,
	            method: "GET"
	        }).then(success => {
	            var respData = success.data;
				if (respData.result == "false"){
					return false;
				}

				return respData.one_health_msg;
	        })

	    }

	    $scope.SearchWard = function (text, district) {
	        //alert(text);
	        var params = {
	            search: text
	        }
	        if (district && district.district_id > 0)
	            params.district_id = district.district_id;
	        return $http({
	            url: SEARCH_WARD,
	            params: params,
	            method: "GET"
	        }).then(success => {
	            var respData = success.data;
				if (respData.result == "false"){
					return false;
				}

				return respData.one_health_msg;
	        })
	    }

	    
	    $scope.editTodo = function(customer){
	        customer.editing=true;
	    };
	        
	    $scope.doneEditing = function (elem, type = 'Customers') {
	    	//Customer Success
	        if (! angular.element(elem.srcElement).hasClass('editable')) {
	            angular.forEach($scope[type], function (key, value) {
	               key.editing = false;
	            });
	        }
	    };

	    $scope.doneHtmlEditing = function (elem, type = 'Alls') {
	        if (!elem.target.classList.contains('editable')) {
	            angular.forEach($scope[type], function (key, value) {
	               key.editing = false;
	            });
	        }
	    };

	    // function called by " ... ng-change="changeMe() "
		$scope.changeMe = function(checkType, data, pos, type = 'Customers') {
			switch(checkType){
				case 'setPhone':
					//Check Phone
					$scope[type][pos].real.Phone      = $scope.validateField.getPhone(data);
				break;
				case 'setBirthday':
					//Check Birthday
					$scope[type][pos].real.Birthday      = $scope.validateField.getBirthday(data);
				break;
				case 'setSex':
					//Check Sex
					$scope[type][pos].real.Sex      = $scope.validateField.setSex(data);
				break;
				default:
				break
			}
		}

		$scope.DeleteUser = function(phone){
	        let  promt = confirm('Bạn có chắc chắn muốn xoá tài khoản có SĐT không?');
	        if(!promt) return false;
	        return $http({
	            url: DEV_DELETE_USER + phone,
	            data:{one_health_msg:{}},
	            method: "DELETE"
	        }).then(function (success) {
	            var respData = success.data;
				if (respData.result == "false"){
					return alert(respData.error.message);
				}

				alert("Xoá tài khoản thành công");

	        }, function (err) {
	            console.log('err', err)
	            error('Có lỗi xảy ra, vui lòng thử lại')
	        });
	    }

		//Click to open model register
		$scope.registerService = function(type = 'Customers'){
			if(checkError(type)) return false;
			return $mdDialog.show({
                templateUrl: '/client/views/manage_service/order_service/import_profile/import_register_service.html',
                locals: {
                    //phone: $scope.phone
                },
                controller: function (scope, locals) {
                    //scope.phone = locals.phone
                    scope.close = function () {
                        $mdDialog.hide();
                        //Call parent function to import profile
				   		$scope.Import(type);
                    }

                    scope.init = function () {
                        GetListSeriesExam();
                        scope.countPara = 0;
                    }

                    scope.searchHealthService = (text) => {
				        var params = {
				            limit: 25,
				        }

				        if (text && text != "")
				            params.search = text;
				        return $http({
				            url: SEARCH_EXAM,
				            method: 'GET',
				            params: params
				        }).then(success => {
				            var data = commonService.Success(success);
				            console.log(JSON.stringify(data));
				            return data.list;
				        })
				    }

			        scope.serviceChange = function () {
				        ResetService();
				        //alert("heloo")
				        scope.disableCheck = [];
				        if (scope.selectedHealthService) {
				            if (scope.selectedHealthService.categoryType == 'examination') {
				                scope.selectedHealthService.services.forEach(item => {
				                    scope.listChkServiceIds.push(item.service_id);

				                    //Check all - disable after -
				                    if (!scope.bookedCode) scope.bookedCode = [];
				                    scope.bookedCode.push(item.code);			

				                    // if (item.type == 'primary') {
				                    //     if (!scope.bookedCode)
				                    //         scope.bookedCode = [];
				                    //     if (scope.bookedCode.indexOf(item.code) == -1) {
				                    //         scope.bookedCode.push(item.code);
				                    //     }
				                    //     if (scope.disableCheck.indexOf(item.service_id) == -1) {
				                    //         scope.disableCheck.push(item.service_id);
				                    //     }
				                    // }
				                })
				            } else {
				                scope.countPara = 1;
				                scope.total = scope.selectedHealthService.price;
				            }
				        }

				        // if (scope.bookedCode.length > 0) {
				        //     setTimeout(calculatorService, 1000)
				        // }

				        //Cal
				        calculatorService();

				    }	


			        scope.checkAllService = function (evt) {
				        if (evt.target.checked) {
				            scope.listChkServiceIds.forEach(item => {
				                if (scope.disableCheck.length > 0) {
				                    if (scope.disableCheck.indexOf(item) == -1)
				                        angular.element('#chk_' + item).prop('checked', true);
				                } else {
				                    angular.element('#chk_' + item).prop('checked', true);
				                }
				            })
				        } else {
				            scope.listChkServiceIds.forEach(item => {
				                if (scope.disableCheck.length > 0) {
				                    if (scope.disableCheck.indexOf(item) == -1)
				                        angular.element('#chk_' + item).prop('checked', false);
				                } else {
				                    angular.element('#chk_' + item).prop('checked', false);
				                }

				            })
				        }

				        calculatorService();
				    }

				    scope.checkboxServiceChage = function (evt) {
				        calculatorService();
				    }

				    scope.applyPromo = function () {
				        scope.isApplyPro = false;
				        var data = {
				            one_health_msg: {
				                code: scope.promotionCode,
				                //user: scope.user._id
				            }
				        }

				        $http({
				            url: commonService.PREFIX_SERVER_URL + APPLY_PROMOTION,
				            method: 'PUT',
				            data: data
				        }).then(success => {
				            var data = commonService.Success(success, true);
				            if (success.data.result == "false") {

				                return $mdDialog.show($mdDialog.alert()
				                    .clickOutsideToClose(true)
				                    .title('Thông báo')
				                    .textContent('Không thể sử dụng mã này!')
				                    .ariaLabel('Cảnh báo')
				                    .ok('Đóng'));

				            }


				            //if(data)
				            //scope.isApplyPro = true;

				            calculatorService();
				            return $mdDialog.show($mdDialog.alert()
				                .clickOutsideToClose(true)
				                .title('Thông báo')
				                .textContent('Đã nhập mã thành công!')
				                .ariaLabel('Cảnh báo')
				                .ok('Đóng'));

				        })
				    }

				    scope.createOrder = function(){
				    	//Check Service Packet
				    	if (!scope.selectedHealthService)
			            return scope.errorHandle = {
			                type: 'error',
			                message: 'Vui lòng kiểm tra lại thông tin đăng kí'
			            }

			           	//Check childs service in Packet above
			            var services_reg = [];
			            if (scope.selectedHealthService.categoryType == 'examination') {
				            if (!scope.services || scope.services.length == 0) {
				                return scope.errorHandle = {
				                    type: 'error',
				                    message: 'Phải chọn ít nhất một dịch vụ.'
				                }
				            }

				            scope.services.forEach(service => {
				                services_reg.push(service.service_id)
				            })

				            services_reg = JSON.stringify(services_reg);
				        }

				        //Create Service for $cope parent
				        $scope.serviceReg = {
				        	service: scope.selectedHealthService._id,
				        	services_reg:services_reg,
				        	serial_exam: scope.selectedSerial
				        }

				        console.log($scope.serviceReg);

				        //Close Dialog 
				        $mdDialog.hide();

				   		//Call parent function to import profile
				   		$scope.Import(type);

					}

				    function ResetService() {
						//scope.chkAllService     = false;
						scope.chkAllService     = true;
						scope.disabledEditService     = true;
						scope.listChkServiceIds = []
						scope.services          = []
						scope.countPara         = 0;
						scope.total             = 0;
				    }

				    function GetListSeriesExam() {
				        $http({
				            url: SERIES_EXAM,
				            method: "GET",
				            params: {
				                status: 'draft',
				                locked: false,
				                limit: 100,
				            }
				        }).then(suc => {
				            var data = commonService.Success(suc, true);
				            if (data && data.list) {
				                scope.listSeries = [{ _id: "", name: "Chọn đợt khám" }]
				                scope.listSeries = scope.listSeries.concat(data.list);
				                scope.selectedSerial = "";
				            }
				        })
				    }

				    function calculatorService() {
				        // var listRegServiceIds = []
				        // scope.listChkServiceIds.forEach(item => {
				        //     if (angular.element('#chk_' + item).prop('checked')) {
				        //         listRegServiceIds.push(item);
				        //     }
				        // })
				        listRegServiceIds = scope.listChkServiceIds;

				        var params = {
				            services_reg: JSON.stringify(listRegServiceIds),
				            app_service_id: scope.selectedHealthService._id,
				            payment: 'postpaid',
				            //user: scope.user._id
				        }
				        $http({
				            url: commonService.PREFIX_SERVER_URL + CHECK_PROMOTION,
				            method: "GET",
				            params: params
				        }).then(success => {
				            var data = commonService.Success(success);
				            if (data) {
				                console.log(JSON.stringify(data));
				                scope.countPara = listRegServiceIds.length;
				                scope.total = data.payment;
				                scope.services = data.services.filter(service => {
				                    var index = listRegServiceIds.indexOf(service.service_id)
				                    if (index == -1)
				                        return false
				                    return true;
				                });

				            }
				        })


				    }


                }
            }).finally(function () {

            })
		}

	    $scope.validateField = {
	    	getPhone : function(phone){
	    		if(phone =='' || !phone) return {data:phone, status:false};

	        	phone = phone.replace('(+84)', '0');
	    		phone = phone.replace('+84', '0');
	    		if(phone.match(/^\d{9}/) && phone[0] != 0){
	    			phone = '0' + phone;
	    		}

	    		if(phone.match(/^\d{11}/) && phone[0] == 8 && phone[1] == 4){
	    			phone = phone.splice(2);
	    		}

	    		if(phone.length < 9 || phone.length > 10){
	    			return {data:phone, status:false};
	    		}


	    		if(!phone.match(/^\d{10}/)) return {data:phone, status:false};
	    		return {data:phone, status:true};
	    	},
	    	getBirthday : function(birthday){
	    		var day = commonService.formatTime(birthday, 'DD/MM/YYYY')
                var year = moment(birthday, 'DD/MM/YYYY').format('YYYY');
                var currentYear=  moment().format('YYYY');
                console.log(year);

                //alert(year);
                console.log("year.length =====");
                console.log(year.length);
                if (!year || parseInt(year) < 1900 ||  parseInt(year) > parseInt(currentYear) || year.length != 4) {
                    return {data:birthday, status:false};
                }
                let birth = moment(birthday, 'DD/MM/YYYY');
			    if(!birth.isValid()){
			        return {data:birthday, status:false};
			    }

			    //Check year
			    let split = birthday.split('/');
			    
			    if(split && split[2].length !=4){
			    	return {data:birthday, status:false};
			    }

			    return {data:birthday, status:true};
	    	},
	    	getSex: function(sex){
	    		sex = sex.toLowerCase();
			    if(sex == "male" || sex == "nam"){
			        return {data:'Nam', status:true};
			    }

			    if(sex == "female" || sex == "nu" || sex == "nữ" || sex == "nư"){
			        return {data:'Nữ', status:true};
			    }

			    return {data:sex, status:false};
	    	},
	    	setSex: function(sex){
	    		sex = sex.toLowerCase();
			    if(sex == "male" || sex == "nam"){
			        return {data:'Nam', status:true};
			    }

			    if(sex == "female" || sex == "nu" || sex == "nữ" || sex == "nư"){
			        return {data:'Nữ', status:true};
			    }

			    return {data:sex, status:false};
	    	},
	    	getRelation:function(relation){
	    		var item = $scope.relation.find(item => item.key === relation);
	    		return item ? item.value: false;
	    	}
	    }
	});