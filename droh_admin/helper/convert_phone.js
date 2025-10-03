const listPhone = [
    {
        old : "0162",
        new_number : "032"
    },
    {
        old : "0163",
        new_number : "033"
    },
    {
        old : "0164",
        new_number : "034"
    },
    {
        old : "0165",
        new_number : "035"
    },
    {
        old : "0166",
        new_number : "036"
    },
    {
        old : "0167",
        new_number : "037"
    },
    {
        old : "0168",
        new_number : "038"
    },
    {
        old : "0169",
        new_number : "039"
    },
    {
        old : "0120",
        new_number : "070"
    },
    {
        old : "0121",
        new_number : "079"
    },
    {
        old : "0122",
        new_number : "077"
    },
    {
        old : "0126",
        new_number : "076"
    },
    {
        old : "0128",
        new_number : "078"
    },
    {
        old : "0123",
        new_number : "083"
    },
    {
        old : "0124",
        new_number : "084"
    },
    {
        old : "0125",
        new_number : "085"
    },
    {
        old : "0127",
        new_number : "081"
    },
    {
        old : "0129",
        new_number : "082"
    },
    {
        old : "0186",
        new_number : "056"
    },
    {
        old : "0188",
        new_number : "058"
    },
    {
        old : "0199",
        new_number : "059"
    }
]

module.exports = {
    ChangeNewNumber : function (phone){
        for(var i=0;i < listPhone.length;i++){
            if (phone.indexOf(listPhone[i].old) == 0){
                phone = phone.replace(listPhone[i].old,listPhone[i].new_number);
            }
        }

        return phone
    }
}
		