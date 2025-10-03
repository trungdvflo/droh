const Config             = require("../../config/config.json");
const LogDebug           = require('../../helper/log_debug');
const CustomError        = require('../../helper/custom_error');
const Helper             = require("../../helper/helper");
const moment             = require("moment");
const fs                 = require("fs");
//Model
const UserModel          = require("../../models/user");
const ProfileModel       = require("../../models/profile");
const HealthServiceModel = require("../../models/health_service");
const OrderModel         = require("../../models/order");
const ImageModel         = require("../../models/image");
const AccountModel       = require("../../models/account");
const BatchModel         = require("../locus/batch/batch.model");
const HomebaseModel      = require("../locus/homebase/homebase.model");
const TeamModel          = require("../locus/team/team.model");
const PlanModel          = require("../locus/plan/plan.model");
const InvoiceModel       = require("../../models/invoice");
const OrderHistoryModel  = require("../../models/order_history");
const ExchangeModel      = require("../../promotion_module/exchange/exchangeVoucher");
const PromotionModel 	 = require("../../promotion_module/promotion/promotionModel");
//Service
const TakeBloodOrderService = require("./order.service");
const OHCardHelper          = require("../../helper/oh_card");
const InvoiceService        = require("../../service/invoice");
const TakebloodConst        = require("./../takeblood.const");
const googleMapsClient = require('@google/maps').createClient({key: TakebloodConst.GOOGLE_MAP_KEY, Promise: Promise});

