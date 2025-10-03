package com.onehealth.DoctorOHApp.react;

import android.util.Log;

import com.facebook.react.ReactPackage;
import com.facebook.react.bridge.JavaScriptModule;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.uimanager.ViewManager;

import java.util.ArrayList;
import java.util.List;

/**
 * Created by DQV on 3/8/17.
 */

public class OHReactToNativePackage implements ReactPackage {
    private final String TAG = getClass().getSimpleName();

    public OHReactToNativePackage(){
    }

    @Override
    public List<NativeModule> createNativeModules(ReactApplicationContext reactContext) {
        Log.i(TAG, "createNativeModules");
        List<NativeModule> modules = new ArrayList<>();
        modules.add(new OHReactToNativeModule(reactContext));
        return modules;
    }

    @Override
    public List<ViewManager> createViewManagers(ReactApplicationContext reactContext) {
        List<ViewManager> managers = new ArrayList<>();
        return managers;
    }
}
