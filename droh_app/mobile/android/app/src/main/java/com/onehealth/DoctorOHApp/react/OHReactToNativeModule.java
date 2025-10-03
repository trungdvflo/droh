package com.onehealth.DoctorOHApp.react;

import com.facebook.react.bridge.ActivityEventListener;
import com.facebook.react.bridge.Callback;
import com.facebook.react.bridge.LifecycleEventListener;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.ReadableMap;
import com.google.firebase.iid.FirebaseInstanceId;

/**
 * Created by DQV on 3/8/17.
 */

public class OHReactToNativeModule extends ReactContextBaseJavaModule {

    public static ReactContext _reactContext;

    public OHReactToNativeModule(ReactApplicationContext reactContext) {
        super(reactContext);
        _reactContext = reactContext;
    }

    @Override
    public String getName() {
        return "OHReactToNative";
    }


    @ReactMethod
    public void startReactActivity(String component, String data) {

        OHReactHelper.startReact(_reactContext, "startActivity", component, data, null);

    }

    @ReactMethod
    public void finishActivity(String component, String data) {

        OHReactHelper.startReact(_reactContext, "finishActivity", component, data, null);

    }

    @ReactMethod
    public void goHome(String component, String data) {

        OHReactHelper.startReact(_reactContext, "goHome", component, data, null);

    }

    @ReactMethod
    public void replaceActivity(String component, String data) {

        OHReactHelper.startReact(_reactContext, "replaceActivity", component, data, null);

    }

    @ReactMethod
    public void replacePrevious(String component, String data) {

        OHReactHelper.startReact(_reactContext, "replacePrevious", component, data, null);

    }

    @ReactMethod
    public void broadcastData(String component, String data) {

        OHReactHelper.broadcastData(_reactContext, component, data);

    }

    @ReactMethod
    public void getTokenNotification(final Callback callback) {
        callback.invoke(FirebaseInstanceId.getInstance().getToken());
    }

    @ReactMethod
    public void startRing() {
        OHReactHelper.startRing(_reactContext);
    }

    @ReactMethod
    public void stopRing() {
        OHReactHelper.stopRing();
    }

    @ReactMethod
    public void startVibrate() {
        OHReactHelper.startVibrate(_reactContext);
    }

    @ReactMethod
    public void stopVibrate() {
        OHReactHelper.stopVibrate();
    }

    @ReactMethod
    public void getDeivceId(final Callback callback) {
        callback.invoke(OHReactHelper.getDeivceId());
    }

    @ReactMethod
    public void getDeviceImei(final Callback callback) {
        callback.invoke(OHReactHelper.getDeviceImei());
    }

    @ReactMethod
    public void requestPermission() {
        OHReactHelper.requestPermission(_reactContext);
    }

    @ReactMethod
    public void checkRecordPermission(final Callback callback) {
        callback.invoke(OHReactHelper.checkRecordPermission(_reactContext));
    }

    @ReactMethod
    public void checkCameraPermission(final Callback callback) {
        callback.invoke(OHReactHelper.checkCameraPermission(_reactContext));
    }

    @ReactMethod
    public void checkLocationServiceEnabled(final Callback callback) {
        callback.invoke(OHReactHelper.checkLocationServiceEnabled(_reactContext));
    }

    @ReactMethod
    public void checkLocationAppPermission(final Callback callback) {
        callback.invoke(OHReactHelper.checkLocationAppPermission(_reactContext));
    }

    @ReactMethod
    public void checkReadPhoneStatePermission(final Callback callback) {
        callback.invoke(OHReactHelper.checkReadPhoneStatePermission(_reactContext));
    }

    @ReactMethod
    public void checkReadExternalStoragePermission(final Callback callback) {
        callback.invoke(OHReactHelper.checkReadExternalStoragePermission(_reactContext));
    }

    @ReactMethod
    public void checkPhotoEnabled(final Callback callback) {
        callback.invoke(OHReactHelper.checkPhotoEnabled(_reactContext));
    }

    @ReactMethod
    public void requestReadExternalStoragePermission() {
        OHReactHelper.requestReadExternalStoragePermission(_reactContext);
    }

    @ReactMethod
    public void gotoSettingPermission() {
        OHReactHelper.gotoSettingPermission(_reactContext);
    }

    @ReactMethod
    public void gotoSettingLocationService() {
        OHReactHelper.gotoSettingLocationService(_reactContext);
    }

    @ReactMethod
    public void exitApp() {
        OHReactHelper.exitApp();
    }

    @ReactMethod
    public void updateBadge(int badgenumb) {
        OHReactHelper.updateBadge(badgenumb);
    }

    @ReactMethod
    public void clearNotification() {
        OHReactHelper.clearNotification(_reactContext);
    }

    @ReactMethod
    public void toggleFlash() {
        OHReactHelper.toggleFlash(_reactContext);
    }

    @ReactMethod
    public void authenticateFingerprint(final Promise promise) {
        OHReactHelper.authenticateFingerprint( _reactContext, promise);
    }

    @ReactMethod
    public void isSensorAvailableFingerprint(final Callback callback) {
        callback.invoke(OHReactHelper.isSensorAvailableFingerprint( _reactContext));
    }

    @ReactMethod
    public void scheduleLocalNotification(ReadableMap jsonObject) {
        OHReactHelper.scheduleLocalNotification(_reactContext, jsonObject);
    }

    @ReactMethod
    public void scheduleLocalNotificationClear(int uniqueno) {
        OHReactHelper.scheduleLocalNotificationClear(_reactContext, uniqueno);
    }

    @ReactMethod
    public void scheduleLocalNotificationClearAll(int uniqueno) {
        OHReactHelper.scheduleLocalNotificationClearAll(_reactContext, uniqueno);
    }

    @ReactMethod
    public void getStepsCount(final Callback callback) {
        callback.invoke(OHReactHelper.getStepsCount());
    }

    @ReactMethod
    public void startStepService() {
        OHReactHelper.startStepService(_reactContext);
    }

    @ReactMethod
    public void stopStepService() {
        OHReactHelper.stopStepService(_reactContext);
    }

}