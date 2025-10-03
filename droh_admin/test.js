var fs  = require('fs');
var data = [
	{
		"test": "SA003755"
	},
	{
		"test": "SA003759"
	},
	{
		"test": "SA003762"
	},
	{
		"test": "SA003764"
	},
	{
		"test": "SA003765"
	},
	{
		"test": "SA003769"
	},
	{
		"test": "SA003773"
	},
	{
		"test": "SA003774"
	},
	{
		"test": "SA003775"
	},
	{
		"test": "SA003777"
	},
	{
		"test": "SA003778"
	},
	{
		"test": "SA003779"
	},
	{
		"test": "SA003789"
	},
	{
		"test": "SA003790"
	},
	{
		"test": "SA003791"
	},
	{
		"test": "SA003792"
	},
	{
		"test": "SA003794"
	},
	{
		"test": "SA003795"
	},
	{
		"test": "SA003796"
	},
	{
		"test": "SA003797"
	},
	{
		"test": "SA003799"
	},
	{
		"test": "SA003800"
	},
	{
		"test": "SA003804"
	},
	{
		"test": "SA003806"
	},
	{
		"test": "SA003807"
	},
	{
		"test": "SA003808"
	},
	{
		"test": "SA003809"
	},
	{
		"test": "SA003810"
	},
	{
		"test": "SA003812"
	},
	{
		"test": "SA003817"
	},
	{
		"test": "SA003819"
	},
	{
		"test": "SA003820"
	},
	{
		"test": "SA003823"
	},
	{
		"test": "SA003824"
	},
	{
		"test": "SA003827"
	},
	{
		"test": "SA003829"
	},
	{
		"test": "SA003830"
	},
	{
		"test": "SA003833"
	},
	{
		"test": "SA003834"
	},
	{
		"test": "SA003835"
	},
	{
		"test": "SA003839"
	},
	{
		"test": "SA003841"
	},
	{
		"test": "SA003846"
	},
	{
		"test": "SA003851"
	},
	{
		"test": "SA003853"
	},
	{
		"test": "SA003854"
	},
	{
		"test": "SA003858"
	},
	{
		"test": "SA003859"
	},
	{
		"test": "SA003860"
	},
	{
		"test": "SA003864"
	},
	{
		"test": "SA003873"
	},
	{
		"test": "SA003874"
	},
	{
		"test": "SA003875"
	},
	{
		"test": "SA003890"
	},
	{
		"test": "SA003892"
	},
	{
		"test": "SA003893"
	},
	{
		"test": "SA003894"
	},
	{
		"test": "SA003898"
	},
	{
		"test": "SA003899"
	},
	{
		"test": "SA003900"
	},
	{
		"test": "SA003901"
	},
	{
		"test": "SA003902"
	},
	{
		"test": "SA003903"
	},
	{
		"test": "SA003904"
	},
	{
		"test": "SA003905"
	},
	{
		"test": "SA003906"
	},
	{
		"test": "SA003907"
	},
	{
		"test": "SA003908"
	},
	{
		"test": "SA003911"
	},
	{
		"test": "SA003916"
	},
	{
		"test": "SA003917"
	},
	{
		"test": "SA003918"
	},
	{
		"test": "SA003920"
	},
	{
		"test": "SA003921"
	},
	{
		"test": "SA003923"
	},
	{
		"test": "SA003932"
	},
	{
		"test": "SA003933"
	},
	{
		"test": "SA003934"
	},
	{
		"test": "SA003936"
	},
	{
		"test": "SA003937"
	},
	{
		"test": "SA003939"
	},
	{
		"test": "SA003942"
	},
	{
		"test": "SA003944"
	},
	{
		"test": "SA003945"
	},
	{
		"test": "SA003946"
	},
	{
		"test": "SA003947"
	},
	{
		"test": "SA003948"
	},
	{
		"test": "SA003950"
	},
	{
		"test": "SA003951"
	},
	{
		"test": "SA003952"
	},
	{
		"test": "SA003953"
	},
	{
		"test": "SA003955"
	},
	{
		"test": "SA003956"
	},
	{
		"test": "SA003959"
	},
	{
		"test": "SA003963"
	},
	{
		"test": "SA003965"
	},
	{
		"test": "SA003968"
	},
	{
		"test": "SA003973"
	},
	{
		"test": "SA003974"
	},
	{
		"test": "SA003976"
	},
	{
		"test": "SA003980"
	},
	{
		"test": "SA003981"
	},
	{
		"test": "SA003982"
	},
	{
		"test": "SA003983"
	},
	{
		"test": "SA003984"
	},
	{
		"test": "SA003986"
	},
	{
		"test": "SA003990"
	},
	{
		"test": "SA003991"
	},
	{
		"test": "SA003992"
	},
	{
		"test": "SA003994"
	},
	{
		"test": "SA003995"
	},
	{
		"test": "SA003996"
	},
	{
		"test": "SA003997"
	},
	{
		"test": "SA003998"
	},
	{
		"test": "SA003999"
	},
	{
		"test": "SA004005"
	},
	{
		"test": "SA004017"
	},
	{
		"test": "SA004019"
	},
	{
		"test": "SA004021"
	},
	{
		"test": "SA004022"
	},
	{
		"test": "SA004024"
	},
	{
		"test": "SA004026"
	},
	{
		"test": "SA004027"
	},
	{
		"test": "SA004028"
	},
	{
		"test": "SA004029"
	},
	{
		"test": "SA004030"
	},
	{
		"test": "SA004031"
	},
	{
		"test": "SA004032"
	},
	{
		"test": "SA004033"
	},
	{
		"test": "SA004037"
	},
	{
		"test": "SA004038"
	},
	{
		"test": "SA004040"
	},
	{
		"test": "SA004041"
	},
	{
		"test": "SA004042"
	},
	{
		"test": "SA004043"
	},
	{
		"test": "SA004044"
	},
	{
		"test": "SA004045"
	},
	{
		"test": "SA004046"
	},
	{
		"test": "SA004053"
	},
	{
		"test": "SA004057"
	},
	{
		"test": "SA004058"
	},
	{
		"test": "SA004059"
	},
	{
		"test": "SA004062"
	},
	{
		"test": "SA004064"
	},
	{
		"test": "SA004065"
	},
	{
		"test": "SA004066"
	},
	{
		"test": "SA004067"
	},
	{
		"test": "SA004070"
	},
	{
		"test": "SA004071"
	},
	{
		"test": "SA004072"
	},
	{
		"test": "SA004073"
	},
	{
		"test": "SA004074"
	},
	{
		"test": "SA004075"
	},
	{
		"test": "SA004076"
	},
	{
		"test": "SA004077"
	},
	{
		"test": "SA004078"
	},
	{
		"test": "SA004079"
	},
	{
		"test": "SA004080"
	},
	{
		"test": "SA004083"
	},
	{
		"test": "SA004085"
	},
	{
		"test": "SA004086"
	},
	{
		"test": "SA004087"
	},
	{
		"test": "SA004088"
	},
	{
		"test": "SA004092"
	},
	{
		"test": "SA004093"
	},
	{
		"test": "SA004095"
	},
	{
		"test": "SA004096"
	},
	{
		"test": "SA004097"
	},
	{
		"test": "SA004098"
	},
	{
		"test": "SA004099"
	},
	{
		"test": "SA004100"
	},
	{
		"test": "SA004101"
	},
	{
		"test": "SA004102"
	},
	{
		"test": "SA004103"
	},
	{
		"test": "SA004104"
	},
	{
		"test": "SA004105"
	},
	{
		"test": "SA004106"
	},
	{
		"test": "SA004107"
	},
	{
		"test": "SA004108"
	},
	{
		"test": "SA004109"
	},
	{
		"test": "SA004114"
	},
	{
		"test": "SA004115"
	},
	{
		"test": "SA004116"
	},
	{
		"test": "SA004117"
	},
	{
		"test": "SA004118"
	},
	{
		"test": "SA004120"
	},
	{
		"test": "SA004128"
	},
	{
		"test": "SA004134"
	},
	{
		"test": "SA004137"
	},
	{
		"test": "SA004138"
	},
	{
		"test": "SA004139"
	},
	{
		"test": "SA004140"
	},
	{
		"test": "SA004141"
	},
	{
		"test": "SA004142"
	},
	{
		"test": "SA004146"
	},
	{
		"test": "SA004147"
	},
	{
		"test": "SA004148"
	},
	{
		"test": "SA004151"
	},
	{
		"test": "SA004153"
	},
	{
		"test": "SA004154"
	},
	{
		"test": "SA004156"
	},
	{
		"test": "SA004157"
	},
	{
		"test": "SA004161"
	},
	{
		"test": "SA004168"
	},
	{
		"test": "SA004169"
	},
	{
		"test": "SA004179"
	},
	{
		"test": "SA004184"
	},
	{
		"test": "SA004185"
	},
	{
		"test": "SA004187"
	},
	{
		"test": "SA004188"
	},
	{
		"test": "SA004198"
	},
	{
		"test": "SA004201"
	},
	{
		"test": "SA004203"
	},
	{
		"test": "SA004204"
	},
	{
		"test": "SA004205"
	},
	{
		"test": "SA004206"
	},
	{
		"test": "SA004207"
	},
	{
		"test": "SA004209"
	},
	{
		"test": "SA004210"
	},
	{
		"test": "SA004211"
	},
	{
		"test": "SA004212"
	},
	{
		"test": "SA004213"
	},
	{
		"test": "SA004214"
	},
	{
		"test": "SA004215"
	},
	{
		"test": "SA004216"
	},
	{
		"test": "SA004217"
	},
	{
		"test": "SA004218"
	},
	{
		"test": "SA004219"
	},
	{
		"test": "SA004221"
	},
	{
		"test": "SA004222"
	},
	{
		"test": "SA004226"
	},
	{
		"test": "SA004229"
	},
	{
		"test": "SA004231"
	},
	{
		"test": "SA004239"
	},
	{
		"test": "SA004240"
	},
	{
		"test": "SA004245"
	},
	{
		"test": "SA004246"
	},
	{
		"test": "SA004247"
	},
	{
		"test": "SA004250"
	},
	{
		"test": "SA004255"
	},
	{
		"test": "SA004258"
	},
	{
		"test": "SA004259"
	},
	{
		"test": "SA004264"
	},
	{
		"test": "SA004265"
	},
	{
		"test": "SA004266"
	},
	{
		"test": "SA004268"
	},
	{
		"test": "SA004269"
	},
	{
		"test": "SA004282"
	},
	{
		"test": "SA004283"
	},
	{
		"test": "SA004284"
	},
	{
		"test": "SA004285"
	},
	{
		"test": "SA004288"
	},
	{
		"test": "SA004289"
	},
	{
		"test": "SA004290"
	},
	{
		"test": "SA004291"
	},
	{
		"test": "SA004293"
	},
	{
		"test": "SA004294"
	},
	{
		"test": "SA004295"
	},
	{
		"test": "SA004296"
	},
	{
		"test": "SA004297"
	},
	{
		"test": "SA004298"
	},
	{
		"test": "SA004302"
	},
	{
		"test": "SA004304"
	},
	{
		"test": "SA004308"
	},
	{
		"test": "SA004314"
	},
	{
		"test": "SA004315"
	},
	{
		"test": "SA004317"
	},
	{
		"test": "SA004318"
	},
	{
		"test": "SA004319"
	},
	{
		"test": "SA004322"
	},
	{
		"test": "SA004323"
	},
	{
		"test": "SA004325"
	},
	{
		"test": "SA004328"
	},
	{
		"test": "SA004329"
	},
	{
		"test": "SA004331"
	},
	{
		"test": "SA004334"
	},
	{
		"test": "SA004335"
	},
	{
		"test": "SA004343"
	},
	{
		"test": "SA004344"
	},
	{
		"test": "SA004345"
	},
	{
		"test": "SA004346"
	},
	{
		"test": "SA004347"
	},
	{
		"test": "SA004348"
	},
	{
		"test": "SA004349"
	},
	{
		"test": "SA004350"
	},
	{
		"test": "SA004351"
	},
	{
		"test": "SA004355"
	},
	{
		"test": "SA004360"
	},
	{
		"test": "SA004363"
	},
	{
		"test": "SA004364"
	},
	{
		"test": "SA004365"
	},
	{
		"test": "SA004366"
	},
	{
		"test": "SA004368"
	},
	{
		"test": "SA004369"
	},
	{
		"test": "SA004370"
	},
	{
		"test": "SA004373"
	},
	{
		"test": "SA004374"
	},
	{
		"test": "SA004375"
	},
	{
		"test": "SA004376"
	},
	{
		"test": "SA004377"
	},
	{
		"test": "SA004378"
	},
	{
		"test": "SA004380"
	},
	{
		"test": "SA004386"
	},
	{
		"test": "SA004388"
	},
	{
		"test": "SA004393"
	},
	{
		"test": "SA004396"
	},
	{
		"test": "SA004397"
	},
	{
		"test": "SA004398"
	},
	{
		"test": "SA004401"
	},
	{
		"test": "SA004403"
	},
	{
		"test": "SA004421"
	},
	{
		"test": "SA004422"
	},
	{
		"test": "SA004427"
	},
	{
		"test": "SA004433"
	},
	{
		"test": "SA004434"
	},
	{
		"test": "SA004435"
	},
	{
		"test": "SA004437"
	},
	{
		"test": "SA004438"
	},
	{
		"test": "SA004441"
	},
	{
		"test": "SA004444"
	},
	{
		"test": "SA004446"
	},
	{
		"test": "SA004449"
	},
	{
		"test": "SA004455"
	},
	{
		"test": "SA004456"
	},
	{
		"test": "SA004462"
	},
	{
		"test": "SA004463"
	},
	{
		"test": "SA004470"
	},
	{
		"test": "SA004472"
	},
	{
		"test": "SA004474"
	},
	{
		"test": "SA004475"
	},
	{
		"test": "SA004476"
	},
	{
		"test": "SA004477"
	},
	{
		"test": "SA004478"
	},
	{
		"test": "SA004481"
	},
	{
		"test": "SA004482"
	},
	{
		"test": "SA004496"
	},
	{
		"test": "SA004501"
	},
	{
		"test": "SA004503"
	},
	{
		"test": "SA004504"
	},
	{
		"test": "SA004505"
	},
	{
		"test": "SA004506"
	},
	{
		"test": "SA004510"
	},
	{
		"test": "SA004512"
	},
	{
		"test": "SA004513"
	},
	{
		"test": "SA004514"
	},
	{
		"test": "SA004515"
	},
	{
		"test": "SA004517"
	},
	{
		"test": "SA004520"
	},
	{
		"test": "SA004523"
	},
	{
		"test": "SA004524"
	},
	{
		"test": "SA004525"
	},
	{
		"test": "SA004529"
	},
	{
		"test": "SA004530"
	},
	{
		"test": "SA004531"
	},
	{
		"test": "SA004533"
	},
	{
		"test": "SA004534"
	},
	{
		"test": "SA004535"
	},
	{
		"test": "SA004536"
	},
	{
		"test": "SA004537"
	},
	{
		"test": "SA004540"
	},
	{
		"test": "SA004541"
	},
	{
		"test": "SA004542"
	},
	{
		"test": "SA004543"
	},
	{
		"test": "SA004544"
	},
	{
		"test": "SA004545"
	},
	{
		"test": "SA004546"
	},
	{
		"test": "SA004547"
	},
	{
		"test": "SA004548"
	},
	{
		"test": "SA004549"
	},
	{
		"test": "SA004550"
	},
	{
		"test": "SA004551"
	},
	{
		"test": "SA004552"
	},
	{
		"test": "SA004553"
	},
	{
		"test": "SA004554"
	},
	{
		"test": "SA004556"
	},
	{
		"test": "SA004557"
	},
	{
		"test": "SA004558"
	},
	{
		"test": "SA004559"
	},
	{
		"test": "SA004560"
	},
	{
		"test": "SA004562"
	},
	{
		"test": "SA004563"
	},
	{
		"test": "SA004564"
	},
	{
		"test": "SA004567"
	},
	{
		"test": "SA004569"
	},
	{
		"test": "SA004570"
	},
	{
		"test": "SA004577"
	},
	{
		"test": "SA004578"
	},
	{
		"test": "SA004579"
	},
	{
		"test": "SA004588"
	},
	{
		"test": "SA004589"
	},
	{
		"test": "SA004590"
	},
	{
		"test": "SA004591"
	},
	{
		"test": "SA004600"
	},
	{
		"test": "SA004605"
	},
	{
		"test": "SA004607"
	},
	{
		"test": "SA004608"
	},
	{
		"test": "SA004609"
	},
	{
		"test": "SA004611"
	},
	{
		"test": "SA004612"
	},
	{
		"test": "SA004615"
	},
	{
		"test": "SA004616"
	},
	{
		"test": "SA004617"
	},
	{
		"test": "SA004618"
	},
	{
		"test": "SA004619"
	},
	{
		"test": "SA004620"
	},
	{
		"test": "SA004621"
	},
	{
		"test": "SA004622"
	},
	{
		"test": "SA004624"
	},
	{
		"test": "SA004625"
	},
	{
		"test": "SA004626"
	},
	{
		"test": "SA004627"
	},
	{
		"test": "SA004628"
	},
	{
		"test": "SA004629"
	},
	{
		"test": "SA004630"
	},
	{
		"test": "SA004631"
	},
	{
		"test": "SA004633"
	},
	{
		"test": "SA004634"
	},
	{
		"test": "SA004635"
	},
	{
		"test": "SA004636"
	},
	{
		"test": "SA004640"
	},
	{
		"test": "SA004642"
	},
	{
		"test": "SA004643"
	},
	{
		"test": "SA004645"
	},
	{
		"test": "SA004646"
	},
	{
		"test": "SA004648"
	},
	{
		"test": "SA004650"
	},
	{
		"test": "SA004651"
	},
	{
		"test": "SA004656"
	},
	{
		"test": "SA004657"
	},
	{
		"test": "SA004659"
	},
	{
		"test": "SA004660"
	},
	{
		"test": "SA004662"
	},
	{
		"test": "SA004667"
	},
	{
		"test": "SA004669"
	},
	{
		"test": "SA004671"
	},
	{
		"test": "SA004673"
	},
	{
		"test": "SA004674"
	},
	{
		"test": "SA004675"
	},
	{
		"test": "SA004676"
	},
	{
		"test": "SA004677"
	},
	{
		"test": "SA004679"
	},
	{
		"test": "SA004680"
	},
	{
		"test": "SA004682"
	},
	{
		"test": "SA004684"
	},
	{
		"test": "SA004685"
	},
	{
		"test": "SA004686"
	},
	{
		"test": "SA004687"
	},
	{
		"test": "SA004697"
	},
	{
		"test": "SA004704"
	},
	{
		"test": "SA004705"
	},
	{
		"test": "SA004706"
	},
	{
		"test": "SA004707"
	},
	{
		"test": "SA004708"
	},
	{
		"test": "SA004713"
	},
	{
		"test": "SA004714"
	},
	{
		"test": "SA004715"
	},
	{
		"test": "SA004716"
	},
	{
		"test": "SA004717"
	},
	{
		"test": "SA004718"
	},
	{
		"test": "SA004719"
	},
	{
		"test": "SA004720"
	},
	{
		"test": "SA004721"
	},
	{
		"test": "SA004722"
	},
	{
		"test": "SA004723"
	},
	{
		"test": "SA004724"
	},
	{
		"test": "SA004725"
	},
	{
		"test": "SA004726"
	},
	{
		"test": "SA004727"
	},
	{
		"test": "SA004728"
	},
	{
		"test": "SA004729"
	},
	{
		"test": "SA004731"
	},
	{
		"test": "SA004732"
	},
	{
		"test": "SA004733"
	},
	{
		"test": "SA004734"
	},
	{
		"test": "SA004735"
	},
	{
		"test": "SA004737"
	},
	{
		"test": "SA004740"
	},
	{
		"test": "SA004747"
	},
	{
		"test": "SA004748"
	},
	{
		"test": "SA004749"
	},
	{
		"test": "SA004751"
	},
	{
		"test": "SA004759"
	},
	{
		"test": "SA004760"
	},
	{
		"test": "SA004761"
	},
	{
		"test": "SA004763"
	},
	{
		"test": "SA004764"
	},
	{
		"test": "SA004765"
	},
	{
		"test": "SA004766"
	},
	{
		"test": "SA004767"
	},
	{
		"test": "SA004770"
	},
	{
		"test": "SA004771"
	},
	{
		"test": "SA004772"
	},
	{
		"test": "SA004773"
	},
	{
		"test": "SA004774"
	},
	{
		"test": "SA004775"
	},
	{
		"test": "SA004776"
	},
	{
		"test": "SA004777"
	},
	{
		"test": "SA004778"
	},
	{
		"test": "SA004779"
	},
	{
		"test": "SA004780"
	},
	{
		"test": "SA004781"
	},
	{
		"test": "SA004782"
	},
	{
		"test": "SA004783"
	},
	{
		"test": "SA004784"
	},
	{
		"test": "SA004785"
	},
	{
		"test": "SA004786"
	},
	{
		"test": "SA004788"
	},
	{
		"test": "SA004790"
	},
	{
		"test": "SA004791"
	},
	{
		"test": "SA004792"
	},
	{
		"test": "SA004793"
	},
	{
		"test": "SA004796"
	},
	{
		"test": "SA004797"
	},
	{
		"test": "SA004798"
	},
	{
		"test": "SA004801"
	},
	{
		"test": "SA004810"
	},
	{
		"test": "SA004817"
	},
	{
		"test": "SA004822"
	},
	{
		"test": "SA004823"
	},
	{
		"test": "SA004824"
	},
	{
		"test": "SA004826"
	},
	{
		"test": "SA004827"
	},
	{
		"test": "SA004834"
	},
	{
		"test": "SA004836"
	},
	{
		"test": "SA004841"
	},
	{
		"test": "SA004842"
	},
	{
		"test": "SA004843"
	},
	{
		"test": "SA004844"
	},
	{
		"test": "SA004885"
	},
	{
		"test": "SA004891"
	},
	{
		"test": "SA004899"
	},
	{
		"test": "SA004901"
	},
	{
		"test": "SA004948"
	},
	{
		"test": "SA004965"
	},
	{
		"test": "SA004989"
	},
	{
		"test": "SA005004"
	},
	{
		"test": "SA005008"
	},
	{
		"test": "SA005035"
	},
	{
		"test": "SA005037"
	},
	{
		"test": "SA005042"
	},
	{
		"test": "SA005049"
	},
	{
		"test": "SA005051"
	},
	{
		"test": "SA005057"
	},
	{
		"test": "SA005063"
	},
	{
		"test": "SA005066"
	},
	{
		"test": "SA005073"
	},
	{
		"test": "SA005077"
	},
	{
		"test": "SA005192"
	},
	{
		"test": "SA005219"
	},
	{
		"test": "SA005238"
	},
	{
		"test": "SA005240"
	},
	{
		"test": "SA005249"
	},
	{
		"test": "SA005253"
	},
	{
		"test": "SA005305"
	},
	{
		"test": "SA005318"
	},
	{
		"test": "SA005325"
	},
	{
		"test": "SA005406"
	},
	{
		"test": "SA005408"
	},
	{
		"test": "SA005409"
	},
	{
		"test": "SA005415"
	},
	{
		"test": "SA005456"
	},
	{
		"test": "SA005481"
	},
	{
		"test": "SA005487"
	},
	{
		"test": "SA005488"
	},
	{
		"test": "SA005489"
	},
	{
		"test": "SA005490"
	},
	{
		"test": "SA005493"
	},
	{
		"test": "SA005494"
	},
	{
		"test": "SA005501"
	},
	{
		"test": "SA005514"
	},
	{
		"test": "SA005516"
	},
	{
		"test": "SA005518"
	},
	{
		"test": "SA005531"
	},
	{
		"test": "SA005540"
	},
	{
		"test": "SA005608"
	},
	{
		"test": "SA005617"
	},
	{
		"test": "SA005634"
	},
	{
		"test": "SA005672"
	},
	{
		"test": "SA005675"
	},
	{
		"test": "SA005680"
	},
	{
		"test": "SA005681"
	},
	{
		"test": "SA005706"
	},
	{
		"test": "SA005721"
	},
	{
		"test": "SA005740"
	},
	{
		"test": "SA005742"
	},
	{
		"test": "SA005748"
	},
	{
		"test": "SA005756"
	},
	{
		"test": "SA005757"
	},
	{
		"test": "SA005758"
	},
	{
		"test": "SA005764"
	},
	{
		"test": "SA005765"
	},
	{
		"test": "SA005766"
	},
	{
		"test": "SA005778"
	},
	{
		"test": "SA005803"
	},
	{
		"test": "SA005839"
	},
	{
		"test": "SA005843"
	},
	{
		"test": "SA005851"
	},
	{
		"test": "SA005852"
	},
	{
		"test": "SA005857"
	},
	{
		"test": "SA005869"
	},
	{
		"test": "SA005871"
	},
	{
		"test": "SA005891"
	},
	{
		"test": "SA005900"
	},
	{
		"test": "SA005910"
	},
	{
		"test": "SA005917"
	},
	{
		"test": "SA005924"
	},
	{
		"test": "SA005960"
	},
	{
		"test": "SA005992"
	},
	{
		"test": "SA006011"
	},
	{
		"test": "SA006017"
	},
	{
		"test": "SA006044"
	},
	{
		"test": "SA006051"
	},
	{
		"test": "SA006052"
	},
	{
		"test": "SA006055"
	},
	{
		"test": "SA006102"
	},
	{
		"test": "SA006115"
	},
	{
		"test": "SA006159"
	},
	{
		"test": "SA006228"
	},
	{
		"test": "SA006246"
	},
	{
		"test": "SA006252"
	},
	{
		"test": "SA006253"
	},
	{
		"test": "SA006254"
	},
	{
		"test": "SA006324"
	},
	{
		"test": "SA006326"
	},
	{
		"test": "SA006338"
	},
	{
		"test": "SA006342"
	},
	{
		"test": "SA006356"
	},
	{
		"test": "SA006357"
	},
	{
		"test": "SA006365"
	},
	{
		"test": "SA006381"
	},
	{
		"test": "SA006383"
	},
	{
		"test": "SA006473"
	},
	{
		"test": "SA006500"
	},
	{
		"test": "SA006565"
	},
	{
		"test": "SA006574"
	},
	{
		"test": "SA006583"
	},
	{
		"test": "SA006614"
	},
	{
		"test": "SA006641"
	},
	{
		"test": "SA006642"
	},
	{
		"test": "SA006644"
	},
	{
		"test": "SA006698"
	},
	{
		"test": "SA006703"
	},
	{
		"test": "SA006710"
	},
	{
		"test": "SA006721"
	},
	{
		"test": "SA006722"
	},
	{
		"test": "SA006727"
	},
	{
		"test": "SA006731"
	},
	{
		"test": "SA006733"
	},
	{
		"test": "SA006736"
	},
	{
		"test": "SA006738"
	},
	{
		"test": "SA006747"
	},
	{
		"test": "SA006770"
	},
	{
		"test": "SA006782"
	},
	{
		"test": "SA006787"
	},
	{
		"test": "SA006822"
	},
	{
		"test": "SA006877"
	},
	{
		"test": "SA006891"
	},
	{
		"test": "SA006929"
	},
	{
		"test": "SA006931"
	},
	{
		"test": "SA006955"
	},
	{
		"test": "SA007027"
	},
	{
		"test": "SA007065"
	},
	{
		"test": "SA007082"
	},
	{
		"test": "SA007101"
	},
	{
		"test": "SA007109"
	},
	{
		"test": "SA007112"
	},
	{
		"test": "SA007195"
	},
	{
		"test": "SA007287"
	},
	{
		"test": "SA007294"
	},
	{
		"test": "SA007307"
	},
	{
		"test": "SA007465"
	},
	{
		"test": "SA007467"
	},
	{
		"test": "SA007478"
	},
	{
		"test": "SA007480"
	},
	{
		"test": "SA007493"
	},
	{
		"test": "SA007496"
	},
	{
		"test": "SA007515"
	},
	{
		"test": "SA007516"
	},
	{
		"test": "SA007519"
	},
	{
		"test": "SA007521"
	},
	{
		"test": "SA007538"
	},
	{
		"test": "SA007563"
	},
	{
		"test": "SA007565"
	},
	{
		"test": "SA007573"
	},
	{
		"test": "SA007587"
	},
	{
		"test": "SA007635"
	},
	{
		"test": "SA007667"
	},
	{
		"test": "SA007712"
	},
	{
		"test": "SA007728"
	},
	{
		"test": "SA007745"
	},
	{
		"test": "SA007746"
	},
	{
		"test": "SA007757"
	},
	{
		"test": "SA007758"
	},
	{
		"test": "SA007764"
	},
	{
		"test": ""
	}
]

function Test(){
	var list = []
	data.forEach(i =>{
		list.push(i.test);
	})

	fs.writeFileSync('datkham',JSON.stringify(list))
}

Test();