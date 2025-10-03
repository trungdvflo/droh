package com.onehealth.DoctorOHApp;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.preference.PreferenceManager;
import android.support.v4.content.ContextCompat;
import android.support.v4.content.LocalBroadcastManager;
import android.util.Log;
import android.view.Window;
import android.view.WindowManager;

import com.onehealth.DoctorOHApp.react.OHReactHelper;
import com.onehealth.DoctorOHApp.react.OHReactToNativeModule;
import com.facebook.react.ReactActivity;
import com.facebook.react.modules.core.PermissionListener;
import com.imagepicker.permissions.OnImagePickerPermissionsCallback;
import com.zxcpoiu.incallmanager.InCallManagerPackage;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.google.firebase.iid.FirebaseInstanceId;
import org.devio.rn.splashscreen.SplashScreen;

import org.json.JSONException;
import org.json.JSONObject;

import java.util.Timer;
import java.util.TimerTask;
import android.media.AudioManager;
import com.facebook.FacebookSdk;
import com.facebook.appevents.AppEventsLogger;

public class MainActivity extends ReactActivity implements OnImagePickerPermissionsCallback {

    /**
     * Returns the name of the main component registered from JavaScript.
     * This is used to schedule rendering of the component.
     */

    private PermissionListener listener;

    private MusicIntentReceiver myReceiver;
    private AudioManager audioManager;

    @Override
    protected String getMainComponentName() {
        return "DoctorOHPatient";
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        SplashScreen.show(this, R.style.SplashScreenTheme);

        OHReactHelper.context = getBaseContext();

        Intent intent = getIntent();

        startApp(intent, false);

        String token = FirebaseInstanceId.getInstance().getToken();

        Log.d("TOKEN", "Token:" + token);

        Window window = this.getWindow();

        window.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS);

