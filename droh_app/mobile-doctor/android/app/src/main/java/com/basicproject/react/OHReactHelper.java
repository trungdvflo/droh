package com.basicproject.react;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Vibrator;
import android.provider.Settings;
import android.support.v4.app.ActivityCompat;
import android.support.v4.content.ContextCompat;
import android.support.v4.content.LocalBroadcastManager;
import android.text.TextUtils;

import com.basicproject.ExitActivity;
import com.basicproject.R;
import com.facebook.react.bridge.Callback;
import com.facebook.react.bridge.ReactContext;

import org.json.JSONObject;

import java.util.ArrayList;

import me.leolin.shortcutbadger.ShortcutBadger;

/**
 * Created by DQV on 3/8/17.
 */

public class OHReactHelper {


    public static Context context;
    public static final String OH_BROADCAST_EVENT = "OH_BROADCAST_EVENT";
    public static final String OH_BROADCAST_DATA = "OH_BROADCAST_DATA";
    public static final String OH_EVENT_NAME = "OH_EVENT_NAME";
    public static final int MY_PERMISSIONS_REQUEST = 100;

    public static int ACTION_MANAGE_OVERLAY_PERMISSION_REQUEST_CODE= 5469;

    public static int level = 0;

    private static MediaPlayer mp;

    private static Vibrator v;

    public static void broadcastData(ReactContext reactActivity, String eventName, String ohData) {
        Intent intent = new Intent();
        intent.setAction(OH_BROADCAST_EVENT);
        intent.putExtra(OH_EVENT_NAME, eventName);
        intent.putExtra(OH_BROADCAST_DATA, ohData);
        try {
            LocalBroadcastManager.getInstance(reactActivity).sendBroadcast(intent);
        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }

    public static void startReact(ReactContext reactActivity, String action, String component, String defaultData, Callback callback) {

        if(!TextUtils.isEmpty(component)){
            if(callback == null){
                callback = new Callback() {
                    @Override
                    public void invoke(Object... objects) {

                    }
                };
            }

            try {
                JSONObject dataObject = new JSONObject();
                dataObject.put("REACT_COMPONENT",component);
                dataObject.put("REACT_DEFAULT",defaultData);

                broadcastData(reactActivity, action, dataObject.toString());

            } catch (Exception e){
                //Log.d("startReact", "startReact: "+e.getMessage());
            }
        }

    }

    public static void startRing(ReactContext reactActivity) {
        mp = MediaPlayer.create(reactActivity, R.raw.so_ring01);
        mp.start();
    }

    public static void startRingContext(Context context) {
        mp = MediaPlayer.create(context, R.raw.so_ring01);
        mp.start();
    }

    public static void stopRing() {
        if(mp != null) {
            mp.stop();
        }
    }

    public static void startVibrate(ReactContext reactActivity) {
        v = (Vibrator) reactActivity.getSystemService(Context.VIBRATOR_SERVICE);
        v.vibrate(2000);
    }

    public static void startVibrateContext(Context context) {
        v = (Vibrator) context.getSystemService(Context.VIBRATOR_SERVICE);
        v.vibrate(2000);
    }

    public static void stopVibrate() {
        if(v != null) {
            v.cancel();
        }
    }

    public static String getDeivceId() {

        String android_id = Settings.Secure.getString(context.getContentResolver(), Settings.Secure.ANDROID_ID);
        return android_id;

    }

    public static void requestPermission(ReactContext reactActivity) {

        boolean flag = false;
        ArrayList<String> permissions = new ArrayList<>();
        if (ContextCompat.checkSelfPermission(reactActivity,
                Manifest.permission.CAMERA)
                != PackageManager.PERMISSION_GRANTED) {
            permissions.add(Manifest.permission.CAMERA);
            flag = true;
        }
        if (ContextCompat.checkSelfPermission(reactActivity,
                Manifest.permission.RECORD_AUDIO)
                != PackageManager.PERMISSION_GRANTED) {
            permissions.add(Manifest.permission.RECORD_AUDIO);
            flag = true;
        }
        if (ContextCompat.checkSelfPermission(reactActivity,
                Manifest.permission.READ_EXTERNAL_STORAGE)
                != PackageManager.PERMISSION_GRANTED) {
            permissions.add(Manifest.permission.READ_EXTERNAL_STORAGE);
            flag = true;
        }
        if (ContextCompat.checkSelfPermission(reactActivity,
                Manifest.permission.READ_CONTACTS)
                != PackageManager.PERMISSION_GRANTED) {
            permissions.add(Manifest.permission.READ_CONTACTS);
            flag = true;
        }
//        if (ContextCompat.checkSelfPermission(reactActivity,
//                Manifest.permission.SYSTEM_ALERT_WINDOW)
//                != PackageManager.PERMISSION_GRANTED) {
//            permissions.add(Manifest.permission.SYSTEM_ALERT_WINDOW);
//            flag = true;
//            checkPermission(reactActivity);
//        }

        if(flag) {
            String[] permissionsTmp = new String[permissions.toArray().length];
            for(int i = 0 ; i < permissions.toArray().length ; i ++) {
                permissionsTmp[i] = permissions.get(i);
            }
            ActivityCompat.requestPermissions(reactActivity.getCurrentActivity(),
                    permissionsTmp,
                    MY_PERMISSIONS_REQUEST);
        }

    }

    public static void checkPermission(ReactContext reactActivity) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            if (!Settings.canDrawOverlays(reactActivity)) {
                Intent intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                        Uri.parse("package:" + reactActivity.getPackageName()));
                reactActivity.startActivityForResult(intent, ACTION_MANAGE_OVERLAY_PERMISSION_REQUEST_CODE, null);
            }
        }
    }

    public static Boolean checkRecordPermission(ReactContext reactActivity) {

        int permissionCheck = ContextCompat.checkSelfPermission(reactActivity,
                Manifest.permission.RECORD_AUDIO);
        return (permissionCheck != -1);

    }

    public static Boolean checkCameraPermission(ReactContext reactActivity) {

        int permissionCheck = ContextCompat.checkSelfPermission(reactActivity,
                Manifest.permission.CAMERA);
        return (permissionCheck != -1);

    }

    public static Boolean checkPhotoEnabled(ReactContext reactActivity) {

        int permissionCheck = ContextCompat.checkSelfPermission(reactActivity, Manifest.permission.READ_EXTERNAL_STORAGE);
        return (permissionCheck != -1);

    }


    public static void gotoSettingPermission(ReactContext reactActivity) {

        Intent intent = new Intent();
        intent.setAction(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        Uri uri = Uri.fromParts("package", reactActivity.getPackageName(), null);
        intent.setData(uri);
        reactActivity.startActivity(intent);

    }

    public static void exitApp() {
        //System.exit(0);
        //android.os.Process.killProcess(android.os.Process.myPid());
        try{
            ExitActivity.exitApplication(context);
        }catch(Exception ex){

        }
    }

    public static void updateBadge(int badgeNumb) {
        ShortcutBadger.applyCount(context, badgeNumb);
    }

}
