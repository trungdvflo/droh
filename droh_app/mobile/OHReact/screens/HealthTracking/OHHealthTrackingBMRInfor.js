import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    Image,
    ScrollView
} from 'react-native';

import Icon from 'react-native-vector-icons/Ionicons';

const { width, height } = Dimensions.get('window');
var OHConfig = require('../../controls/OHConfig');
var OHModel = require('../../controls/OHModel');

export default class OHHealthTrackingBMRInfor extends Component {

    constructor(props) {
        super(props);

        this.type = 'bmi';
    }

    componentWillMount() {
        this.type = this.props.parameters.type;
    }

    componentDidMount() {

    }

    componentWillUnmount() {

    }

    renderInfoBMI = () => {
        return (
            <View style={styles.container}>
                <Text style={styles.textHeader}>{'Chỉ số BMI'}</Text>
                <Text style={styles.textContent}>
                    {'- Chỉ số BMI là một công thức tính toán để xem là bạn mập hay ốm, đây là chỉ số được sử dụng phổ biến nhất thế giới. Từ các số liệu nó tính toán được, bạn sẽ biết mình có đang thừa cân, hay đang "ốm đói" hoặc mình là người có body chuẩn hay chưa.'}
                </Text>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Image style={{ width: 280, height: 189, marginVertical: 5 }} source={require('../../image/healthtracking/bmi_cal.png')} />
                </View>
                <Text style={styles.textContent}>
                    {'- Tuy nhiên, với sự đa dạng về hình thể như ngày nay, cũng như là khối lượng xương và cơ bắp khiến cơ BMI không phải là chỉ số duy nhất để tính toán việc thừa cân hay thiếu cân nữa. Ngày nay, BMI thường được sử dụng để tính toán thừa cân hay không nhiều hơn là thiếu cân.'}
                </Text>
                <Text style={styles.textHeader}>{'1. Cách tính BMI như thế nào?'}</Text>
                <Text style={styles.textContent}>
                    {'- Điểm chỉ số khối của cơ thể (Về sau xin viết tắt là BMI nhé) thường trong khoảng từ 15 đến 60. Tuy nhiên theo WHO thì chỉ số trong 18.5 đến 25.5 là lý tưởng nhất. Hãy cùng xem các tiêu chuẩn dưới đây để biết bạn đang nằm trong nhóm nào nhé.'}
                </Text>
                <Text style={styles.textHeader}>{'2. Thống kê cho người trên 20 tuổi'}</Text>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Image style={{ width: 280, height: 373, marginVertical: 5 }} source={require('../../image/healthtracking/bmi_old.png')} />
                </View>
                <Text style={styles.textContent}>
                    {'- Nhóm thiếu cân, BMI dưới 18.5: Bạn nên xem lại chế độ ăn uống, hoặc siêng ăn lên một chút nhé.'}
                </Text>
                <Text style={styles.textContent}>
                    {'- Nhóm bình thường có chỉ số từ 18.5 đến 24.9: Hãy tiếp tục duy trì nhé.'}
                </Text>
                <Text style={styles.textContent}>
                    {'- Nhóm thừa cân, BMI từ 25 đến 29.9: Bạn đang thừa cân rồi đấy, ăn uống ít lại và luyện tập thêm nhiều hơn nữa nhé. Hãy tập các bài gym ở DrFitness để mau lấy lại vóc dáng nhé.'}
                </Text>
                <Text style={styles.textContent}>
                    {'- Nhóm béo phì,  BMI trên 30: Nếu bạn đang trong nhóm này thì cũng khá nguy hiểm đấy, cơ thể của bạn đang phải chịu những áp lực rất lớn, và các mô mỡ đang chèn ép vào các cơ quan nội tạng cũng như là các cơ xương. Thâm chí có người quá mập không thể di chuyển để sinh hoạt bình thường được.'}
                </Text>
                <Text style={styles.textHeader}>{'3. Thống kê cho người dưới 20 tuổi'}</Text>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Image style={{ width: 280, height: 228, marginVertical: 5 }} source={require('../../image/healthtracking/bmi_child.png')} />
                </View>
                <Text style={styles.textContent}>
                    {'- Với các em nằm trong khu vực 5th thì được gọi là thiếu cân, cần bổ sung dinh dưỡng cho các em thêm.'}
                </Text>
                <Text style={styles.textContent}>
                    {'- Với các em nằm trong khoảng từ 5 – 85 thì các em đó có cân nặng bình thường..'}
                </Text>
                <Text style={styles.textContent}>
                    {'- Với các em từ 86 trở lên thì nguy cơ béo phì.'}
                </Text>
                <Text style={styles.textContent}>
                    {'- Các em trên 95 thì bị gọi là béo phì, cần có kế hoạch giảm cân cho các em ngay.'}
                </Text>
                <Text style={styles.textHeader}>{'4. Ưu điểm và nhược điểm của chỉ số BMI là gì?'}</Text>
                <Text style={styles.textContent}>
                    {'- Ưu điểm: BMI là công cụ tính toán nhanh và khá chính xác về tình trạng cân nặng của cơ thể, giúp bạn theo dõi cân nặng của mình dễ dàng hơn.'}
                </Text>
                <Text style={styles.textContent}>
                    {'- Nhược điểm: BMI không thể tính toán được lượng mỡ trong cơ thể của bạn, và điều này khiến nguy cơ tiềm ẩn các vấn đề liên quan tới sức khỏe trong tương lai.'}
                </Text>
            </View>
        );
    }

