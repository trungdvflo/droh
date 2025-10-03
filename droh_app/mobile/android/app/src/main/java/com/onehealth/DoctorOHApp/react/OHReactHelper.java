package com.onehealth.DoctorOHApp.react;

import android.Manifest;
import android.app.AlarmManager;
import android.app.AlertDialog;
import android.app.Dialog;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.hardware.Camera;
import android.location.LocationManager;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.AsyncTask;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.Message;
import android.os.Vibrator;
import android.provider.Settings;
import android.support.v4.app.ActivityCompat;
import android.support.v4.content.ContextCompat;
import android.support.v4.content.LocalBroadcastManager;
import android.telephony.TelephonyManager;
import android.text.TextUtils;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import com.onehealth.DoctorOHApp.Alarm.AlarmReceiver;
import com.onehealth.DoctorOHApp.ExitActivity;
import com.onehealth.DoctorOHApp.R;
import com.onehealth.DoctorOHApp.StepCounter.StepService;
import com.facebook.react.bridge.Callback;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;
import com.hieuvp.fingerprint.ReactNativeFingerprintScannerModule;
import com.wei.android.lib.fingerprintidentify.FingerprintIdentify;
import com.wei.android.lib.fingerprintidentify.base.BaseFingerprint;

import org.json.JSONObject;

import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.Map;
import java.util.TimeZone;

import me.leolin.shortcutbadger.ShortcutBadger;

import static android.content.Context.ALARM_SERVICE;
import static com.facebook.react.bridge.UiThreadUtil.runOnUiThread;
import static com.hieuvp.fingerprint.ReactNativeFingerprintScannerModule.MAX_AVAILABLE_TIMES;

/**
 * Created by DQV on 3/8/17.
 */

public class OHReactHelper {


    public static Context context;
    public static final String OH_BROADCAST_EVENT = "OH_BROADCAST_EVENT";
    public static final String OH_BROADCAST_DATA = "OH_BROADCAST_DATA";
    public static final String OH_EVENT_NAME = "OH_EVENT_NAME";
    public static final int MY_PERMISSIONS_REQUEST = 100;

    public static final int MAX_AVAILABLE_TIMES = Integer.MAX_VALUE;

    private static FingerprintIdentify mFingerprintIdentify;

    public static Dialog dialog;

    public static Camera cam = null;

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

    public static void stopRing() {
        if(mp != null) {
            mp.stop();
        }
    }

    public static void startVibrate(ReactContext reactActivity) {
        v = (Vibrator) reactActivity.getSystemService(Context.VIBRATOR_SERVICE);
        //v.vibrate(400);
//        long[] pattern = {500,500,500,500,500};
//        v.vibrate(pattern, 200);
        v.vibrate(2000);
    }

    public static void stopVibrate() {
        if(v != null) {
            v.cancel();
        }
    }

    public static String getDeivceId() {

        String android_id = "";

        if(context != null) {
            android_id = Settings.Secure.getString(context.getContentResolver(), Settings.Secure.ANDROID_ID);
        }

        return android_id;

    }

