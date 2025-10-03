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

export default class OHMedicalRecordOutMedication extends PureComponent {
    constructor(props){
        super(props);
        this.state = {
            isLoading: true,
            prescription: null,
        }
        this.refresh = this.refresh.bind(this);
    }

    static getDerivedStateFromProps(props, state) {
        if (props.prescription !== state.prescription || props.isLoading !== state.isLoading) {
            return {
                isLoading: props.isLoading,
                prescription: props.prescription
            };
        }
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

    refresh(){
        this.props.getListPrescription();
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
            <ScrollView refreshControl={this.renderRefreshControl()}>
                <OHNullScreen text={'Không tìm thấy dữ liệu!. Vui lòng thử lại.'} />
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
        let prescription = this.state?.prescription?.[0];
        let primary_icd10 = prescription?.primary_icd10 ?? '';
        let diagnosis = prescription?.diagnosis ?? '';
        let doctor_name = prescription?.doctor_name ?? '';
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
                        <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{primary_icd10}</Text>
                    </View>
                    {/* <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'ICD kèm theo:'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row' }}>
                        <Text style={{ fontSize: 14, color: OHConfig.textColor }}>{'B34 - Bệnh sốt'}</Text>
                    </View> */}
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Chẩn đoán:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{diagnosis}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ fontSize: 14, color: OHConfig.secondTextColor }}>{'Bác sĩ:'}</Text>
                        <Text style={{ flex: 1, color: OHConfig.textColor, fontSize: 14, textAlign: 'right' }}>{doctor_name}</Text>
                    </View>
                </View>
            </View>
        )
    }

    renderDrug = () => {
        // let item = this.state.prescription;
        // if (item == null) {
        //     return null;
        // }
        
        // let presList = item.pres_list ? item.pres_list : [];
        let presList = this.state.prescription;
        let lengthPresList = presList.length;

        // pres
        let presView = [];
        for (let i = 0; i < presList.length; i++) {
            let temp = presList[i];
            console.log("renderDrug__",temp);
            let diagnosis = temp.diagnosis ? temp.diagnosis : '';
            let note = temp.note ? temp.note : '';
            let doctor = temp.doctor_name ? temp.doctor_name : '';

            let icd10PrimaryText = temp?.primary_icd10 ?? '';
            let second_icd10 = temp?.second_icd10 ?? '';
            let third_icd10 = temp?.third_icd10 ?? '';
            let fourth_icd10 = temp?.fourth_icd10 ?? '';

            let drugList = temp?.drugs ?? [];
            let drugView = [];
            for (let j = 0; j < drugList.length; j++) {
                let temp3 = drugList[j];
                let drug = temp3?.drug;
                let proprietary_name = drug?.proprietary_name ?? '';
                let original_name = drug?.original_name ?? '';
                let total_quantity = temp3?.total_quantity ?? '';
                let unit = temp3?.unit ?? '';
                let usage = temp3?.usage ?? '';
                let how_use = temp3?.how_use;
                let morning = how_use?.morning?.quantity ?? '';
                let afternoon = how_use?.afternoon?.quantity ?? '';
                let evening = how_use?.evening?.quantity ?? '';
                let night = how_use?.night?.quantity ?? '';
                let noteDrug = temp3?.note ?? '';

                drugView.push(
                    <View style={{ flexDirection: 'column', marginHorizontal: 5, marginTop: 10 }}>
                        <View style={{ flexDirection: 'row' }}>
                            <Text style={{ minWidth: 20, fontSize: 12, color: OHConfig.textColor }}>{(j + 1) + ')'}</Text>
                            <View style={{ flex: 1, flexDirection: 'row', paddingBottom: 2, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}>
                                <Text style={{ flex: 1, fontSize: 12, fontWeight: 'bold', color: OHConfig.textColor }}>{proprietary_name + " ( " + original_name + " )"}</Text>
                                <Text style={{ fontSize: 12, fontWeight: 'bold', color: OHConfig.textColor }}>{total_quantity + ' ' + unit}</Text>
                            </View>
                        </View>
                        <View style={{ flexDirection: 'row', marginLeft: 20, marginTop: 2 }}>
                            <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap' }}>
                                <Text style={{ marginRight: 5, color: OHConfig.textColor, fontSize: 12 }}>
                                    {usage}
                                </Text>
                                {
                                    (morning) ? (
                                        <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                                            {"Sáng: "}
                                            <Text style={{ color: OHConfig.colorConfirm, fontSize: 12, fontWeight: 'bold' }}>{morning + ' '}</Text>
                                        </Text>
                                    ) : null
                                }
                                {
                                    (afternoon) ? (
                                        <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                                            {"Trưa: "}
                                            <Text style={{ color: OHConfig.colorConfirm, fontSize: 12, fontWeight: 'bold' }}>{afternoon + ' '}</Text>
                                        </Text>
                                    ) : null
                                }
                                {
                                    (evening) ? (
                                        <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                                            {"Chiều: "}
                                            <Text style={{ color: OHConfig.colorConfirm, fontSize: 12, fontWeight: 'bold' }}>{evening + ' '}</Text>
                                        </Text>
                                    ) : null
                                }
                                {
                                    (night) ? (
                                        <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                                            {"Tối: "}
                                            <Text style={{ color: OHConfig.colorConfirm, fontSize: 12, fontWeight: 'bold' }}>{night + ' '}</Text>
                                        </Text>
                                    ) : null
                                }
                            </View>
                        </View>
                        {
                            noteDrug !== '' ? (
                                <Text style={{ flex: 1, marginLeft: 20, color: OHConfig.colorConfirm, fontSize: 12 }}>
                                    {noteDrug}
                                </Text>
                            ) : null
                        }
                    </View>
                );
            }

            presView.push(
                <View style={{ flexDirection: 'column', paddingHorizontal: 10, backgroundColor: 'white', borderColor: OHConfig.backgroundColor, borderBottomWidth: lengthPresList > 1 ? 20 : 0 }}>
                    <View style={{ height: 10 }}></View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'ICD chính:'}</Text>
                        <Text style={{ flex: 1, fontSize: 12, color: OHConfig.textColor }}>{icd10PrimaryText}</Text>
                    </View>
                    {
                        second_icd10 ? (
                            <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'ICD kèm theo:'}</Text>
                                <Text style={{ flex: 1, fontSize: 12, color: OHConfig.textColor }}>{second_icd10}</Text>
                            </View>
                        ) : null
                    }
                    {
                        third_icd10 ? (
                            <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'ICD kèm theo:'}</Text>
                                <Text style={{ flex: 1, fontSize: 12, color: OHConfig.textColor }}>{third_icd10}</Text>
                            </View>
                        ) : null
                    }
                    {
                        fourth_icd10 ? (
                            <View style={{ flexDirection: 'row', marginTop: 5 }}>
                                <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'ICD kèm theo:'}</Text>
                                <Text style={{ flex: 1, fontSize: 12, color: OHConfig.textColor }}>{fourth_icd10}</Text>
                            </View>
                        ) : null
                    }
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'Chẩn đoán:'}</Text>
                        <Text style={{ flex: 1, fontSize: 12, fontWeight: 'bold', color: OHConfig.textColor }}>{diagnosis}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'Dặn dò:'}</Text>
                        <Text style={{ flex: 1, fontSize: 12, fontWeight: 'bold', color: OHConfig.colorConfirm }}>{note}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', marginTop: 5 }}>
                        <Text style={{ width: 90, fontSize: 12, color: OHConfig.secondTextColor }}>{'Bác sĩ:'}</Text>
                        <Text style={{ fontSize: 12, fontWeight: 'bold', color: OHConfig.textColor }}>{doctor}</Text>
                    </View>
                    {
                        (drugView.length > 0) ? (
                            <View style={{ flexDirection: 'column', marginTop: 10, paddingBottom: 10, borderColor: OHConfig.borderColor, borderWidth: 1 }}>
                                {drugView}
                            </View>
                        ) : null
                    }
                    <View style={{ height: 30 }}></View>
                </View>
            );
        }

        return (
            <View style={{ flex: 1, flexDirection: 'column' }}>
                {
                    (presView.length > 0) ? (
                        <View style={{ flexDirection: 'column', backgroundColor: OHConfig.backgroundColor }}>
                            <Text style={{ flex: 1, paddingHorizontal: 20, paddingVertical: 10, fontSize: 14, color: OHConfig.secondTextColor }}>
                                {'DANH SÁCH TOA THUỐC'}
                            </Text>
                            <View style={{ backgroundColor: 'white' }}>
                                <Text style={{ fontSize: 16, color: OHConfig.colorRefund, marginHorizontal: 20, marginVertical: 10 }}>
                                    {'Bạn có tổng cộng ' + presList.length + ' toa thuốc.'}
                                </Text>
                            </View>
                            <View style={{ height: 10 }}></View>
                            {presView}
                        </View>
                    ) : null
                }
            </View>
        );
    }

    renderMain() {
        // let view = [];
        // for(var i = 0; i < 3; i++){
        //     view.push(this.renderInfo());
        //     view.push(this.renderSurgery());
        // }
        return (
            <ScrollView style={styles.containerRoot}>
                {this.renderDrug()}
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

    renderSurgeryItem(item,position){
        let drug = item?.drug;
        let proprietary_name = drug?.proprietary_name ?? '';
        let total_quantity = item?.total_quantity ?? '';
        let unit = item?.unit ?? '';
        let usage = item?.usage ?? '';
        let how_use = item?.how_use;
        let morning = how_use?.morning?.quantity ?? '';
        let afternoon = how_use?.afternoon?.quantity ?? '';
        let evening = how_use?.evening?.quantity ?? '';
        let night = how_use?.night?.quantity ?? '';

        return(
            <View>
                <View style={{ flexDirection: 'row'}}>
                    <Text style={{ width: widthScreen/2, fontSize: 14, color: OHConfig.textColor, fontWeight:'bold'}}>{proprietary_name}</Text>
                    <Text style={{ width: widthScreen/2, color: OHConfig.textColor, fontSize: 14, textAlign: 'center', fontWeight:'bold' }}>{total_quantity + " " + unit}</Text>
                </View>
                <View style={{ flex: 1, height: 5, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View>
                <View style={{ flexDirection: 'row'}}>
                    <Text style={{ marginRight: 5, color: OHConfig.textColor, fontSize: 12 }}>
                        {usage}
                    </Text>
                    <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                        {"Sáng: "}
                        <Text style={{ color: OHConfig.colorConfirm, fontSize: 12, fontWeight: 'bold' }}>{morning + ' '}</Text>
                    </Text>
                    <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                        {"Trưa: "}
                        <Text style={{ color: OHConfig.colorConfirm, fontSize: 12, fontWeight: 'bold' }}>{afternoon + ' '}</Text>
                    </Text>
                    <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                        {"Chiều: "}
                        <Text style={{ color: OHConfig.colorConfirm, fontSize: 12, fontWeight: 'bold' }}>{evening + ' '}</Text>
                    </Text>
                    <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                        {"Tối: "}
                        <Text style={{ color: OHConfig.colorConfirm, fontSize: 12, fontWeight: 'bold' }}>{night + ' '}</Text>
                    </Text>
                    <Text style={{ color: OHConfig.textColor, fontSize: 12 }}>
                    {'(10' + ' ngày)'}
                    </Text>
                    {/* <Text style={{ width: widthScreen, fontSize: 14, color: OHConfig.colorConfirm }}>{'Uống Sáng 1 Trưa 1 Chiều 1 Tối 1 (10 ngày)'}</Text> */}
                </View>
                {/* <View style={{ flexDirection: 'row'}}>
                    <Text style={{ width: widthScreen, fontSize: 14, color: OHConfig.colorConfirm }}>{'Sau ăn'}</Text>
                </View> */}
            </View>
        )
    }

    renderSurgery(){
        let prescriptionView = [];
        let prescription = this.state?.prescription?.[0];
        let drugs = prescription?.drugs ?? [];
        for(var i = 0 ; i < drugs.length; i++){
            prescriptionView.push(this.renderSurgeryItem(drugs[i],i));
        }
        return(
            <View style={{ flexDirection: 'column' }}>
                <View style={{ backgroundColor: OHConfig.backgroundColor, width: widthScreen }}>
                    <Text style={styles.titleItem}>{'CHI TIẾT TOA THUỐC'}</Text>
                </View>
                <View style={styles.containerItem}>
                    <View style={{ flexDirection: 'row' }}>
                        <ScrollView style={styles.containerRoot}
                            horizontal = {false}
                        >
                            <View style={{paddingHorizontal: 5, borderColor: OHConfig.borderColor, borderWidth: 1, marginBottom: 20}}>
                                {/* <View style={{ flexDirection: 'row'}}>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor }}>{'Tên thuốc hoặc gốc'}</Text>
                                    <Text style={{ width: widthScreen/3, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'center' }}>{"Cách dùng"}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Đơn vị sử dụng'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor }}>{'Sáng'}</Text>
                                    <Text style={{ width: widthScreen/3, color: OHConfig.secondTextColor, fontSize: 14, textAlign: 'center' }}>{"Trưa"}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Chiều'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Tối'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Số ngày'}</Text>
                                    <Text style={{ width: widthScreen/3, fontSize: 14, color: OHConfig.secondTextColor, textAlign: 'center'}}>{'Số lượng'}</Text>
                                </View> */}
                                {/* <View style={{ flex: 1, height: 5, marginHorizontal: 10, borderColor: OHConfig.borderColor, borderBottomWidth: 1 }}></View> */}
                                {prescriptionView}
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
        if (this.state.prescription != null) {
            view = this.renderMain();
        } else if (this.state.isLoading == true) {
            view = this.renderLoading();
        } else {
            view = this.renderEmpty();
        }


        return (
            <OHView ref={ref => { this.ohView = ref; }}>
                {/* {this.recordOfPatient()} */}
                {view}
                {/* {this.renderModalCategory()} */}
            </OHView>
        )    
    }
}

const styles = StyleSheet.create({
    containerRoot: {
        backgroundColor: 'white',
        marginBottom: 50,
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
        paddingHorizontal: 10,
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