        window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            window.setStatusBarColor(ContextCompat.getColor(this, R.color.OHColor));
        }

        audioManager = (AudioManager)getSystemService(Context.AUDIO_SERVICE);
        myReceiver = new MusicIntentReceiver();

        SharedPreferences preferences = PreferenceManager.getDefaultSharedPreferences(getApplicationContext());
	    preferences.edit().putString("debug_http_host", "192.168.2.71:8081").apply();
    }

    @Override
    protected void onPause() {
        super.onPause();
        OHReactHelper.dismissDialogFingerprint(OHReactToNativeModule._reactContext);

        // - - - - - - - - -- - - - - -- - - -  - - - - -- - - - - -- - - -  - - - - -- - - - - -- - - -
        unregisterReceiver(myReceiver);
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
    }

    @Override
    protected void onStop() {
        super.onStop();
    }

    @Override
    protected void onStart() {
        super.onStart();
    }

    private void getIntentDeepLink(Intent intent) throws JSONException {
        Bundle extras = intent.getExtras();
        String data = "";
        String dataTmp = extras.getString("deeplink");
        String type = "";
        try {
            JSONObject dataJson = new JSONObject(dataTmp);
            type = ((JSONObject)(dataJson.get("data"))).get("type").toString();
            data = dataJson.get("data").toString();
        } catch (JSONException e) {
            e.printStackTrace();
        }
        final String finalData = data;
        Log.d("getIntentDeepLink",extras.getString("deeplink"));
        Timer t = new Timer();
        t.schedule(new TimerTask() {
                       @Override
                       public void run() {
                           OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "getDeepLink", finalData);
                       }
                   },
                6000);
    }

    private void startApp(Intent intent, Boolean opened) {
        Bundle extras = intent.getExtras();
        String data = "";
        String idReminder = "";
        Log.d("startApp", "");
        if(extras != null && extras.getString("ohData") != null) {
            String dataTmp = extras.getString("ohData");
            String type = "";
            try {
                JSONObject dataJson = new JSONObject(dataTmp);
                type = ((JSONObject)(dataJson.get("data"))).get("type").toString();
                data = dataJson.get("data").toString();
                idReminder = ((JSONObject)(dataJson.get("data"))).get("idRem").toString();
            } catch (Exception e) {
                e.printStackTrace();
            }

            final String finalData = data;
            final String finalType = type;
            final String finalIdReminder = idReminder;
            if(opened) {
                new Handler().postDelayed(new Runnable() {
                    @Override
                    public void run() {
                        if(!finalType.equals("2") && !finalType.equals("29") && !finalType.equals("301")) { // case 2, 29: deny on click noti
                            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "onClickNotification", finalData);
                        } else if(finalType.equals("301")) {
                            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "LocalPushNotificationOpen", finalIdReminder);
                        }
                    }
                }, 1000 );//time in milisecond
            } else {
                new Handler().postDelayed(new Runnable() {
                    @Override
                    public void run() {
                           if(!finalType.equals("301")) { // case 2, 29: deny on click noti
                               OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "onClickNotification", finalData);
                           } else {
                               OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "LocalPushNotification", finalIdReminder);
                           }
                       }
               }, 6000);
            }
        }
    }

    @Override
    public void onNewIntent(Intent intent)
    {
        super.onNewIntent(intent);
        startApp(intent, true);
    }

    private BroadcastReceiver mBroadcastEventReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            //when we got an event
            try {
                String action = intent.getAction();
                if (action.equals(OHReactHelper.OH_BROADCAST_EVENT)) {
                    String msg = intent.getStringExtra(OHReactHelper.OH_BROADCAST_DATA);
                    String eventName = intent.getStringExtra(OHReactHelper.OH_EVENT_NAME);
                    if (msg != null && OHReactToNativeModule._reactContext != null) {
                        sendEvent(OHReactToNativeModule._reactContext, eventName , msg);
                    }
                }
            } catch( Exception ex) {
                ex.printStackTrace();
            }
        }
    };

    private void sendEvent(ReactContext reactContext, String eventName, String params) {
        try {
            reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit(eventName, params);
        } catch( Exception ex) {
            ex.printStackTrace();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        OHReactHelper.dismissDialogFingerprint(OHReactToNativeModule._reactContext);
        LocalBroadcastManager.getInstance(this).unregisterReceiver(mBroadcastEventReceiver);
        LocalBroadcastManager.getInstance(this).registerReceiver(mBroadcastEventReceiver, new IntentFilter(OHReactHelper.OH_BROADCAST_EVENT));

        // - - - - - - - - -- - - - - -- - - -  - - - - -- - - - - -- - - -  - - - - -- - - - - -- - - -
        IntentFilter filter = new IntentFilter(Intent.ACTION_HEADSET_PLUG);
        registerReceiver(myReceiver, filter);
    }

    @Override
    public void setPermissionListener(PermissionListener listener)
    {
        this.listener = listener;
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        try{
            InCallManagerPackage.onRequestPermissionsResult(requestCode, permissions, grantResults);
            if (listener != null) {
                listener.onRequestPermissionsResult(requestCode, permissions, grantResults);
            }
            super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        }catch(Exception ex){

        }
    }

    // - - - - - - - - -- - - - - -- - - -  - - - - -- - - - - -- - - -  - - - - -- - - - - -- - - -
    private class MusicIntentReceiver extends BroadcastReceiver {
        @Override public void onReceive(Context context, Intent intent) {
            if (intent.getAction().equals(Intent.ACTION_HEADSET_PLUG)) {
                int state = intent.getIntExtra("state", -1);
                switch (state) {
                    case 0:
                        Log.e("TAG", "Headset is unplugged");
                        audioManager.setMode(AudioManager.MODE_NORMAL);
                        audioManager.setSpeakerphoneOn(true);
                        break;
                    case 1:
                        Log.e("TAG", "Headset is plugged");
                        audioManager.setMode(AudioManager.MODE_IN_COMMUNICATION);
                        audioManager.setSpeakerphoneOn(false);
                        break;
                    default:
                        Log.e("TAG", "I have no idea what the headset state is");
                        audioManager.setMode(AudioManager.MODE_NORMAL);
                        audioManager.setSpeakerphoneOn(true);
                }
            }
        }
    }

}