    public static String getDeviceImei() {
        String res = "";
        try{
            TelephonyManager mTelephonyManager = (TelephonyManager) context.getSystemService(Context.TELEPHONY_SERVICE);
            res = mTelephonyManager.getDeviceId();
        }catch(Exception ex){ }
        return res;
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
                Manifest.permission.WRITE_EXTERNAL_STORAGE)
                != PackageManager.PERMISSION_GRANTED) {
            permissions.add(Manifest.permission.WRITE_EXTERNAL_STORAGE);
            flag = true;
        }
        if (ContextCompat.checkSelfPermission(reactActivity,
                Manifest.permission.ACCESS_FINE_LOCATION)
                != PackageManager.PERMISSION_GRANTED) {
            permissions.add(Manifest.permission.ACCESS_FINE_LOCATION);
            flag = true;
        }
        if (ContextCompat.checkSelfPermission(reactActivity,
                Manifest.permission.READ_PHONE_STATE)
                != PackageManager.PERMISSION_GRANTED) {
            permissions.add(Manifest.permission.READ_PHONE_STATE);
            flag = true;
        }
        if (ContextCompat.checkSelfPermission(reactActivity,
                Manifest.permission.READ_CONTACTS)
                != PackageManager.PERMISSION_GRANTED) {
            permissions.add(Manifest.permission.READ_CONTACTS);
            flag = true;
        }
        if(flag) {
            try {
                String[] permissionsTmp = new String[permissions.toArray().length];
                for(int i = 0 ; i < permissions.toArray().length ; i ++) {
                    permissionsTmp[i] = permissions.get(i);
                }
                ActivityCompat.requestPermissions(reactActivity.getCurrentActivity(),
                        permissionsTmp,
                        MY_PERMISSIONS_REQUEST);
            } catch (Exception ex) {
                ex.printStackTrace();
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

    public static Boolean checkLocationServiceEnabled(ReactContext reactActivity) {

        LocationManager locationManager = null;
        boolean gps_enabled= false,network_enabled = false;

        if(locationManager ==null)
            locationManager = (LocationManager) context.getSystemService(Context.LOCATION_SERVICE);
        try{
            gps_enabled = locationManager.isProviderEnabled(LocationManager.GPS_PROVIDER);
        }catch(Exception ex){
            //do nothing...
        }

        try{
            network_enabled = locationManager.isProviderEnabled(LocationManager.NETWORK_PROVIDER);
        }catch(Exception ex){
            //do nothing...
        }

        return gps_enabled || network_enabled;
    }

    public static Boolean checkLocationAppPermission(ReactContext reactActivity) {
        if (android.os.Build.VERSION.SDK_INT >= 23 &&
                ContextCompat.checkSelfPermission( reactActivity, android.Manifest.permission.ACCESS_FINE_LOCATION ) != PackageManager.PERMISSION_GRANTED &&
                ContextCompat.checkSelfPermission( reactActivity, android.Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            return false;
        }
        return true;
    }

    public static Boolean checkReadPhoneStatePermission(ReactContext reactActivity) {

        int permissionCheck = ContextCompat.checkSelfPermission(reactActivity, Manifest.permission.READ_PHONE_STATE);
        return (permissionCheck != -1);

    }

    public static Boolean checkReadExternalStoragePermission(ReactContext reactActivity) {

        int permissionCheck = ContextCompat.checkSelfPermission(reactActivity, Manifest.permission.READ_EXTERNAL_STORAGE);
        return (permissionCheck != -1);

    }

    public static void requestReadExternalStoragePermission(ReactContext reactActivity) {
        ActivityCompat.requestPermissions(reactActivity.getCurrentActivity(), new String[]{Manifest.permission.READ_EXTERNAL_STORAGE}, MY_PERMISSIONS_REQUEST);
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

    public static void gotoSettingLocationService(ReactContext reactActivity) {

        Intent intent = new Intent( Settings.ACTION_LOCATION_SOURCE_SETTINGS);
        intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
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

    public static void clearNotification(ReactContext reactActivity) {
        NotificationManager notificationManager = (NotificationManager)reactActivity.getSystemService(Context.NOTIFICATION_SERVICE);
        notificationManager.cancelAll();
    }

    public static void toggleFlash(ReactContext reactActivity) {
        try {
            if (reactActivity.getPackageManager().hasSystemFeature(
                    PackageManager.FEATURE_CAMERA_FLASH)) {
                cam = Camera.open();
                Camera.Parameters p = cam.getParameters();
                p.setFlashMode(Camera.Parameters.FLASH_MODE_TORCH);
                cam.setParameters(p);
                cam.startPreview();
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public static Boolean checkReadContactsPermission(ReactContext reactActivity) {

        int permissionCheck = ContextCompat.checkSelfPermission(reactActivity, Manifest.permission.READ_CONTACTS);
        return (permissionCheck != -1);

    }

    private static FingerprintIdentify getFingerprintIdentify(ReactContext reactActivity) {
        if (mFingerprintIdentify != null) {
            return mFingerprintIdentify;
        }
        mFingerprintIdentify = new FingerprintIdentify(reactActivity.getCurrentActivity(),
                new BaseFingerprint.FingerprintIdentifyExceptionListener() {
                    @Override
                    public void onCatchException(Throwable exception) {
                    }
                });
        return mFingerprintIdentify;
    }

    private static String getErrorMessage(ReactContext reactActivity) {
        if (!getFingerprintIdentify(reactActivity).isHardwareEnable()) {
            return "FingerprintScannerNotSupported";
        } else if (!getFingerprintIdentify(reactActivity).isRegisteredFingerprint()) {
            return "FingerprintScannerNotEnrolled";
        } else if (!getFingerprintIdentify(reactActivity).isFingerprintEnable()) {
            return "FingerprintScannerNotAvailable";
        }
        return null;
    }

    public static void authenticateFingerprint(final ReactContext reactActivity, final Promise promise) {

        final String errorMessage = getErrorMessage(reactActivity);
        if (errorMessage != null) {
            promise.reject(errorMessage, errorMessage);
            release(reactActivity);
            return;
        }

        runOnUiThread(new Runnable(){
            @Override
            public void run() {
                    dialog = new Dialog(reactActivity.getCurrentActivity()); // Context, this, etc.
                    dialog.setContentView(R.layout.dialog_finger);
                    dialog.setCanceledOnTouchOutside(false);
                    dialog.show();
                    Button btnPassword = (Button) dialog.findViewById(R.id.dialog_password);
                    btnPassword.setOnClickListener(new View.OnClickListener() {
                        @Override
                        public void onClick(View view) {
                            dialog.dismiss();
//                            release(reactActivity);
                        }
                    });
                    dialog.setOnDismissListener(new DialogInterface.OnDismissListener() {
                        @Override
                        public void onDismiss(DialogInterface dialogInterface) {
                            release(reactActivity);
                        }
                    });
                    Button btnCancel = (Button) dialog.findViewById(R.id.dialog_cancel);
                    btnCancel.setOnClickListener(new View.OnClickListener() {
                        @Override
                        public void onClick(View view) {
                            dialog.dismiss();
//                            release(reactActivity);
                        }
                    });
                    getFingerprintIdentify(reactActivity).resumeIdentify();
                    getFingerprintIdentify(reactActivity).startIdentify(MAX_AVAILABLE_TIMES, new BaseFingerprint.FingerprintIdentifyListener() {
                        @Override
                        public void onSucceed() {
                            release(reactActivity);
                            dialog.dismiss();
                            promise.resolve(true);
                        }

                        @Override
                        public void onNotMatch(int availableTimes) {
                            runOnUiThread(new Runnable() {
                                @Override
                                public void run() {
                                    final LinearLayout llIconFinger = (LinearLayout) dialog.findViewById(R.id.ll_dialog_body);
                                    final TextView tvFinger = (TextView) dialog.findViewById(R.id.dialog_body_sensor);
                                    final Animation mShakeAnimation = AnimationUtils.loadAnimation(reactActivity, R.anim.shake_animation);
                                    tvFinger.setText(R.string.dialog_text_sensor_retry);
                                    llIconFinger.startAnimation(mShakeAnimation);
                                    v = (Vibrator) reactActivity.getSystemService(Context.VIBRATOR_SERVICE);
                                    v.vibrate(200);
                                }
                            });
                        }

                        @Override
                        public void onFailed() {
                            dialog.dismiss();
                            release(reactActivity);
                            promise.reject("AuthenticationFailed", "AuthenticationFailed");
                        }
                    });
            }
        });



    }

    public static void dismissDialogFingerprint(final ReactContext reactActivity) {
        if(dialog != null) {
            dialog.dismiss();
            dialog = null;
            release(reactActivity);
        }
    }

    public static void release(ReactContext reactActivity) {
        getFingerprintIdentify(reactActivity).cancelIdentify();
        mFingerprintIdentify = null;
    }

    public static Boolean isSensorAvailableFingerprint(final ReactContext reactActivity) {
        String errorMessage = getErrorMessage(reactActivity);
        if (errorMessage != null) {
            return false;
        } else {
            return true;
        }
    }

    public static void scheduleLocalNotification(final ReactContext reactActivity, ReadableMap jsonObject) {

        //Parse Json
        String repeatInterval = "";
        if(jsonObject.hasKey("repeatInterval")) {
            repeatInterval = jsonObject.getString("repeatInterval");
        }
        String category = "";
        if(jsonObject.hasKey("category")) {
            category = jsonObject.getString("category");
        }
        String alertTitle = "";
        if(jsonObject.hasKey("alertTitle")) {
            alertTitle = jsonObject.getString("alertTitle");
        }
        ReadableMap userInfo = null;
        if(jsonObject.hasKey("userInfo")) {
            userInfo = jsonObject.getMap("userInfo");
        }
        int id = 0;
        if(userInfo != null && userInfo.hasKey("id")) {
            id = userInfo.getInt("id");
        }
        String alertBody = "";
        if(jsonObject.hasKey("alertBody")) {
            alertBody = jsonObject.getString("alertBody");
        }
        Date fireDate = new Date();
        String sfireDate = "";
        if(jsonObject.hasKey("fireDate")) {
            sfireDate = jsonObject.getString("fireDate");
            SimpleDateFormat dateFormat = new SimpleDateFormat("dd/MM/yyyy, hh:mm a", Locale.US);
            try {
                fireDate = dateFormat.parse(sfireDate);
            } catch ( Exception ex){
                Log.e("error 11: ", ex.toString());
            }
        }

        Intent notificationIntent = new Intent(reactActivity, AlarmReceiver.class);
        notificationIntent.putExtra("repeatInterval", repeatInterval);
        notificationIntent.putExtra("category", category);
        notificationIntent.putExtra("alertTitle", alertTitle);
        notificationIntent.putExtra("id", id);
        notificationIntent.putExtra("alertBody", alertBody);
        notificationIntent.putExtra("fireDate", sfireDate);

        AlarmManager alarmManager = (AlarmManager) reactActivity.getSystemService(ALARM_SERVICE);
        PendingIntent broadcast = PendingIntent.getBroadcast(reactActivity, id, notificationIntent, PendingIntent.FLAG_UPDATE_CURRENT);

        Date nowDate = new Date();
        if(repeatInterval != null && repeatInterval.equals("day")) { // Repeat Every Day
            long firstTime = nowDate.getTime();
            int hour = fireDate.getHours() - nowDate.getHours();
            int minute = fireDate.getMinutes() - nowDate.getMinutes();
            if(hour > 0 || (hour == 0 && minute > 0)){
                firstTime = firstTime + ( hour*60*60*1000 + minute*60*1000);
            } else {
                firstTime = firstTime + ( 24*60*60*1000);
            }
            alarmManager.setRepeating(AlarmManager.RTC_WAKEUP, firstTime, AlarmManager.INTERVAL_DAY, broadcast);
        } else {    // No Repeat
            if(fireDate.getTime() > nowDate.getTime()){
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                    alarmManager.setExact(AlarmManager.RTC_WAKEUP, fireDate.getTime(), broadcast);
                }
            }
        }
    }

    public static void scheduleLocalNotificationClear(final ReactContext reactActivity, int uniqueno) {
        Intent intentlocal = new Intent(reactActivity, AlarmReceiver.class);
        PendingIntent pilocal = PendingIntent.getBroadcast(reactActivity, uniqueno, intentlocal, 0);
        AlarmManager alarmManager = (AlarmManager) reactActivity.getSystemService(ALARM_SERVICE);
        alarmManager.cancel(pilocal);
        pilocal.cancel();
    }

    public static void scheduleLocalNotificationClearAll(final ReactContext reactActivity, int uniqueno) {
        for(int i = 0 ; i <= uniqueno ; i++) {
            Intent intentlocal = new Intent(reactActivity, AlarmReceiver.class);
            PendingIntent pilocal = PendingIntent.getBroadcast(reactActivity, i, intentlocal, 0);
            AlarmManager alarmManager = (AlarmManager) reactActivity.getSystemService(ALARM_SERVICE);
            alarmManager.cancel(pilocal);
            pilocal.cancel();
        }
    }

    public static int getStepsCount(){
        int steps = StepService.stepsCount;
        return steps;
    }

    public static void startStepService(final ReactContext reactActivity){
        reactActivity.startService(new Intent(reactActivity, StepService.class));
    }

    public static void stopStepService(final ReactContext reactActivity){
        reactActivity.stopService(new Intent(reactActivity, StepService.class));
    }

}


