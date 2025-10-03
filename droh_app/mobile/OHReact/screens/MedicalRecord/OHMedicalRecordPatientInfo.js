import React, { Component, PureComponent } from 'react';
import {
    StyleSheet,
    Dimensions,
    Text,
    View,
    TouchableOpacity,
    ScrollView,
    Animated,
    Image,
    RefreshControl,
    Easing
} from 'react-native';
var OHView = require("../../component/OHView");
var OHNullScreen = require('../../component/OHNullScreen');
import OHLoading from '../../component/OHLoading'; 
var OHConfig = require('../../controls/OHConfig');
var OHModel = require("../../controls/OHModel");

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

export default class OHMedicalRecordPatientInfo extends PureComponent {
    constructor(props){
        super(props);
        this.state = {
            isLoading: true,
            profile: null
        }
    }


    componentDidMount(){
        // setTimeout(()=>{
        //     this.setState({
        //         isLoading: false,
        //         paymentData: [{},{}]
        //     })
        // },9000);
        // const person = {
        //     details: {
        //         name: {
        //             firstName: "Michael",
        //             lastName: "Lampe",
        //             firstTame: 0,
        //         }
        //     },
        //     jobs: [
        //         "Senior Full Stack Web Developer",
        //         "Freelancer"
        //     ]
        // }

        // const personFirstName = person?.details?.name?.firstTame ?? 'stranger';
    }

    static getDerivedStateFromProps(props, state) {
        if (props.profile !== state.profile || props.isLoading !== state.isLoading) {
            return {
                isLoading: props.isLoading,
                profile: props.profile
            };
        }

        // Return null to indicate no change to state.
        return null;
    }

    renderLoading() {
        return (
            <OHLoading type={2} text={'Đang tải dữ liệu ...'} />
        );
    }

    refresh = () => {
        this.props.getProfile();
    }

    renderRefreshControl = () => {
        return (
            <RefreshControl
                style={{ backgroundColor: "transparent" }}
                refreshing={this.state.isLoading}
                onRefresh={this.refresh}
                tintColor="#4d4d4d"
                title={"Cập nhật"}
                titleColor="#4d4d4d"
                colors={["#4d4d4d", "#4d4d4d", "#4d4d4d"]}
                progressBackgroundColor="#ffffff"
            />
        );
    };