    renderInfoBMR = () => {
        return (
            <View style={styles.container}>
                <Text style={styles.textHeader}>{'Chỉ số BMR'}</Text>
                <Text style={styles.textContent}>
                    {'- BMR là từ viết tắt của Basal Metabolic Rate có nghĩa là tỉ lệ trao đổi chất cơ bản. Đây là lượng calo mà cơ thể cần  để duy trì các chức năng sống của cơ thể như thở, tuẩn hoàn máu và nhiệt độ cơ thể...'}
                </Text>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Image style={{ width: 280, height: 90, marginVertical: 5 }} source={require('../../image/healthtracking/bmr.jpg')} />
                </View>
                <Text style={styles.textContent}>
                    {'- BMR cũng ảnh hưởng đến tỉ lệ đốt cháy calo để giúp tăng cân hoặc giảm cân. Số BMR của bạn sẽ chiếm 60-70% tổng lượng calo bạn đốt cháy mỗi ngày, nó tùy thuộc vào 1 số yếu tố khác và cường độ vận động của các bạn.'}
                </Text>
                <Text style={styles.textHeader}>{'1. Công thức tính BMR'}</Text>
                <Text style={styles.textContent}>
                    {'- Nam: [ (13.397 x Trọng lượng kg) + (4.799 x Chiều cao cm) - (5.677 x Tuổi năm) + 88.362 ]'}
                </Text>
                <Text style={styles.textContent}>
                    {'- Nữ  : [ (9.247 x Trọng lượng kg) + (3.098 x Chiều cao cm) - (4.330 x Tuổi năm) + 447.593 ]'}
                </Text>
                <Text style={styles.textHeader}>{'2. Các yếu tố ảnh hưởng đến BMR'}</Text>
                <Text style={styles.textHeader_1}>{'2.1 Thành Phần Cơ Thể'}</Text>
                <Text style={styles.textContent}>
                    {'- Nếu cơ thể bạn có nhiều cơ bắp hơn thì bạn sẽ đốt nhiều calo hơn ngay cả lúc bạn nghỉ ngơi. Cơ bắp đốt calo gấp 3-5 lần so với chất béo.'}
                </Text>
                <Text style={styles.textHeader_1}>{'2.2 Tuổi Tác'}</Text>
                <Text style={styles.textContent}>
                    {'- Tỉ lệ trao đổi chất lớn nhất khi cơ thể bạn đang phát triển. Và sau tuổi 40 tỉ lệ này sẽ giảm 2%-5% sau mỗi thập kỉ do lượng cơ bắp của bạn giảm đi và lượng mỡ tăng lên.'}
                </Text>
                <Text style={styles.textHeader_1}>{'2.3 Cân Nặng'}</Text>
                <Text style={styles.textContent}>
                    {'- Bạn càng nặng cân bạn càng cần nhiều calo. Đây là lý do bạn sẽ giảm cân nhanh khi bạn mới ăn kiêng, nhưng sau đó tốc độ này giảm lại. Bạn cang nhẹ thì càng tiêu thụ ít calo.'}
                </Text>
                <Text style={styles.textHeader_1}>{'2.4 Giới Tính'}</Text>
                <Text style={styles.textContent}>
                    {'- Phụ nữ sẽ có tỉ lệ trao đổi chất ít hơn năm giới từ 5%-10% khi cùng cân nặng và chiều cao. Nam giới sẽ đốt nhiều năng lượng hơn trong lúc họ nghỉ ngơi vì họ có nhiều cơ bắp hơn phụ nữ.'}
                </Text>
                <Text style={styles.textHeader_1}>{'2.5 Tuyến Nội Tiết'}</Text>
                <Text style={styles.textContent}>
                    {'- Hormon của tuyến giáp cũng ảnh hưởng đến tỉ lệ trao đổi chất (giảm 30%-50% hoặc tăng lên gấp đôi). BMR của phụ nữ cũng giao động trong chu kỳ kinh nguyệt, trung bình chênh lệch 359 calo tại thời điểm cao và thấp nhất. Phụ nữ có thai sẽ tăng tỉ lệ trao đổi chất.'}
                </Text>
                <Text style={styles.textContent}>
                    {'- Khi bạn ăn kiêng khắc nghiệt (dưới 1000 calo chẳng hạn) thì cũng sẽ làm cho tỉ lệ trao đổi chất của bạn giảm xuống (có thể đến 50%) để bảo tồn năng lượng, duy trì sự sống.'}
                </Text>
                <Text style={styles.textContent}>
                    {'- Khi ngủ sự trao đổi chất sẽ giảm đi khoảng 10% so với lúc thức, khi cơ thể bị sốt thì trao đổi chất tăng lên 7% khi cơ thể tăng lên 1 độ. Cơ bắp được thư giảm nhiều thì cũng làm giảm quá trình trao đổi chất. Căng thẳng tinh thần cũng làm tăng trao đổi chất. Mất ngủ sẽ làm giảm quá trình trao đổi chất và tăng tích lũy chất béo.'}
                </Text>
            </View>
        );
    }

    render() {
        return (
            <ScrollView style={{ flex: 1, width: width }}>
                {
                    (this.type == 'bmi') ? (
                        this.renderInfoBMI()
                    ) : (
                            this.renderInfoBMR()
                        )
                }
            </ScrollView>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        padding: 20,
        backgroundColor: 'white'
    },
    textHeader: {
        fontSize: 18,
        color: OHConfig.OHColor,
        marginTop: 20
    },
    textHeader_1: {
        fontSize: 16,
        color: OHConfig.OHColor,
        marginTop: 20
    },
    textContent: {
        fontSize: 16,
        color: OHConfig.textColor,
        marginTop: 10
    }
});