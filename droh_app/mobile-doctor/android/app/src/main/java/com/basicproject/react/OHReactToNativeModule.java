package com.basicproject.react;

import com.facebook.react.bridge.Callback;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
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
    public void checkPhotoEnabled(final Callback callback) {
        callback.invoke(OHReactHelper.checkPhotoEnabled(_reactContext));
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
    public void gotoSettingPermission() {
        OHReactHelper.gotoSettingPermission(_reactContext);
    }

    @ReactMethod
    public void exitApp() {
        OHReactHelper.exitApp();
    }

    @ReactMethod
    public void updateBadge(int badgenumb) {
        OHReactHelper.updateBadge(badgenumb);
    }
}