module.exports = {
	List: async (req, res, next) => {
		try{
			let data  = req.query;
			let user  = req.user;
			let skip  = data.skip ? data.skip : 0;
			let limit = data.limit ? data.limit :20;

			let list = await OrderModel.Model.find({user: user._id, categoryType: 'take_blood'}).sort({created_time: -1}).skip(skip).limit(limit);
			return Helper.ResponseFormat(res, true, list);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},

	FindOne: async (req, res, next) => {
		try{
			return Helper.ResponseFormat(res, true, "Find One");
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},

	/** Check Data & Get Price 
	  * @check Data Order 
	  * Check Allow Create Order 
	  * Check Service Registed
	  * Return Price 
	  **/
	CheckRegister: async (req, res, next) => {
		try{
			var homebase = await HomebaseModel.GetCurrent();
			var team     = await TeamModel.GetCurrent();
      		let data = req.body.one_health_msg;
      			data.user = data.user ? data.user : req.user._id;

      		console.log("data post ==", data);
      		if(!data.user){
      			throw new CustomError('InvalidFormat', 'vi');
      		}

			if(!data || !data.service || !data.payment_type || !data.takeblood_info){
	            throw new CustomError('InvalidFormat', 'vi');
	        }

	        if(!data.takeblood_info.lat 
	        	|| !data.takeblood_info.lng 
	        	|| !data.takeblood_info.date_appointment 
	        	|| !data.takeblood_info.address 
	        	|| !data.takeblood_info.time_appointment){
	        	throw new CustomError('InvalidFormat', 'vi', 'Thông tin lấy máu không đủ');
	        }

	        if(data.takeblood_info.lat == 0 || data.takeblood_info.lng == 0){
	        	throw new CustomError('InvalidFormat', 'vi', 'Không xác định được vị trí của bạn');
	        }

	        if (data.payment_type != 1 && data.payment_type != 2){
	            throw new CustomError('ProblemData', 'vi', 'Phương thức thanh toán không hợp lệ');
	        }

	        //------- Check Day Of week ---- 
	        let list_date   = TakebloodConst.DISABLE_DATE_DAY_OF_WEEK;
			let day_of_week = moment(data.takeblood_info.date_appointment).day();
			var allow = true;
		    list_date.forEach(item => {
		      if (item == day_of_week) allow = false;
		    });

		    if (!allow){
		    	throw new CustomError('ProblemData', 'vi', 'Ngày bệnh viện không làm việc vui lòng đặt ngày khác');
		    }
		    //------- End Check Day Of week ---- 

		    //------- Check 2 week ------
		    let appointDate = data.takeblood_info.date_appointment;
    		let end_date = moment().startOf('week').add(13, 'days');
		    if (moment(appointDate) > end_date) {
		      throw new CustomError('ProblemData', 'vi', "Bạn chỉ được phép đặt lịch hẹn trước ngày " + end_date.format("DD/MM/YYYY"));
		    }
		    //---------------------------

	        let user = await UserModel.Model.findById({_id: data.user});
	        if(!user){
	        	throw new CustomError('ProblemData', 'vi', 'Không tồn tại tài khoản này');
	        }

	        let service = await HealthServiceModel.Model.findById(data.service);
	        if(!service || service.categoryType != "take_blood"){
	        	throw new CustomError('ProblemData', 'vi', 'Chỉ áp dụng cho đơn hàng dịch vụ lấy máu tại nhà');
	        }

	        let profile = await ProfileModel.Model.findById(data.profile);
	        if(!profile){
	        	throw new CustomError("ProblemData", "vi", "Hồ sơ bệnh nhân không đúng");
	        }

			let checked = await TakeBloodOrderService.CheckAllowCreateOrder(req, profile, service);
			if (!checked || !checked.success) throw new CustomError("ProblemData", "vi", checked.message);

			let service_check = await TakeBloodOrderService.CheckServiceBooking(user._id, service._id, profile._id);
			if(service_check){
				throw new CustomError("ProblemData", "vi", "Bạn đang có 1 dịch vụ đăng ký tại bệnh viện chưa hoàn thành.");
			}

			let account = await AccountModel.Model.findOne({user: user._id});
			if(!account){
				throw new CustomError("ProblemData", "vi", "Tài khoản ví không tồn tại");
			}

			//-------------- check Batch -------------------
			let batch_date = data.takeblood_info.date_appointment;
				batch_date = moment(batch_date).format("YYYY-MM-DD");
			let now = moment(new Date()).format("YYYY-MM-DD");

			if(now > batch_date){
				throw new CustomError('ProblemData', 'vi', 'Ngày lấy máu không hợp lệ');
			}
			//-------------- End Check Batch -------------------

			//-------------- Check Maps Lat,Lng --------------
			var latlng = {lat: parseFloat(data.takeblood_info.lat), lng: parseFloat(data.takeblood_info.lng)};
			googleMapsClient.reverseGeocode({latlng: latlng})
				.asPromise()
				.then(async (response) => {
					console.log(JSON.stringify(response.json.results));
					let results = response.json.results;
					if(results.length == 0){
						throw new CustomError('ProblemData', 'vi', 'Không tìm thấy địa chỉ này trên bản đồ');
					}

					let address_components = results[0].address_components;
					let country  = address_components[address_components.length - 1];
					let province = address_components[address_components.length - 2];
					let district = address_components[address_components.length - 3];

					if(country.short_name != "VN" && country.short_name != "vn"){
						LogDebug.error(address_components);
						throw new CustomError('ProblemData', 'vi', 'Vị trí này nằm ngoài quốc gia Việt Nam');
					}

					let skill = TakebloodConst.DISTRICT.filter(
						item => item.tag == Helper.toSlug(district.short_name) || item.tag_en == Helper.toSlug(district.short_name)
					);

					if(Helper.convertToEng(province.short_name) != "ho chi minh" 
						&& Helper.convertToEng(province.short_name) != "ho chi minh city"
					){
						skill = TakebloodConst.DISTRICT.filter(
							item => item.tag == Helper.toSlug(province.short_name) || item.tag_en == Helper.toSlug(province.short_name)
						)
					}

					if(!skill || skill.length == 0){
						throw new CustomError('ProblemData', 'vi', 'Vị trí này nằm ngoài bán kính làm việc của bệnh viện');
					}
					//------ Get promtion by exchange -----
					var promotionId = false;
					if(data.exchangeId){
						let exchangeFind = await ExchangeModel.Model.findById(data.exchangeId);
						if(!exchangeFind) throw new CustomError('ProblemData', 'vi', 'Khuyến mãi không hợp lệ');
						promotionId = exchangeFind.promotion;
					}
					//------ Get promtion by exchange -----
					console.log("/*********** promotionId ======", promotionId);

					//-------- Draft Invoice --------
					var paymentType = data.payment_type == 1 ? 'postpaid' : 'prepay';
					var draftInvoice = await InvoiceService.checkPromotionForHealthServiceOverride(
						user._id,
						service._id,
						paymentType,
						[],
						promotionId
					);
					//-------- End Draft Invoice ----
					console.log("/****** draftInvoice ===", draftInvoice);

					var resp = {
						price: draftInvoice.originCredit,
						payment: draftInvoice.totalCredit,
						discount: draftInvoice.discountCredit,
						service: service,
					};

					//Return promotion info
					if(draftInvoice.promotion)
					resp = await promotionInfoHelper(resp, draftInvoice.promotion, user._id);

					return Helper.ResponseFormat(res, true, resp);
				})
				.catch((err) => {
					return Helper.exceptionHandler(res, err);
				});
			//------------------------------------------------

		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},

	/** Create Order For Take Blood
	  * Render Order Code
	  * Check Allow Create Order 
	  * Check Service Registed
	  * Check Account balance
	  **/

	Create: async (req, res, next) => {
		try{
			var homebase = await HomebaseModel.GetCurrent();
			var team     = await TeamModel.GetCurrent();
      		let data = req.body.one_health_msg;
      			data.user = data.user ? data.user : req.user._id;

      		console.log("data post ==", data);
      		if(!data.user){
      			throw new CustomError('InvalidFormat', 'vi');
      		}

			if(!data || !data.service || !data.payment_type || !data.takeblood_info){
	            throw new CustomError('InvalidFormat', 'vi');
	        }

	        if(!data.takeblood_info.lat 
	        	|| !data.takeblood_info.lng 
	        	|| !data.takeblood_info.date_appointment 
	        	|| !data.takeblood_info.address 
	        	|| !data.takeblood_info.time_appointment){
	        	throw new CustomError('InvalidFormat', 'vi', 'Thông tin lấy máu không đủ');
	        }

	        if(data.takeblood_info.lat == 0 || data.takeblood_info.lng == 0){
	        	throw new CustomError('InvalidFormat', 'vi', 'Không xác định được vị trí của bạn');
	        }

	        if (data.payment_type != 1 && data.payment_type != 2){
	            throw new CustomError('ProblemData', 'vi', 'Phương thức thanh toán không hợp lệ');
	        }

	        //------- Check Day Of week ---- 
	        let list_date   = TakebloodConst.DISABLE_DATE_DAY_OF_WEEK;
			let day_of_week = moment(data.takeblood_info.date_appointment).day();
			var allow = true;
		    list_date.forEach(item => {
		      if (item == day_of_week) allow = false;
		    });

		    if (!allow){
		    	throw new CustomError('ProblemData', 'vi', 'Ngày bệnh viện không làm việc vui lòng đặt ngày khác');
		    }
		    //------- End Check Day Of week ---- 

		    //------- Check 2 week ------
		    let appointDate = data.takeblood_info.date_appointment;
    		let end_date = moment().startOf('week').add(13, 'days');
		    if (moment(appointDate) > end_date) {
		      throw new CustomError('ProblemData', 'vi', "Bạn chỉ được phép đặt lịch hẹn trước ngày " + end_date.format("DD/MM/YYYY"));
		    }
		    //---------------------------

	        let user = await UserModel.Model.findById({_id: data.user});
	        if(!user){
	        	throw new CustomError('ProblemData', 'vi', 'Không tồn tại tài khoản này');
	        }

	        let service = await HealthServiceModel.Model.findById(data.service);
	        if(!service || service.categoryType != "take_blood"){
	        	throw new CustomError('ProblemData', 'vi', 'Chỉ áp dụng cho đơn hàng dịch vụ lấy máu tại nhà');
	        }

	        let profile = await ProfileModel.Model.findById(data.profile);
	        if(!profile){
	        	throw new CustomError("ProblemData", "vi", "Hồ sơ bệnh nhân không đúng");
	        }

	        OHCardHelper.GenCodeBySeq("order", "seq", "SV", async function(
                err,
                codeInfo
              ) {
              	try{
		        	if (err || !codeInfo || !codeInfo.code || !codeInfo.seq) {
		        		throw new CustomError("ProblemData", "vi", "Không tạo được mã đơn hàng");
		        	}

					let amount       = service.price;
					let credit       = amount;
					let discount     = 0;
					let total_money  = amount - Math.round(amount * discount);
					let total_credit = credit - Math.round(credit * discount);
					
					data.takeblood_info.date_appointment = new Date(data.takeblood_info.date_appointment);
					data.takeblood_info.shipper_id       = null;
					data.takeblood_info.locus_task_id    = codeInfo.code;
					data.takeblood_info.list_locus_tasks  = [codeInfo.code];
					

		        	let order = {};
					order['user']           = data.user;
					order['profile']		= profile._id;
					order['service']        = data.service;
					order['payment_type']   = data.payment_type;
					order['takeblood_info'] = data.takeblood_info;
					order['code']           = codeInfo.code; 
					order['seq']            = codeInfo.seq;
					order['note']           = '';
					order['status']         = 1;
					order['amount']         = amount;
					order['credit']         = credit;
					order['discount']       = discount;
					order['total_money']    = total_money;
					order['total_credit']   = total_credit;
					order['first_name']		= user.first_name;
					order['last_name']		= user.last_name;
					order['phone']			= user.username;
					order['created_time']	= Helper.GetCurrentDate();
					order['modified_time']	= Helper.GetCurrentDate();
					order['categoryType']	= service.categoryType;
					order['location']		= {};
					order['location']['address'] = user.address;

					if(user.province){
						order['location']['province'] = user.province;
					}

					if(user.district){
						order['location']['district'] = user.district;
					}

					if(user.ward){
						order['location']['ward'] = user.ward;
					}

					// return Helper.ResponseFormat(res, true, order);
					
					let checked = await TakeBloodOrderService.CheckAllowCreateOrder(req, profile, service);
					if (!checked || !checked.success) throw new CustomError("ProblemData", "vi", checked.message);

					let service_check = await TakeBloodOrderService.CheckServiceBooking(user._id, service._id, profile._id);
					if(service_check){
						throw new CustomError("ProblemData", "vi", "Bạn đang có 1 dịch vụ đăng ký tại bệnh viện chưa hoàn thành.");
					}

					//------ Get promtion by exchange -----
					var promotionId = false;
					if(data.exchangeId){
						let exchangeFind = await ExchangeModel.Model.findById(data.exchangeId);
						if(!exchangeFind) throw new CustomError('ProblemData', 'vi', 'Khuyến mãi không hợp lệ');
						promotionId = exchangeFind.promotion;
					}
					//------ Get promtion by exchange -----

					//------------- Check Promotion & Account -----------------
					let account = await AccountModel.Model.findOne({user: user._id});
					if(!account){
						throw new CustomError("ProblemData", "vi", "Tài khoản ví không tồn tại");
					}

					let invoice = await InvoiceService.checkPromotionForHealthService(
						user._id,
						service._id,
						data.payment_type == 1 ? 'postpaid' : 'prepay'
					);

					if(data.payment_type == 2){//1 => postpaid, 2 => prepaid
	                    let checkAccount = await InvoiceService.CheckAccountEnougthPaymentInvoice(
	                        invoice
	                      );

	                    if(!checkAccount) 
	                    	throw new CustomError(
	                    		"ProblemData", 
	                    		"vi", 
	                    		"Tài khoản của bạn không đủ để đăng ký lấy máu"
	                    	);
					}

					order['amount']         = invoice.originCredit;
					order['credit']         = invoice.originCredit;
					order['discount']       = invoice.discountCredit;
					order['total_money']    = invoice.totalCredit;
					order['total_credit']   = invoice.totalCredit;
					if(promotionId) order.promotion_event = promotionId;
					//-----------------------------------------------

					//-------------- Create Batch -------------------
					let batch_date = data.takeblood_info.date_appointment;
						batch_date = moment(batch_date).format("YYYY-MM-DD");
					let now = moment(new Date()).format("YYYY-MM-DD");

					if(now > batch_date){
						throw new CustomError('ProblemData', 'vi', 'Ngày lấy máu không hợp lệ');
					}
					let locus_batch = await BatchModel.Model.findOne({batch_date: batch_date, status: 'NEW'}).sort({created_time: 1}); 
					// if(locus_batch && locus_batch.status != "NEW"){
					// 	throw new CustomError('ProblemData', 'vi', 'Đã hết thời gian đặt lịch lấy máu cho ngày này. Vui lòng chọn ngày khác');
					// }

					//googleMapsClient.geocode({'address': data.takeblood_info.address})
					var latlng = {lat: parseFloat(data.takeblood_info.lat), lng: parseFloat(data.takeblood_info.lng)};
					googleMapsClient.reverseGeocode({latlng: latlng})
						.asPromise()
						.then(async (response) => {
							console.log(JSON.stringify(response.json.results));
							let results = response.json.results;
							if(results.length == 0){
								throw new CustomError('ProblemData', 'vi', 'Không tìm thấy địa chỉ này trên bản đồ');
							}

							let address_components = results[0].address_components;
							let country  = address_components[address_components.length - 1];
							let province = address_components[address_components.length - 2];
							let district = address_components[address_components.length - 3];

							if(country.short_name != "VN" && country.short_name != "vn"){
								LogDebug.error(address_components);
								throw new CustomError('ProblemData', 'vi', 'Vị trí này nằm ngoài quốc gia Việt Nam');
							}

							let skill = TakebloodConst.DISTRICT.filter(
								item => item.tag == Helper.toSlug(district.short_name) || item.tag_en == Helper.toSlug(district.short_name)
							);

							if(Helper.convertToEng(province.short_name) != "ho chi minh" 
								&& Helper.convertToEng(province.short_name) != "ho chi minh city"
							){
								skill = TakebloodConst.DISTRICT.filter(
									item => item.tag == Helper.toSlug(province.short_name) || item.tag_en == Helper.toSlug(province.short_name)
								)
							}

							if(!skill || skill.length == 0){
								throw new CustomError('ProblemData', 'vi', 'Vị trí này nằm ngoài bán kính làm việc của bệnh viện');
							}

							if(!locus_batch){
								locus_batch = await BatchModel
													.Model
													.create({
														batch_date: batch_date,
														team: team._id,
														homebase: homebase._id
													});
							}
							order['takeblood_info']['batch']  = locus_batch._id;
							order['takeblood_info']['skills'] = [skill[0].tag];
							//-----------------------------------------------

							let result = OrderModel.Create(order, (err, result) => {
								console.log("Result Success =======");
								if(err) return Helper.exceptionHandler(res, err);

								locus_batch.tasks.push(result._id);
								BatchModel.Model.updateOne({_id: locus_batch._id}, locus_batch).then(() => {});

								//Save History
								if(data.platform && data.platform == "admin"){
									OrderHistoryModel.Model.create({
										user: req.user._id,
										order: result._id,
										note: "",
										description: "Admin: Tạo mới",
										source: "admin",
										type:"CHANGE_STATUS"
									}).then();
								}
								//Update Exchange
								if(promotionId && data.exchangeId){
									ExchangeModel.Model.findByIdAndUpdate(data.exchangeId, { status : 'used' }).then();
			                    }
								return Helper.ResponseFormat(res, true, result);
							});
						})
						.catch((err) => {
							return Helper.exceptionHandler(res, err);
						});
				}catch(ex){
		            return Helper.exceptionHandler(res, ex);
				}
			});
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},

	ChangeStatus: async (req, res, next) => {
		try{
			let {order_status, cancel_by} = req.query;
			let {order_id} = req.params;
			let user = req.user;

			if(!order_status){
				throw new CustomError('ProblemData', 'vi', 'Dữ liệu gửi lên chưa đúng');
			}
			let order = await OrderModel.Model.findById(order_id);
			if(!order){
				throw new CustomError('ProblemData', 'vi', 'Đơn hàng không tồn tại');
			}

			if(order.status == 3 
				|| order.status == 4 
				|| order.status == 5
				|| order.status == 6){
				throw new CustomError('ProblemData', 'vi', 'Đơn hàng đã hoàn thành không thể thay đổi trạng thái');
			}

			let update = {};
				update['order_status'] = order_status;
				update['status']       = order.status;
				update['cancel_by']    = cancel_by ? cancel_by : order.cancel_by;

			let history = {
				user: user._id,
				order: order._id,
				note: "",
				description: "",
				source: "app",
				type:"CHANGE_STATUS"
			};

			switch(order_status){
				case 'wait_regis':
					update.status = 2;
					history.description = "App: Chờ xác nhận";
					break;
				case 'call_regis':
					update.status = 2;
					history.description = "App: Đã gọi điện xác nhận";
					break;
				case 'registed':
					update.status = 2;
					history.description = "App: Đã xác nhận";
					break;
				case 'reg_locus':
					update.status = 2;
					history.description = "App: Đã đăng ký Locus";
					break;
				case 'cancel':
					history.description = "App: Huỷ đơn hàng";
					history.note = "Huỷ từ App";
					history.type = "CANCEL";

					if (cancel_by == "user") update.status = 3;
					if (cancel_by == "droh") update.status = 4;
					if (cancel_by == "his") update.status = 6;
					if(order.order_status == 'registed' 
						|| order.order_status == 'reg_locus'){
						throw new CustomError('ProblemData', 'vi', 'Đơn hàng đã xác nhận không thể huỷ');
					}
					break;
				case 'done':
					update.status = 5;
					history.description = "App: Đã hoàn thành";
					break;
				case 'refund':
					update.status = 4;
					history.description = "App: Đã hoàn tiền";
					break;
				default: 
					break;
			}

			await OrderModel.Model.updateOne({_id: order._id}, update);
				OrderHistoryModel.Model.create(history).then();

			// Check change paid invoice
            let invoice = await InvoiceModel.Model.findById(order.invoice);
            if (invoice.status == "new" && order_status == "done") {
                let updatePaid = await InvoiceModel.Model.update(
                  {
                    _id: invoice._id
                  },
                  {
                    status: "paid",
                    user_paid: user._id,
                    paid_from_admin: true
                  }
                );
                console.log("updatePaid ==", updatePaid);
            }

            Helper.successHandler(res, true, 200, order);

            if(order_status != 'cancel'){
                return true;
            }

            //------- Check Refund --------
            if (invoice.payment == "postpaid" && invoice.status != "cancel") {
                let updatePaid = await InvoiceModel.Model.updateOne({_id: invoice._id},{status: "cancel"});
                console.log("updatePaid cancel ==", updatePaid);
            }

            if (invoice && invoice.status == "paid" && invoice.cashType == "out" && !invoice.isRefund) {
                let refundInvoice = CreateInvoice(
                    "refund_service",
                    "in",
                    "prepay",
                    invoice.totalMoney,
                    invoice.totalCredit,
                    req.user._id,
                    order.user
                );

                refundInvoice.invoiceRefund = invoice._id;
                refundInvoice.service       = invoice.service;
                refundInvoice.order         = invoice.order;

                let newInvoice = await InvoiceModel.Model.create(refundInvoice);
                if (newInvoice) {
                    var result = await InvoiceService.PaymentInvoice(newInvoice._id);
                    if (result) {
                        console.log("result == ", result);
                        result = await InvoiceModel.Model.updateOne({_id: invoice._id},{ isRefund: true});
                        console.log(result);
                    }
                }
            }
            //-----------------------------
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},

	AssignShipper: async (req, res, next) => {
		try{
			let {order_id, shipper_id} = req.params;

			let order = await OrderModel.Model.findById(order_id);
			let shipper = await UserModel.Model.findById(shipper_id);

			if(!order || order.categoryType != 'take_blood' || !shipper){
				throw new CustomError("ProblemData", "vi");
			}
			
			await OrderModel.Model.updateOne({_id: order._id}, {"takeblood_info.shipper_id": shipper._id});
			return Helper.ResponseFormat(res, true, req.params);
		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},

	Test: async (req, res, next) => {
		try{
			let location = [
				{ lat: "10.7732805" , lng: "106.669049", address: "770F, Sư Vạn Hạnh (nd), P.12, quận 10"},
				{ lat: "10.7706206" , lng: "106.6722894", address: "286, 3 tháng 2, P.12, Quận 10"},
				{ lat: "10.7571062" , lng: "106.6773795", address: "190, Nguyễn Trãi, P.3"},
				{ lat: "10.7732805" , lng: "106.634105", address: "102 Đường Hậu GiangPhường 12, Quận 6"},
				{ lat: "10.8424705" , lng: "106.6427698", address: "564 Quang Trung, P.14, Q.Gò Vấp"},
				{ lat: "10.8290381" , lng: "106.7684998", address: "114 Đỗ Xuân Hợp, Quận 9"},
				{ lat: "10.8443437" , lng: "106.7850314", address: "200 Lê Văn Việt P.Tăng Nhơn Phú B, Quận 9"},
				{ lat: "10.7846791" , lng: "106.668601", address: "603 Cách Mạng Tháng 8, P.15, Q.10"},
				{ lat: "10.756202" , lng: "106.6769147", address: "249A Nguyễn Trãi, P.2, Q.5"},
				{ lat: "10.852746" , lng: "106.757353", address: "233 Võ Văn Ngân, P.Linh Chiểu, Q.Thủ Đức"},
				{ lat: "10.8273422" , lng: "106.6780309", address: "46-48 Quang Trung, P.10, Q.Gò Vấp"},
			];

			let time_appointment = ["07:00", "07:00", "08:00", "09:00", "10:00"];

			let profiles = await ProfileModel.Model.find().limit(10).sort({first_name: 1});

			let data = [];
			for(let i = 0 ; i < profiles.length; i++){
				let profile = profiles[i];
				let item = {
					"service":"5d2556ffc3668d55fbc5a4d5",
					"user": profile.user,
					"payment_type": i < 5 ? 1: 2,
					"profile": profile._id,
					"takeblood_info":{
						"lat": location[i].lat,
						"lng": location[i].lng,
						"date_appointment":"2019-09-13T17:00:00.000Z",
						"time_appointment": time_appointment[i] ? time_appointment[i] : "07:30",
						"address": location[i].address,
					}
				}

				data.push(item);
			}

			return Helper.ResponseFormat(res, true, data);

		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	},

	Feedback: async (req, res, next) => {
		LogDebug.info("Feedback Order - Feedback Controller");
		LogDebug.info(req.headers);
		LogDebug.info(req.body.one_health_msg);
		try{
			var folder = "images";
			var separateFolder = "\\";
			if(Config.separateFolder){
				separateFolder = Config.separateFolder;
			}
			var order_id                    = req.params.order_id;
			var {list_img, content, rating} = req.body.one_health_msg;
			var {url, physical_path}        = Config.image;

			console.log(Config.image);
			console.log("sdgasg===" , fs.existsSync(physical_path));

			if(!url || !physical_path || !fs.existsSync(physical_path)){
				throw new CustomError('ProblemData', 'vi', 'Hệ thống chưa cài đặt lưu trữ hình ảnh');
			}

			// if(list_img.length == 0){
			// 	throw new CustomError('ProblemData', 'vi', 'Danh sách hình ảnh trống');
			// }

			if(!content){
				throw new CustomError('ProblemData', 'vi', 'Nhập nội dung đánh giá');
			}

			if(!rating){
				throw new CustomError('ProblemData', 'vi', 'Chọn điểm đánh giá');
			}

			if(!order_id){
				throw new CustomError('ProblemData', 'vi', 'Thiếu thông tin ID đơn hàng');
			}

			let order = await OrderModel.Model.findById(order_id);
			if(!order){
				throw new CustomError('ProblemData', 'vi', 'Không tồn tại đơn hàng');
			}

			//Thư mục gốc chứa hình 
			let origin_folder = physical_path 
							+ "images" 
							+ separateFolder 
							+ "order"
							+ separateFolder
							+ "feedback";
			console.log("origin_folder ===", origin_folder);
			if (!fs.existsSync(origin_folder)) {
	          	fs.mkdirSync(origin_folder);
	        }

	        let feedback_data = {
	        	list_img: [],
				content: content,
				rating: rating
	        } 

			//------- SAVE image --------
			if(list_img.length > 0)
			for (var i = 0; i < list_img.length; i++) {
				let filename = order.code + "_" +  new Date().getTime() + i + ".png";
				let img = list_img[i];
      				img_data = img.replace("data:image/png;base64,", "");

				let bitmap = new Buffer(img_data, "base64");
				//Link trên phần cứng				
				let path_image = origin_folder + separateFolder + filename;
				//Link trên web
				let url_image  = "/images/order/feedback/" + filename;

				fs.writeFileSync(path_image, bitmap);

		        //Save database
		        let create_img_data = {
		        	type: 10, //10 => feedback order
		        	url: url_image,
		        	physical_path: path_image
		        }

		        console.log(create_img_data);
		        let new_image = await ImageModel.Model.create(create_img_data);
		        feedback_data.list_img.push(new_image._id);
			}
			//--------------------------

			let order_update = await OrderModel.Model.updateOne({_id: order._id}, {'takeblood_info.feedback': feedback_data});

			//------ Update Rate Shipper ------
			 /**
              * Tính điểm rating
              *    (old * count + new) / (count +1)
              **/
             console.log("order.takeblood_info.shipper ========");
             console.log(order.takeblood_info.shipper);

             let shipper = await UserModel.Model.findById(order.takeblood_info.shipper);
             if(shipper){
             	let rating_old = shipper.shipper_info.rating;
             	if(!rating_old){
             		rating_old = {
             			rating: 0,
             			count: 0
             		}
             	}

             	let new_rate = ((rating_old.rate * rating_old.count) + feedback_data.rating)/(rating_old.count + 1);

             	let rating_update = {
             		rate: new_rate,
             		count: rating_old.count + 1
             	}

             	UserModel.Model.updateOne({_id: shipper._id}, {'shipper_info.rating': rating_update}).then();
             }
			//---------------------------------


			return Helper.ResponseFormat(res, true, order_update);

		}catch(ex){
            return Helper.exceptionHandler(res, ex);
		}
	}
}


function CreateInvoice(invoiceType, cashType, payment, money, credit, creator, userId) {
  var invoiceChat = new InvoiceModel.Model();
  invoiceChat.invoiceType = invoiceType;
  invoiceChat.cashType = cashType;
  invoiceChat.payment = payment;
  invoiceChat.creator = creator;
  invoiceChat.user = userId;
  invoiceChat.originMoney = invoiceChat.totalMoney = money;
  invoiceChat.originCredit = invoiceChat.totalCredit = credit;
  return invoiceChat;
}

async function promotionInfoHelper(resp, promotionId, userId){
  try{
    let promotion = await PromotionModel.Model.findById(promotionId);
    if(!promotion) throw new CustomError('ProblemData', 'Khuyến mãi không hợp lệ');
    let exchanges = await ExchangeModel.Model.find({
        promotion: promotion._id,
        buyer: userId,
        expire: { $gte: new Date() },
        status: "new"
      });
    if(!exchanges || exchanges.length == 0) 
      throw new CustomError("ProblemData", 'vi', 'Không tìm thấy mã khuyến mãi');
    let exchange = exchanges[0];

    resp.promotion =  {
      expire: exchange.expire,
      created_time: exchange.created_time,
      promotion:{
            _id: promotion._id,
            title: promotion.title,
            discount: promotion.discount,
            serviceType: promotion.serviceType,
            banner: promotion.banner,
            payment:promotion.payment,
            promotionCode: exchange.promotionCode,
      },
      exchangeId: exchange._id
    }

    return resp;
  } catch (ex) {
    LogDebug.error(ex);
    return resp;
  }
}
