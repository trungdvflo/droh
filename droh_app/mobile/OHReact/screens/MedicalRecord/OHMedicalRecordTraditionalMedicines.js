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
    TextInput,
    Modal,
    SafeAreaView,
    RefreshControl
} from 'react-native';
var OHView = require("../../component/OHView");
var OHNullScreen = require('../../component/OHNullScreen');
import OHLoading from '../../component/OHLoading'; 
var OHConfig = require('../../controls/OHConfig');

var widthScreen = Dimensions.get('window').width;
var heightScreen = Dimensions.get('window').height;

export default class OHMedicalRecordTraditionalMedicines extends PureComponent {
    constructor(props){
        super(props);
        this.state = {
            paymentData: null,
            isLoading: true,
            isShowCategory: false,
            cateID : 0,
            cateName: 'Bệnh án ngoại trú TQ - 23/09'
        }
    }

    static getDerivedStateFromProps(props, state) {
        console.log("getDerivedStateFromProps")
        if (props.paymentData !== state.paymentData) {
            return {
                isLoading: props.isLoading,
                paymentData: props.paymentData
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

    renderCategoryItem(data) {
        let {typeId} = data;
        return (
            <View key={'tp' + typeId} style={{ flexDirection: 'column', width: widthScreen, backgroundColor: 'white' }}>
                <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderColor: OHConfig.borderColor }} onPress={() => this.onPressCategoryItem(data)}>
                    {/* <Image style={{ width: 30, height: 30, resizeMode: 'cover', tintColor: OHConfig.OHColor }} source={{ uri: ((data && data.icon) ? data.icon : "") }} /> */}
                    <Text numberOfLines={1} style={{ flex: 1, marginHorizontal: 10, color: OHConfig.textColor, fontSize: 16 }}>{data.typeName}</Text>
                    {
                        (this.state.cateID === data.typeId) ? (
                            <Image style={{ width: 20, height: 20, tintColor: OHConfig.OHColor }} source={require('../../image/promotion/ic_tick.png')} />
                        ) : null
                    }
                </TouchableOpacity>
            </View>
        );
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
            <ScrollView style={styles.container} refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Không kết nối được với hệ thống. Vui lòng thử lại.'} />
            </ScrollView>
        );
    }
    renderMedicine(){
        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'THUỐC'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Eferalhgan'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{"500mg"}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Panadol'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'500mg'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Neautosjd'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'500mg'}</Text>
                    </View>
                </View>
            </View>
        )
    }
    renderMedicalExamination(){
        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'KHÁM BỆNH'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Mạch:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{"78 lần/phút"}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Huyết áp:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'12/8 mmHg'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Nhiệt độ:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'37 *C'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Cân nặng:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'60 kg'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Chiều cao:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'170cm'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Nhịp thở:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'18 lần/phút'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Toàn thân:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'tịnh'}</Text>
                    </View>
                </View>
            </View>
        )
    }
    rendertAgencies(){
        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'CÁC CƠ QUAN'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Tim mạch:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{"Bình thường"}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Mô tả triệu chứng'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Hô hấp:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'Bình thường'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Mô tả triệu chứng'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Tiêu hoá:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'Bình thường'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Mô tả triệu chứng'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Thần kinh:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'Bình thường'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Mô tả triệu chứng'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Cơ quan khác:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'Bình thường'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Mô tả triệu chứng'}</Text>
                    </View>
                </View>
            </View>
        )
    }
    renderDiagnostic(){
        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'THÔNG TIN CHẨN ĐOÁN BAN ĐẦU'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Chẩn đoán sơ bộ:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{"NSV"}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Điều trị ngoại trú:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{"từ ngày 20/09/2019 đến 23/09/2019"}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Đã xử lý(thuốc, chăm sóc):'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{"chưa"}</Text>
                    </View>
                </View>
            </View>
        )
    }
    renderSummary(){
        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'TỔNG KẾT BỆNH ÁN'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'1. CHẨN ĐOÁN BỆNH KHI RA VIỆN'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Bệnh chính*: B33 - Bệnh nhiễm virus khác, chưa có...'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'2. CÁC XN ĐỀ NGHỊ - XỬ TRÍ'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Các XN đề nghị: Đề nghị uống thuốc'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Xử trí: Uống thuốc theo toa'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'3. TÓM TẮT BỆNH ÁN'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Bệnh lý lâm sàng: Abc'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Kết quả XN CLS: Abc'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Phương pháp điều trị: Abc'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Tình trạng ra viện: Abc'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Hướng điều trị: Abc'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'4. THÔNG TIN TỔNG HỢP'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'X-Quang: 0'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'CT Scanner: 0'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Siêu âm: 0'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Xét nghiệm: 0'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Khác - Tên loại: 0'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Khác - Số tờ: 0'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Toàn bộ hồ sơ: 0'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Người giao hồ sơ: Abc'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Người nhận hồ sơ: Abc'}</Text>
                    </View>
                </View>
            </View>
        )
    }

    renderInfo(){
        return (
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'THÔNG TIN'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'ICD chính:'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'B33 - Bệnh nhiễm virus khác, chưa phân loại'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'ICD kèm theo:'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'B34 - Bệnh sốt'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Chẩn đoán:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'Bệnh sốt'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Bác sĩ:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'Nguyễn Kiều Giang'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Số thang:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{'5'}</Text>
                    </View>
                </View>
            </View>
        )
    }

    renderMain() {
        return (
            <ScrollView style={styles.containerRoot}>
                {this.renderInfo()}
                {this.renderSurgery()}
            </ScrollView>
        );
    }

    renderCategory() {
        let dataCate = [
            {typeName: 'Bệnh án ngoại trú TQ - 23/09', typeId: 0},
            {typeName: 'Bệnh án ngoại trú mắt - 23/09', typeId: 1},
            {typeName: 'Bệnh án ngoại trú RHM - 23/09', typeId: 2},
            {typeName: 'Bệnh án ngoại trú TMH - 23/09', typeId: 3}
        ];
        let view = [];
        if (dataCate && dataCate.length > 0) {
            for (var i in dataCate) {
                view.push(this.renderCategoryItem(dataCate[i]));
            }
        }
        return (
            <ScrollView style={{ flex: 1 }}>
                {view}
            </ScrollView>
        );
    }

    onPressOpenCategory(){
        this.setState({isShowCategory: true});
    }

    onPressCategoryItem(data) {
        this.setState({
            cateID: data.typeId,
            cateName: data.typeName,
            isShowCategory: false
        }, () => {
            //this.pageCount = 1;
            //this.sendMsgToBackendPromotion();
        });
    }

    recordOfPatient(){
        return(
            <View style={{ backgroundColor:'white', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, paddingHorizontal: 20, borderColor: OHConfig.borderColor, borderBottomWidth: StyleSheet.hairlineWidth }}>
                <Text style={styles.name}>Bệnh án của BN</Text>
                {/* <TextInput
                    style={{ flex: 1, height: 40, paddingHorizontal: 10, borderColor: OHConfig.borderColor, borderWidth: 1, color: 'black' }}
                    underlineColorAndroid={'transparent'}
                    maxLength={100}
                    placeholder={'Nhập mã bệnh nhân'}
                    onChangeText={(t) => {}}
                    value={'TextPC'}
                /> */}
                <TouchableOpacity style={{ flex: 1, height: 40, flexDirection: 'row', borderColor: OHConfig.borderColor, borderWidth: 1, paddingHorizontal: 10, alignItems: 'center' }} onPress={() => this.onPressOpenCategory()}>
                    <View style={{ flex: 1, flexDirection: 'column' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{this.state.cateName}</Text>
                    </View>
                    <Image style={{ width: 16, height: 16, tintColor: OHConfig.textColor }} source={require('../../image/promotion/ic_down_arrow.png')} />
                </TouchableOpacity>
            </View>
        )
    }

    renderModalCategory() {
        return (
            <Modal
                animationType="slide"
                transparent={true}
                visible={this.state.isShowCategory}
                onRequestClose={() => { }}>
                <SafeAreaView style={styles.container}>
                    <View style={{ flex: 1, flexDirection: 'column', backgroundColor: 'white', borderTopLeftRadius: 10, borderTopRightRadius: 10 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', height: 60, paddingHorizontal: 20, borderBottomWidth: 1, borderColor: OHConfig.borderColor }}>
                            <View style={{ width: 20 }}></View>
                            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                                <Text style={{ fontSize: 20, color: OHConfig.textColor }}>{'Bệnh án của bệnh nhân'}</Text>
                            </View>
                            <TouchableOpacity onPress={() => {
                                this.setState({
                                    isShowCategory: false
                                });
                            }}>
                                <Image style={{ width: 20, height: 20, tintColor: OHConfig.secondTextColor }} source={require('../../image/promotion/ic_delete.png')} />
                            </TouchableOpacity>
                        </View>
                        <View style={{ flex: 1 }}>
                            {this.renderCategory()}
                        </View>
                    </View>
                </SafeAreaView>
            </Modal>
        );
    }

    renderSurgery(){
        return(
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'CHI TIẾT TOA THUỐC'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <ScrollView style={[styles.containerRoot,{height: 200}]}
                        >
                            <View style={{paddingHorizontal: 10, borderColor: OHConfig.borderColor, borderWidth: 1}}>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/2, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'left' }}>{"1. Đăng sâm"}</Text>
                                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'12 gram'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/2, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'left' }}>{"2. Hoàng Kỳ"}</Text>
                                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'12 gram'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/2, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'left' }}>{"3. Đương quy"}</Text>
                                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'16 gram'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/2, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'left' }}>{"3. Đương quy"}</Text>
                                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'16 gram'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/2, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'left' }}>{"3. Đương quy"}</Text>
                                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'16 gram'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/2, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'left' }}>{"3. Đương quy"}</Text>
                                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'16 gram'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/2, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'left' }}>{"3. Đương quy"}</Text>
                                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'16 gram'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/2, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'left' }}>{"3. Đương quy"}</Text>
                                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'16 gram'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/2, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'left' }}>{"3. Đương quy"}</Text>
                                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'16 gram'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/2, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'left' }}>{"3. Đương quy"}</Text>
                                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'16 gram'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/2, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'left' }}>{"3. Đương quy"}</Text>
                                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'16 gram'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/2, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'left' }}>{"3. Đương quy"}</Text>
                                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'16 gram'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/2, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'left' }}>{"3. Đương quy"}</Text>
                                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'16 gram'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/2, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'left' }}>{"3. Đương quy"}</Text>
                                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'16 gram'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/2, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'left' }}>{"3. Đương quy"}</Text>
                                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'16 gram'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/2, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'left' }}>{"3. Đương quy"}</Text>
                                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'16 gram'}</Text>
                                </View>
                            </View>
                        </ScrollView>
                    </View>
                </View>
            </View>
        )
    }

    renderOldService(){
        return(
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'DANH SÁCH DỊCH VỤ HÔM NAY'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <ScrollView style={styles.containerRoot}
                            horizontal = {true}
                        >
                            <View style={{paddingHorizontal: 10, borderColor: OHConfig.borderColor, borderWidth: 1}}>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor }}>{'Mã'}</Text>
                                    <Text style={{ width: widthScreen/3, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'center' }}>{"Tên Dịch vụ"}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Ghi chú'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Loại'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Giá'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'BHYT'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'SL'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor }}>{'KH-BH01'}</Text>
                                    <Text style={{ width: widthScreen/3, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'center' }}>{"Khám bảo hiểm HD trong"}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{''}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Khám'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'70,000'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Đúng tuyến'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'1'}</Text>
                                </View>
                                <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                                <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor }}>{'XN-CTM'}</Text>
                                    <Text style={{ width: widthScreen/3, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'center' }}>{"XN Tổng phân tích tế bào"}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{''}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'XN'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'120,000'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Đúng tuyến'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'1'}</Text>
                                </View>
                            </View>
                        </ScrollView>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'23/09/2019'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{"Tổng cộng: 190,000"}</Text>
                    </View>
                </View>
            </View>
        )
    }

    render() {
        let view = null;
        if (this.state.paymentData != null) {
            view = this.renderMain();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            //view = this.renderEmpty();
        }

        console.log("render_attribution_info");

        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                {/* {this.recordOfPatient()} */}
                {view}
                {this.renderModalCategory()}
            </OHView>
        )    
    }
}

const styles = StyleSheet.create({
    containerRoot: {
        backgroundColor: 'white'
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
