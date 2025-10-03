const mysqlModel = require('../models/mysql_model'); 
const Helper = require('../helper/helper')
const AddressGatewayService = {
	HongDucAddressGateway : async (location) => {
		try{
			if(!location) return false;

			//Find by province
			if(location.province){
				let province = await mysqlModel.findFirst('province', {
					where:'province_id = ?',
					bind: [location.province.province_id]
				});

				if(province && province.bvhd_id){
					location.province.province_id = province.bvhd_id;
				}
			}

			//Find by district
			if(location.district){
				let district = await mysqlModel.findFirst('district',{
					where: 'district_id = ?',
					bind: [location.district.district_id]
				});

				if(district && district.bvhd_id){
					location.district.district_id = district.bvhd_id;
					location.district.province_id = district.bvhd_province_id;
				}
			}

			//Find by ward

			if(location.ward){
				let ward = await mysqlModel.findFirst('ward', {
					where: 'ward_id =?',
					bind: [location.ward.ward_id]
				});

				if(ward && ward.bvhd_id){
					location.ward.ward_id = ward.bvhd_id;
					location.district.district_id = ward.bvhd_district_id;
				}
			}

			return location;
		}catch(ex){
			Helper.ConsoleLog(ex);
			//logger.error(ex,logObj);
			return location;
		}
	}
}

module.exports = AddressGatewayService;