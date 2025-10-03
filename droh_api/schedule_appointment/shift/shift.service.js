const Shift = [
	{
		id : 1,
		name : "Buổi sáng (7g30 - 12g)",
		view_for : ['ung_buou']
	},
	{
		id : 2,
		name : "Buổi chiều (13g - 16g30)",
		view_for : ['ung_buou']
    },
    {
		id : 3,
		name : "Cả ngày (7g30 - 16g30)",
		view_for : ['ung_buou']
	}
]
module.exports = {
    ConstShiftTest : Shift,
    List : async function(query){
        return Shift
    },
    FindById : async function(shiftId){
        try{
            var exist = Shift.filter(item => item.id == shiftId);
            if (exist.length > 0)
                return exist[0];

            return null
        }catch(ex){
            console.error(ex);
            return false
        }
    }
}