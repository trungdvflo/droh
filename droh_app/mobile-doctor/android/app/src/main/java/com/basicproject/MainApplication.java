package com.basicproject;

import android.content.Context;
import android.support.multidex.MultiDex;
import android.support.multidex.MultiDexApplication;

import com.idehub.GoogleAnalyticsBridge.GoogleAnalyticsBridgePackage;
import com.apsl.versionnumber.RNVersionNumberPackage;
import com.basicproject.react.OHReactHelper;
import com.basicproject.react.OHReactToNativePackage;
import com.rt2zz.reactnativecontacts.ReactNativeContacts;
import com.crashlytics.android.Crashlytics;
import com.facebook.react.ReactApplication;
import com.RNFetchBlob.RNFetchBlobPackage;
import com.rt2zz.reactnativecontacts.ReactNativeContacts;
import cl.json.RNSharePackage;
import com.oney.WebRTCModule.WebRTCModulePackage;
import com.brentvatne.react.ReactVideoPackage;
import com.oblador.vectoricons.VectorIconsPackage;
import com.facebook.react.ReactNativeHost;
import com.facebook.react.ReactPackage;
import com.facebook.react.shell.MainReactPackage;
import com.imagepicker.ImagePickerPackage;
import com.reactnative.photoview.PhotoViewPackage;
import com.zxcpoiu.incallmanager.InCallManagerPackage;
import com.devfd.RNGeocoder.RNGeocoderPackage;
import com.reactnative.ivpusic.imagepicker.PickerPackage;
import com.clipsub.rnbottomsheet.RNBottomSheetPackage;
import me.hauvo.thumbnail.RNThumbnailPackage;
import fr.bamlab.rnimageresizer.ImageResizerPackage;
import com.horcrux.svg.SvgPackage;

import org.pgsqlite.SQLitePluginPackage;
import org.wonday.pdf.RCTPdfView;
import com.zyu.ReactNativeWheelPickerPackage;
import com.learnium.RNDeviceInfo.RNDeviceInfo;
import com.reactnativecommunity.asyncstorage.AsyncStoragePackage;

import java.util.Arrays;
import java.util.List;

public class MainApplication extends MultiDexApplication implements ReactApplication {

  private final ReactNativeHost mReactNativeHost = new ReactNativeHost(this) {
    @Override
    public boolean getUseDeveloperSupport() {
      return BuildConfig.DEBUG;
    }

    @Override
    protected List<ReactPackage> getPackages() {
      return Arrays.<ReactPackage>asList(
              new MainReactPackage(),
              new ReactNativeContacts(),
              new RNFetchBlobPackage(),
              new RCTPdfView(),
              new ReactVideoPackage(),
              new VectorIconsPackage(),
              new OHReactToNativePackage(),
              new SQLitePluginPackage(),
              new WebRTCModulePackage(),
              new InCallManagerPackage(),
              new ImagePickerPackage(),
              new RNSharePackage(),
              new PhotoViewPackage(),
              new RNGeocoderPackage(),
              new RNVersionNumberPackage(),
              new GoogleAnalyticsBridgePackage(),
              new PickerPackage(),
              new RNBottomSheetPackage(),
              new RNThumbnailPackage(),
              new ImageResizerPackage(),
              new SvgPackage(),
              new ReactNativeWheelPickerPackage(),
              new RNDeviceInfo(),
              new AsyncStoragePackage()
      );
    }
  };

  @Override
  public ReactNativeHost getReactNativeHost() {
    return mReactNativeHost;
  }

  @Override
  public void onCreate() {
    super.onCreate();

    OHReactHelper.context = this.getApplicationContext();

    //SoLoader.init(this, /* native exopackage */ false);
  }

  @Override
  protected void attachBaseContext(Context newBase) {
    super.attachBaseContext(newBase);
    MultiDex.install(this);
  }




}
