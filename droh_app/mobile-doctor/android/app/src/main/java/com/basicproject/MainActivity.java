package com.basicproject;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.preference.PreferenceManager;
import android.support.v4.content.ContextCompat;
import android.support.v4.content.LocalBroadcastManager;
import android.util.Log;
import android.view.Window;
import android.view.WindowManager;
import android.os.Handler;

import com.basicproject.react.OHReactHelper;
import com.basicproject.react.OHReactToNativeModule;
import com.facebook.react.ReactActivity;
import com.facebook.react.modules.core.PermissionListener;
import com.imagepicker.permissions.OnImagePickerPermissionsCallback;
import com.zxcpoiu.incallmanager.InCallManagerPackage;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.google.firebase.iid.FirebaseInstanceId;

import org.json.JSONException;
import org.json.JSONObject;

import java.util.Timer;
import java.util.TimerTask;

import static com.basicproject.notification.OHFirebaseMessagingService.appOpened;

public class MainActivity extends ReactActivity implements OnImagePickerPermissionsCallback {

    /**
     * Returns the name of the main component registered from JavaScript.
     * This is used to schedule rendering of the component.
     */

    private PermissionListener listener;

    public static boolean CurrentlyRunning= false;

    private MusicIntentReceiver myReceiver;
    private AudioManager audioManager;

    @Override
    protected String getMainComponentName() {
        return "BasicProject";
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        CurrentlyRunning=true;
        OHReactHelper.context = getBaseContext();

        appOpened = true;

        Intent intent = getIntent();
        Log.d("onCreate_","intent");
        startApp(intent, false);

        String token = FirebaseInstanceId.getInstance().getToken();

        Log.d("TOKEN", "Token:" + token);
        Log.e("MainActivity","onCreate");

        Window window = this.getWindow();

        window.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS);

        window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);

        window.addFlags(WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD);
        window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED);
        window.addFlags(WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            window.setStatusBarColor(ContextCompat.getColor(this, R.color.OHColor));
        }

        audioManager = (AudioManager)getSystemService(Context.AUDIO_SERVICE);
        myReceiver = new MusicIntentReceiver();

        SharedPreferences preferences = PreferenceManager.getDefaultSharedPreferences(getApplicationContext());
        preferences.edit().putString("debug_http_host", "192.168.2.71:8081").apply();
    }

    private void startApp(Intent intent, Boolean opened) {
        try {
            Bundle extras = intent.getExtras();
            String data = "";
            Log.d("startApp", "");
            if (extras != null) {
                Log.d("startApp ohData:", extras.getString("ohData"));
                String dataTmp = extras.getString("ohData");
                String type = "";
                try {
                    JSONObject dataJson = new JSONObject(dataTmp);
                    type = ((JSONObject) (dataJson.get("data"))).get("type").toString();
                    data = dataJson.get("data").toString();
                } catch (JSONException e) {
                    e.printStackTrace();
                }

                if (opened) {
                    Log.d("opened_",type.toString());
                    if (!type.equals("2")) {
                        final String finalData = data;
                        Log.d("opened_type",type.toString());
                        Timer t = new Timer();
                        t.schedule(new TimerTask() {
                                       @Override
                                       public void run() {
                                           OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "onClickNotification", finalData);
                                       }
                                   },
                                2000);
                    }
                } else {
                    Timer t = new Timer();
                    final String finalData = data;
                    t.schedule(new TimerTask() {
                                   @Override
                                   public void run() {
                                       OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "onClickNotification", finalData);
                                   }
                               },
                            4000);
                }
            }
        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }

    @Override
    public void onNewIntent(Intent intent)
    {
        super.onNewIntent(intent);
        Log.d("onNewIntent_","intent");
        startApp(intent, true);
    }

    private BroadcastReceiver mBroadcastEventReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
        //when we got an event
        String action = intent.getAction();
        if (action.equals(OHReactHelper.OH_BROADCAST_EVENT)) {
            String msg = intent.getStringExtra(OHReactHelper.OH_BROADCAST_DATA);
            String eventName = intent.getStringExtra(OHReactHelper.OH_EVENT_NAME);
            if (msg != null && OHReactToNativeModule._reactContext != null) {
                sendEvent(OHReactToNativeModule._reactContext, eventName , msg);
            }
        }
        }
    };

    private void sendEvent(ReactContext reactContext, String eventName, String params) {
        try {
            reactContext.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class).emit(eventName, params);
        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        Log.e("MainActivity","onPause");

        appOpened = false;
        if (getReactInstanceManager() != null) {
            getReactInstanceManager().onHostResume(this, this);
        }

        // - - - - - - - - -- - - - - -- - - -  - - - - -- - - - - -- - - -  - - - - -- - - - - -- - - -
        unregisterReceiver(myReceiver);
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        Log.e("MainActivity","onDestroy");

        appOpened = false;
    }

    @Override
    protected void onResume() {
        super.onResume();
        Log.e("MainActivity","onResume");

        LocalBroadcastManager.getInstance(this).unregisterReceiver(mBroadcastEventReceiver);
        LocalBroadcastManager.getInstance(this).registerReceiver(mBroadcastEventReceiver, new IntentFilter(OHReactHelper.OH_BROADCAST_EVENT));
        appOpened = true;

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
        InCallManagerPackage.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (listener != null)
        {
            listener.onRequestPermissionsResult(requestCode, permissions, grantResults);
        }
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
    }


    // - - - - - - - - -- - - - - -- - - -  - - - - -- - - - - -- - - -  - - - - -- - - - - -- - - -
    private class MusicIntentReceiver extends BroadcastReceiver {
        @Override public void onReceive(Context context, Intent intent) {
            if (intent.getAction().equals(Intent.ACTION_HEADSET_PLUG)) {
                int state = intent.getIntExtra("state", -1);
                switch (state) {
                    case 0:
                        Log.e("TAG", "Headset is unplugged");
                        audioManager.setSpeakerphoneOn(true);
                        break;
                    case 1:
                        Log.e("TAG", "Headset is plugged");
                        audioManager.setSpeakerphoneOn(false);
                        break;
                    default:
                        Log.e("TAG", "I have no idea what the headset state is");
                        audioManager.setSpeakerphoneOn(true);
                }
            }
        }
    }

}