    renderEmpty() {
        return (
            <ScrollView 
                refreshControl={this.renderRefreshControl()}
            >
                <OHNullScreen text={'Không tìm thấy dữ liệu. Vui lòng thử lại.'} />
            </ScrollView>
        );
    }
    renderInfo(){
        let {profile} = this.state;
        let patient = profile?.patient;
        let fullname = patient?.name ?? '';
        let patient_code = patient?.patient_code ?? '';
        let birthday = patient?.date_of_birth ?? '';
        let formatBirthDay = OHModel.convertTime(new Date(birthday).getTime(), "dd/MM/YYYY")
        let sex = patient?.gender ?? '';
        let ethnic_vi_name = patient?.ethnic_vi_name ?? '';
        let full_address = patient?.full_address ?? '';
        let workingplace = patient?.workingplace ?? '';
        let owner_phone = patient?.owner_phone ?? '';
        let formatSex = '';
        if(sex == 'female'){
            formatSex = 'Nữ';
        }else if( sex == 'male' ){
            formatSex = 'Nam';
        }

        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'THÔNG TIN'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Họ tên bệnh nhân:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{fullname}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Mã bệnh nhân:'}</Text>
                        <Text style={{ flex: 1, color: 'red', fontSize: 14, textAlign: 'right' }}>{patient_code}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Giới tính:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{formatSex}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Ngày sinh:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{formatBirthDay}</Text>
                    </View>
                    {/* <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Nghề nghiệp:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'IT'}</Text>
                    </View> */}
                    { ethnic_vi_name !== '' ? (
                        <View style={{ flexDirection: 'row', marginTop: 5 }}>
                            <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Dân tộc:'}</Text>
                            <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{ethnic_vi_name}</Text>
                        </View>
                    ) : null}
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Địa chỉ:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{full_address}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Nơi làm việc:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{workingplace}</Text>
                    </View>
                    {/* <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Tên thân nhân:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'Trình'}</Text>
                    </View> */}
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Điện thoại bệnh nhân:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{owner_phone}</Text>
                    </View>
                    {/* <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Điện thoại thân nhân:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'0981236234'}</Text>
                    </View> */}
                </View>
            </View>
        )
    }
    
    renderMain() {
        return (
            <ScrollView style={styles.containerRoot}>
                {this.renderInfo()}
            </ScrollView>
        );
    }
    renderPatient() {
        let {profile} = this.state;
        let fullname = profile?.patient?.name ?? '';
        let patient_code = profile?.his_profile?.patient_code ?? '';
        let birthday = profile?.birthday ?? '';
        let formatBirthDay = OHModel.convertTime(new Date(birthday).getTime(), "dd/MM/YYYY")
        let sex = profile?.sex ?? '';
        let formatSex = '';
        if(sex == 'female'){
            formatSex = 'Nữ';
        }else if( sex == 'male' ){
            formatSex = 'Nam';
        }
        return (
            <View style={styles.containerHead}>
                <View style={styles.itemHead}>
                    <Text style={styles.name}>{'Tên bệnh nhân: '}</Text>
                    <Text style={styles.value}>{fullname}</Text>
                </View>
                <View style={styles.itemHead}>
                    <Text style={styles.name}>{'Mã bệnh nhân: '}</Text>
                    <Text style={styles.value}>{patient_code}</Text>
                </View>
                <View style={styles.itemHead}>
                    <Text style={styles.name}>{'Ngày sinh: '}</Text>
                    <Text style={styles.value}>{formatBirthDay}</Text>
                </View>
                <View style={styles.itemHead}>
                    <Text style={styles.name}>{'Giới tính:'}</Text>
                    <Text style={[styles.value, { color: OHConfig.textColor }]}>{"Nam"}</Text>
                </View>
                {/* <View style={styles.itemHead}>
                    <Text style={styles.name}>{'Tổng chi phí khám ngoại trú:'}</Text>
                    <Text style={[styles.value, { color: OHConfig.textColor }]}>{"4,160,000"}</Text>
                </View>
                <View style={styles.itemHead}>
                    <Text style={styles.name}>{'Tổng chi phí điều trị nội trú:'}</Text>
                    <Text style={[styles.value, { color: OHConfig.textColor }]}>{"14,390,000"}</Text>
                </View>
                <View style={styles.itemHead}>
                    <Text style={styles.name}>{'Tổng BHYT thanh toán:'}</Text>
                    <Text style={[styles.value, { color: OHConfig.textColor }]}>{"14,390,000"}</Text>
                </View> */}
            </View>
        );
    }
    render() {
        let view = null;
        if (this.state.profile != null) {
            view = this.renderMain();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }

        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                {view}
            </OHView>
        )    
    }
}

const styles = StyleSheet.create({
    containerRoot: {
        backgroundColor: 'white',
    },
    container: {
        flex: 1,
        backgroundColor: "white",
        justifyContent: 'center',
        alignItems: 'center'
    },
    containerHead: {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'white',
        paddingBottom: 10
    },
    containerItem: {
        width: widthScreen,
        paddingHorizontal: OHConfig.marginHorizontalApp,
        backgroundColor: 'white',
        paddingVertical: 10
    },
    titleItem: {
        marginHorizontal: OHConfig.marginHorizontalApp,
        marginVertical: 10,
        color: '#7f7f7f',
        fontSize: 14
    },
    titleHead: {
        color: OHConfig.textColor,
        margin: 20,
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        fontSize: 18
    },
    name: {
        color: OHConfig.secondTextColor,
        fontSize: 14,
        marginRight: 10
    },
    value: {
        flex: 1,
        color: OHConfig.textColor,
        fontSize: 14,
        textAlign: 'right'
    },
    itemHead: {
        width: widthScreen - (OHConfig.marginHorizontalApp * 2),
        marginHorizontal: OHConfig.marginHorizontalApp,
        marginVertical: 5,
        flexDirection: 'row'
    },
    containerDetail: {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 10
    },
    itemDetail: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginVertical: 5
    },
    itemButton: {
        marginVertical: 10,
        marginBottom: 50,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center'
    },
    button: {
        width: 25,
        height: 25,
        margin: 5,
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        resizeMode: 'cover'
    },
    containerButton: {
        height: 50,
        backgroundColor: 'white',
        borderWidth: 1,
        paddingHorizontal: 10,
        borderColor: OHConfig.secondTextColor,
        borderRadius: 5,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center'
    }
});
