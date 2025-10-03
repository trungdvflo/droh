package com.onehealth.DoctorOHApp;

import android.app.Activity;
import android.app.Application;
import android.content.Context;
import android.os.Bundle;
import android.os.Handler;
import android.support.multidex.MultiDex;
import android.support.multidex.MultiDexApplication;
import com.facebook.react.ReactApplication;
import com.onehealth.DoctorOHApp.react.OHReactHelper;
import com.onehealth.DoctorOHApp.react.OHReactToNativeModule;
import com.facebook.react.ReactNativeHost;
import com.facebook.react.ReactPackage;
import com.facebook.react.shell.MainReactPackage;
import java.util.Arrays;
import java.util.List;


import com.ekreutz.barcodescanner.BarcodeScannerPackage;
import com.goodatlas.audiorecord.RNAudioRecordPackage;
import com.hieuvp.fingerprint.ReactNativeFingerprintScannerPackage;
import me.hauvo.thumbnail.RNThumbnailPackage;
import com.idehub.GoogleAnalyticsBridge.GoogleAnalyticsBridgePackage;
import com.apsl.versionnumber.RNVersionNumberPackage;
import com.onehealth.DoctorOHApp.react.OHReactToNativePackage;

import com.dylanvann.fastimage.FastImageViewPackage;
import com.rt2zz.reactnativecontacts.ReactNativeContacts;
import com.RNFetchBlob.RNFetchBlobPackage;
import com.reactnative.ivpusic.imagepicker.PickerPackage;
import com.clipsub.rnbottomsheet.RNBottomSheetPackage;
import com.airbnb.android.react.maps.MapsPackage;
import com.brentvatne.react.ReactVideoPackage;
import com.oblador.vectoricons.VectorIconsPackage;

import com.imagepicker.ImagePickerPackage;
import com.oney.WebRTCModule.WebRTCModulePackage;
import com.reactnative.photoview.PhotoViewPackage;
import com.reactnativecomponent.barcode.RCTCapturePackage;
import com.wix.interactable.Interactable;
import com.zmxv.RNSound.RNSoundPackage;
import com.zxcpoiu.incallmanager.InCallManagerPackage;
import com.horcrux.svg.SvgPackage;
import org.wonday.pdf.RCTPdfView;
import com.zyu.ReactNativeWheelPickerPackage;
import com.devfd.RNGeocoder.RNGeocoderPackage;
import org.capslock.RNDeviceBrightness.RNDeviceBrightness;

import fr.bamlab.rnimageresizer.ImageResizerPackage;
import org.pgsqlite.SQLitePluginPackage;
import fr.greweb.reactnativeviewshot.RNViewShotPackage;
import cl.json.RNSharePackage;
import com.reactnativecommunity.netinfo.NetInfoPackage;
import com.reactnativecommunity.asyncstorage.AsyncStoragePackage;
import com.facebook.FacebookSdk;
import com.facebook.appevents.AppEventsLogger;
import com.facebook.reactnative.androidsdk.FBSDKPackage;
import com.facebook.CallbackManager;
import com.reactnativecommunity.viewpager.RNCViewPagerPackage;
import org.devio.rn.splashscreen.SplashScreenReactPackage;
import com.sensors.RNSensorsPackage;

public class MainApplication extends MultiDexApplication implements ReactApplication {

    private AppEventsLogger logger;
    private static CallbackManager mCallbackManager = CallbackManager.Factory.create();

    protected static CallbackManager getCallbackManager() {
        return mCallbackManager;
    }

    private final ReactNativeHost mReactNativeHost = new ReactNativeHost(this) {
        @Override
        public boolean getUseDeveloperSupport() {
            return BuildConfig.DEBUG;
        }

        @Override
        protected List<ReactPackage> getPackages() {
            return Arrays.<ReactPackage>asList(
                    new FBSDKPackage(mCallbackManager),
                    new MainReactPackage(),
                    new FastImageViewPackage(),
                    new ReactNativeContacts(),
                    new RNFetchBlobPackage(),
                    new PickerPackage(),
                    new RNBottomSheetPackage(),
                    new MapsPackage(),
                    new ReactVideoPackage(),
                    new VectorIconsPackage(),
                    new OHReactToNativePackage(),
                    new SQLitePluginPackage(),
                    new WebRTCModulePackage(),
                    new InCallManagerPackage(),
                    new ImagePickerPackage(),
                    new RNSharePackage(),
                    new PhotoViewPackage(),
                    new RNVersionNumberPackage(),
                    new GoogleAnalyticsBridgePackage(),
                    new RNThumbnailPackage(),
                    new ImageResizerPackage(),
                    new Interactable(),
                    new RCTCapturePackage(),
                    new BarcodeScannerPackage(),
                    new ReactNativeFingerprintScannerPackage(),
                    new ReactNativeWheelPickerPackage(),
                    new SvgPackage(),
                    new RCTPdfView(),
                    new RNAudioRecordPackage(),
                    new RNSoundPackage(),
                    new RNGeocoderPackage(),
                    new RNDeviceBrightness(),
                    new RNViewShotPackage(),
                    new NetInfoPackage(),
                    new AsyncStoragePackage(),
                    new RNCViewPagerPackage(),
                    new SplashScreenReactPackage(),
                    new RNSensorsPackage()
            );
        }
    };

    @Override
    public ReactNativeHost getReactNativeHost() {
        return mReactNativeHost;
    }

    public void logSentFriendRequestEvent () {
        logger.logEvent("sentFriendRequest");
    }

    @Override
    public void onCreate() {
        super.onCreate();
        FacebookSdk.sdkInitialize(getApplicationContext());
        AppEventsLogger.activateApp(this);
        //logger = AppEventsLogger.newLogger(this);
        //logger.logEvent("");
        OHReactHelper.context = this.getApplicationContext();
        registerActivityLifecycleCallbacks(activityCallbacks);
    }

    @Override
    protected void attachBaseContext(Context newBase) {
        super.attachBaseContext(newBase);
        MultiDex.install(this);
    }

    Application.ActivityLifecycleCallbacks activityCallbacks = new Application.ActivityLifecycleCallbacks() {

        @Override
        public void onActivityCreated(Activity activity, Bundle bundle) {

        }

        @Override
        public void onActivityStarted(Activity activity) {

            String className = "";

            try {
                className = activity.getComponentName().getClassName();
            } catch (Exception ex) {
                ex.printStackTrace();
            }

            if(activity.getTitle().equals("DROH") && !className.equals("com.sangcomz.fishbun.ui.picker.PickerActivity")
                    && !className.equals("com.sangcomz.fishbun.ui.detail.DetailActivity")
                    && !className.equals("com.soundcloud.android.crop.CropImageActivity")) {

                new Handler().postDelayed(new Runnable() {
                    @Override
                    public void run() {
                        OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "lockScreen", "{}");
                    }
                }, 1000 );//time in milisecond
            }
        }

        @Override
        public void onActivityResumed(Activity activity) {

        }

        @Override
        public void onActivityPaused(Activity activity) {

        }

        @Override
        public void onActivityStopped(Activity activity) {

        }

        @Override
        public void onActivitySaveInstanceState(Activity activity, Bundle bundle) {

        }

        @Override
        public void onActivityDestroyed(Activity activity) {

        }

    };

}
