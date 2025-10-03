package com.basicproject.notification;

import android.app.KeyguardManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.AsyncTask;
import android.os.Build;
import android.os.CountDownTimer;
import android.os.Handler;
import android.os.PowerManager;
import android.provider.Settings;
import android.support.v4.content.LocalBroadcastManager;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.app.NotificationChannel;

import com.basicproject.MainActivity;
import com.basicproject.R;
import com.basicproject.incomingcall.IncomingcallActivity;
import com.basicproject.react.OHReactHelper;
import com.basicproject.react.OHReactToNativeModule;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.InputStream;
import java.net.URL;
import java.net.URLConnection;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.List;
import java.util.TimeZone;
import java.util.Timer;
import java.util.TimerTask;
import java.util.concurrent.ExecutionException;

import de.hdodenhof.circleimageview.CircleImageView;
import com.github.nkzawa.socketio.client.IO;
import com.github.nkzawa.socketio.client.Socket;

import static android.support.v4.app.NotificationCompat.*;
import static com.facebook.react.bridge.UiThreadUtil.runOnUiThread;
import static com.basicproject.incomingcall.IncomingcallActivity.flagDestroy;

import me.leolin.shortcutbadger.ShortcutBadger;

/**
 * Created by DQV on 23/03/2017.
 */
public class OHFirebaseMessagingService extends FirebaseMessagingService {
    private static final String TAG = "OHFirebaseMessagingService";

    private SQLiteDatabase db;

    private Timer myTimer;
    private Timer myTimerStart;
    private Timer myTimerCancle;

    private static WindowManager mWindowManager;
    private static View[] mView;

    public static boolean appOpened = false;

    private JSONObject obj;
//    private Handler handler = new Handler();

    private PowerManager mPowerManager;
    private PowerManager.WakeLock mWakeLock;
    public static List<String> roomCancelArray = new ArrayList<String>();

    @Override
    public void onMessageReceived(RemoteMessage remoteMessage) {

        if (remoteMessage.getData() != null && !remoteMessage.getData().isEmpty()) {

            String json = remoteMessage.getData().toString();
            Log.v("Notification",json);
            try {

                obj = new JSONObject(json);

                try{
                    String extra = ((JSONObject)obj.get("data")).get("extra").toString();
                    JSONObject jsonObj = new JSONObject(extra);
                    String badgestr = jsonObj.get("badge").toString();
                    int badgenumb = Integer.parseInt(badgestr);
                    setBadge(getApplicationContext(), badgenumb);
                } catch (Exception ex) {
                    Log.e("Badge", "Error Badge : " + ex.toString());
                }

                String type = ((JSONObject)obj.get("data")).get("type").toString();
                Log.v("Notification_type",type);
                switch (type) {
                    //Cuoc goi
                    case "2" : {
                        Boolean allow = getNotiSysConfig();
                        if (allow){
                            //showNotificationVideoCall(this, obj, 2);
                        }
                        flagDestroy = false;
                        sendBroadcastUpdateNoti();

                        mPowerManager = (PowerManager) getSystemService(Context.POWER_SERVICE);
                        mWakeLock = mPowerManager.newWakeLock(PowerManager.SCREEN_DIM_WAKE_LOCK | PowerManager.ACQUIRE_CAUSES_WAKEUP, "Service");
                        acquireWakeLock();

                        runOnUiThread(new Runnable() {

                            @Override
                            public void run() {
                                final Handler handler = new Handler();
                                handler.postDelayed(new Runnable() {
                                    @Override
                                    public void run() {
                                        showScreenActivity(getApplicationContext(), obj);
                                    }
                                }, 800);

                            }
                        });

                        break;
                    }
                    //Huy cuoc goi
                    case "3" : {
                        Intent intent = new Intent("cancel_incoming_call");
                        LocalBroadcastManager localBroadcastManager=LocalBroadcastManager.getInstance(getApplicationContext());
                        localBroadcastManager.sendBroadcast(intent);
                        sendBroadcastUpdateNoti();
                        sendBroadcastIncomingCancel(obj);
                        break;
                    }
                    //Chat
                    case "4" : {
                        Boolean allow = getNotiSysConfig();
                        if (allow){
                            showNotification(this, obj, 1);
                        }
                        sendBroadcastUpdateChat();
//                        Timer t = new Timer();
//                        final String finalData = obj.get("data").toString();
//                        t.schedule(new TimerTask() {
//                                       @Override
//                                       public void run() {
//                                           OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "onClickNotification", finalData);
//                                       }
//                                   },
//                                2000);
                        break;
                    }
                    //Logout
                    case "15" : {
                        sendBroadcastLogout();
                        break;
                    }
                    //Active User
                    case "9" :{
                        Boolean allow = getNotiSysConfig();
                        if (allow){
                            showNotification(this, obj, 1);
                        }
                        sendBroadcastActiveUser();
                        sendBroadcastUpdateNoti();
                        break;
                    }
                    //Thong tin
                    case "1" :
                    //Toa thuoc
                    case "5" :
                    //Napas
                    case "6" :
                    //Coupon
                    case "7" :
                    //Nhan cau hoi
                    case "10" :
                    //Nhan cau tra loi
                    case "11" :
                    //KQ CLS
                    case "16" :
                    // Rating Detail
                    case "18" :
                    //Thông báo đăng kí lich khám
                    case "23" :
                    //Bác sĩ xác nhận lịch khám tai nha.
                    case "24" :
                    //Hoàn tất khám tai nha.
                    case "25" :
                    //Hủy lịch kham.
                    case "26" :
                    case "27" :
                    // Thông báo cho bác sĩ sau khi bác sĩ đăng ký lịch khám tại nhà.
                    case "28" :
                    case "100":     // Post
                    {
                        Boolean allow = getNotiSysConfig();
                        if (allow){
                            showNotification(this, obj, 1);
                        }
                        sendBroadcastUpdateNoti();
//                        Timer t = new Timer();
//                        final String finalData = obj.get("data").toString();
//                        t.schedule(new TimerTask() {
//                                       @Override
//                                       public void run() {
//                                           OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "onClickNotification", finalData);
//                                       }
//                                   },
//                                2000);
                        break;
                    }
                    case "101":     // Like
                    case "102":     // Comment
                    case "103":     // Follow
                    case "104":     // TagName
                    case "110":     // Birthday
                    case "300" :    // BMI PT
                    {
                        Boolean allow = getNotiSysConfig();
                        if (allow){
                            showNotification(this, obj, 1);
                        }
                        sendBroadcastUpdateNoti();
                        break;
                    }
                    case "301" :    // BMI COMMENT
                    {
                        Boolean allow = getNotiSysConfig();
                        if (allow){
                            showNotification(this, obj, 1);
                        }
                        sendBroadcastUpdateNoti();
                        setUpdateHealthTrackingBadge();
                        break;
                    }
                    case "35" : //Bao so cuoc gọi nho
                    {
                        Boolean allow = getNotiSysConfig();
                        if (allow){
                            showNotification(this, obj, 1);
                        }
                        sendBroadcastUpdateNoti();
                        break;
                    }
                }

                Log.d("JSON Noti", obj.toString());

            } catch (Throwable t) {
                if(db != null) db.close();
                Log.e("JSON Noti", "Could not parse malformed JSON: \"" + json + "\"");
            }

        }
    }

    private void acquireWakeLock() {
        try {
            mWakeLock.acquire();
        }
        catch (Exception e) {
            e.printStackTrace();
        }
    }

    private void releaseWakeLock() {
        try {
            mWakeLock.release();
        }
        catch (Exception e) {

        }
    }

    public void setUpdateHealthTrackingBadge(){
        OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "updateHealthTrackingBadge", "");
    }

    public void setDbNotification(JSONObject obj) {
        try {
            String id = Long.toString(System.nanoTime());
            String title = ((JSONObject)obj.get("data")).get("title").toString();
            String body = ((JSONObject)obj.get("data")).get("body").toString();
            String type = ((JSONObject)obj.get("data")).get("type").toString();
            String extra = ((JSONObject)obj.get("data")).get("extra").toString();
            String time = String.valueOf(System.currentTimeMillis());

            String _extra = extra.replaceAll("'","\'");
            _extra = extra.replaceAll("\"","\'");

            db = openOrCreateDatabase("DoctorOH.db", Context.MODE_PRIVATE, null);
            db.execSQL("CREATE TABLE IF NOT EXISTS Notification(id VARCHAR, title VARCHAR, body VARCHAR, type VARCHAR, extra VARCHAR, time VARCHAR, isreaded VARCHAR);");

            Cursor res = db.rawQuery("SELECT * FROM Notification", null);
            int value = res.getColumnIndex("isseen");
            if (value == -1) {
                db.execSQL("ALTER TABLE Notification ADD COLUMN isseen VARCHAR DEFAULT 0");
            }

            db.execSQL("INSERT INTO Notification VALUES(\"" + id + "\",\"" + title + "\",\"" + body + "\",\"" + type + "\",\"" + _extra + "\",\"" + time + "\",\"" + "0" + "\",\"" + "0" + "\");");
            db.close();
        } catch (Exception ex) {
            if(db != null) db.close();
            ex.printStackTrace();
        }
    }

    public void setDbChat(JSONObject obj) {
        try {

            String extra = ((JSONObject)obj.get("data")).get("extra").toString();
            String body = ((JSONObject)obj.get("data")).get("body").toString();
            String type = (((JSONObject)obj.get("data")).get("type") != null) ? ((JSONObject)obj.get("data")).get("type").toString() : "";

            JSONObject extraData = new JSONObject(((JSONObject)obj.get("data")).get("extra").toString());

            //JSONObject extraData = (JSONObject) ((JSONObject)obj.get("data")).get("extra");

            JSONObject userToData = (JSONObject) extraData.get("userTo");
            JSONObject userFromData = (JSONObject) extraData.get("userFrom");

            String roomid = extraData.get("roomId").toString();
            String id = extraData.get("id").toString();
            String text = body;
            String createat = extraData.get("createdAt").toString();
            String userid = userToData.get("username").toString();
            String username = userToData.get("last_name").toString() + " " + userToData.get("first_name").toString();
            String useravatar = userToData.get("avatar").toString();
            String userfromid = userFromData.get("username").toString();
            String userfromname = userFromData.get("last_name").toString() + " " + userFromData.get("first_name").toString();
            String userfromavatar = userFromData.get("avatar").toString();
            String image = extraData.get("image").toString();
            String isreaded = "0";
            String typeExtra = "";
            try {
                typeExtra = (extraData.get("type") != null) ? extraData.get("type").toString() : "'";
            } catch (Exception ex) {
                typeExtra = "";
            }
            TimeZone tz = TimeZone.getTimeZone("Etc/GMT");
            Calendar cal = Calendar.getInstance(tz);
            SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'");
            sdf.setCalendar(cal);
            cal.setTime(sdf.parse(createat));
            Date date = cal.getTime();

            db = openOrCreateDatabase("DoctorOH.db", Context.MODE_PRIVATE, null);
            db.execSQL("CREATE TABLE IF NOT EXISTS Messages (roomid text, id text, text text, createat text, userid text, username text, useravatar text, userfromid text, userfromname text, userfromavatar text, image text, isreaded text, type text)");
            //db.execSQL("INSERT INTO Messages VALUES(\"" + Long.parseLong(roomid) + "\",\"" + id + "\",\"" + text + "\",\"" + date.getTime() + "\",\"" + userid + "\",\"" + username + "\",\"" + useravatar + "\",\"" + userfromid + "\",\"" + userfromname + "\",\"" + userfromavatar + "\",\"" + image + "\",\"" + isreaded + "\");");
            db.execSQL("INSERT INTO Messages VALUES(\"" + Long.parseLong(roomid) + "\",\"" + id + "\",\"" + text + "\",\"" + date.getTime() + "\",\"" + userfromid + "\",\"" + userfromname + "\",\"" + userfromavatar + "\",\"" + userfromid + "\",\"" + userfromname + "\",\"" + userfromavatar + "\",\"" + image + "\",\"" + isreaded + "\",\"" + typeExtra + "\");");
            db.close();
        } catch (Exception ex) {
            if(db != null) db.close();
            ex.printStackTrace();
        }
    }

    public Boolean getNotiInfoConfig() {
        Boolean result = false;
        try {
            db = openOrCreateDatabase("DoctorOH.db", Context.MODE_PRIVATE, null);
            Cursor res = db.rawQuery("SELECT value FROM Params WHERE key = 'NotiInfo'", null);
            res.moveToFirst();
            if(res.getCount() == 0) {
                result = true;
            } else {
                while (res.isAfterLast() == false) {
                    result = (Boolean.parseBoolean(res.getString(res.getColumnIndex("value"))) || res.getString(res.getColumnIndex("value")).equals(""));
                    res.moveToNext();
                }
            }
        } catch (Exception ex) {
            result = true;
            ex.printStackTrace();
        }
        return result;
    }

    public Boolean getNotiSysConfig() {
        Boolean result = false;
        try {
            db = openOrCreateDatabase("DoctorOH.db", Context.MODE_PRIVATE, null);
            Cursor res = db.rawQuery("SELECT value FROM Params WHERE key = 'NotiSys'", null);
            res.moveToFirst();
            if(res.getCount() == 0) {
                result = true;
            } else {
                while (res.isAfterLast() == false) {
                    result = (Boolean.parseBoolean(res.getString(res.getColumnIndex("value"))) || res.getString(res.getColumnIndex("value")).equals(""));
                    res.moveToNext();
                }
            }
        } catch (Exception ex) {
            result = true;
            ex.printStackTrace();
        }
        return result;
    }

    public void showScreenActivity(Context context, JSONObject obj) {

        JSONObject extraData = null;
        try {
            extraData = new JSONObject(((JSONObject)obj.get("data")).get("extra").toString());
        } catch (JSONException e) {
            e.printStackTrace();
        }

        String roomID = extraData.optString("roomID");

        if(roomCancelArray.indexOf(roomID) != -1) {

        } else {
            roomCancelArray.clear();
            OHReactHelper.startVibrateContext(getApplicationContext());
            Intent intent=new Intent(context, IncomingcallActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP);
            intent.putExtra(IncomingcallActivity.OH_INCOMING_CALL_EXTRA, obj.toString());
            context.startActivity(intent);
        }

    }

    private void showDialogIncomingCall(final Context _context, final JSONObject obj){

        mWindowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
        mView = new View[]{View.inflate(_context, R.layout.activity_incoming_call, null)};

        //Get Username Avatar

        String username = getResources().getString(R.string.incoming_name);
        String useravatar = "";
        String toSocket = "";

        try {
            JSONObject extraData = new JSONObject(((JSONObject)obj.get("data")).get("extra").toString());
            JSONObject userFromData = (JSONObject) extraData.get("from_user");
            username = userFromData.get("last_name").toString() + " " + userFromData.get("first_name").toString();
            toSocket = extraData.get("from_socket").toString();
            useravatar = userFromData.get("avatar").toString();
            try {
                useravatar = ((JSONObject)userFromData.get("avatar")).get("url").toString();
            } catch (Exception ex) {
                ex.printStackTrace();
                useravatar = "";
            }
        } catch (Exception ex) {
            if(db != null) db.close();
            ex.printStackTrace();
        }

        LinearLayout ll_decline_call = (LinearLayout) mView[0].findViewById(R.id.ll_decline_call);
        TextView et_name = (TextView) mView[0].findViewById(R.id.et_name);
        et_name.setText(username);

        CircleImageView civ_profile = (de.hdodenhof.circleimageview.CircleImageView) mView[0].findViewById(R.id.civ_profile);
        if(!useravatar.equals("")) {
            AsyncTask<String, Void, Bitmap> image = new GetImageBitmap().execute(useravatar);
            try {
                civ_profile.setImageBitmap(image.get());
            } catch (InterruptedException e) {
                e.printStackTrace();
            } catch (ExecutionException e) {
                e.printStackTrace();
            }
        }

        final String finalToSocket = toSocket;
        View.OnClickListener onClickListenerDeclineCall = new View.OnClickListener() {
            @Override
            public void onClick(View view) {
                connectSocketDecline(finalToSocket);
//                closeDialogIncomingCall();
            }
        };

        ll_decline_call.setOnClickListener(onClickListenerDeclineCall);

        LinearLayout ll_accept_call = (LinearLayout) mView[0].findViewById(R.id.ll_accept_call);

        View.OnClickListener onClickListenerAcceptCall = new View.OnClickListener() {
            @Override
            public void onClick(View view) {

//                closeDialogIncomingCall();

                boolean lockPatternEnable = false;
                KeyguardManager keyguardManager = (KeyguardManager) _context.getSystemService(Context.KEYGUARD_SERVICE); //api 16+
                lockPatternEnable = keyguardManager.isKeyguardSecure();

                boolean lockScreenEnable = false;
                KeyguardManager myKM = (KeyguardManager) _context.getSystemService(Context.KEYGUARD_SERVICE);
                lockScreenEnable = myKM.inKeyguardRestrictedInputMode();

                Intent intent = new Intent(getApplicationContext(), MainActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                //intent.addFlags(Intent.FLAG_ACTIVITY_MULTIPLE_TASK);
                intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP);
                getApplicationContext().startActivity(intent);

                myTimer = new Timer();
                final boolean finalLockScreenEnable = lockScreenEnable;
                final boolean finalLockPatternEnable = lockPatternEnable;
                myTimer.schedule(new TimerTask() {
                    @Override
                    public void run() {
                        try {
                            if(finalLockScreenEnable && finalLockPatternEnable) {
                                OHReactHelper.startReact(OHReactToNativeModule._reactContext, "startActivityLockScreen", "OHVideoCall", ((JSONObject)obj.get("data")).toString(), null);
                            } else {
                                OHReactHelper.startReact(OHReactToNativeModule._reactContext, "startActivity", "OHVideoCall", ((JSONObject)obj.get("data")).toString(), null);
                            }
                            myTimer.purge();
                            myTimer.cancel();
                        }catch (Exception e){

                        }
                    }
                }, 4000);
            }
        };

        ll_accept_call.setOnClickListener(onClickListenerAcceptCall);

        //Start Ring_Bell
        OHReactHelper.startVibrateContext(_context);
        OHReactHelper.startRingContext(_context);

        try {


            if(Build.VERSION.SDK_INT >= 23) {
                if (!Settings.canDrawOverlays(_context)) {
                    Intent intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                            Uri.parse("package:" + getPackageName()));
                }
            } else {

            }


            final WindowManager.LayoutParams mLayoutParams = new WindowManager.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT, 0, 0,
                    WindowManager.LayoutParams.TYPE_SYSTEM_ERROR,
                    WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
                            | WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD
                            | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
                            | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                            | WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                            | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL
                            | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
                    PixelFormat.RGBA_8888);

            mView[0].setVisibility(View.VISIBLE);
            mWindowManager.addView(mView[0], mLayoutParams);
        } catch (Exception ex) {
            ex.printStackTrace();
            OHReactHelper.stopRing();
            OHReactHelper.stopVibrate();
        }

        myTimerCancle = new Timer();
        myTimerCancle.schedule(new TimerTask() {
            @Override
            public void run() {
                try {
//                    closeDialogIncomingCall();
                    myTimerCancle.purge();
                    myTimerCancle.cancel();
                }catch (Exception e){

                }
            }
        }, 40000);

    }

    class GetImageBitmap extends AsyncTask<String, Void, Bitmap> {

        private Exception exception;

        @Override
        protected Bitmap doInBackground(String... urls) {
            try {
                Bitmap bm = null;
                URL aURL = new URL(urls[0]);
                URLConnection conn = aURL.openConnection();
                conn.connect();
                InputStream is = conn.getInputStream();
                BufferedInputStream bis = new BufferedInputStream(is);
                bm = BitmapFactory.decodeStream(bis);
                bis.close();
                is.close();

                return bm;
            } catch (Exception e) {
                this.exception = e;

                return null;
            }
        }

        protected void onPostExecute(Bitmap feed) {
            // TODO: check this.exception
            // TODO: do something with the feed
        }
    }

//    public static void closeDialogIncomingCall() {
//        if(mView != null && mView[0] != null && mWindowManager != null){
//            mWindowManager.removeView(mView[0]);
//            mView[0] = null;
//        }
//        //Stop Ring_Bell
//        OHReactHelper.stopRing();
//        OHReactHelper.stopVibrate();
//    }

    private void connectSocketDecline(String toSocket) {
        String serverVideoCall = "http://mobile.onehealth.vn:3001";
        try {
            Socket mSocket = IO.socket(serverVideoCall);
            mSocket.connect();
            JSONObject obj = new JSONObject();
            obj.put("toSocket", toSocket);
            mSocket.emit("decline-from-client", obj);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public static void sendBroadcastIncoming(JSONObject obj) {
        try {
            OHReactHelper.startReact(OHReactToNativeModule._reactContext, "startActivity", "OHIncomingCall", ((JSONObject)obj.get("data")).toString(), null);
        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }

    public static void sendBroadcastIncomingCancel(JSONObject obj) {
        try {

            JSONObject extraData = new JSONObject(((JSONObject)obj.get("data")).get("extra").toString());
            String roomID = extraData.optString("roomID");
            roomCancelArray.add(roomID);

            //OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "updateNotiCancel", "updateNotiCancel");
        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }

    public static void sendBroadcastUpdateNoti() {
        try {
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "updateNoti", "getdata");
        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }

    public static void sendBroadcastCancelNapas() {
        try {
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "cancelNapas", "cancelNapas");
        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }

    public static void sendBroadcastUpdateChat() {
        try {
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "updateBadeMess", "getdata");
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "updateBadeMessMain", "getdata");
        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }

    public static void sendBroadcastActiveUser() {
        try {
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "updateActiveUser", "updateActiveUser");
        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }

    public static void sendBroadcastLogout() {
        try {
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "updateLogout", "getdata");
        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }

    public static void showNotificationVideoCall(Context context, JSONObject obj, int notificationID) {

        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        intent.putExtra("ohData", obj.toString());
        intent.putExtra("notificationID", String.valueOf(notificationID));

        long[] vibrate = new long[] { 1000, 1000, 1000, 1000, 1000 };

        PendingIntent pendingIntent = PendingIntent.getActivity(context, 0 , intent,PendingIntent.FLAG_UPDATE_CURRENT);

        Uri defaultSoundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);

        Builder notificationBuilder = null;
        try {
            notificationBuilder = new Builder(context)
                    .setContentTitle((CharSequence) ((JSONObject)obj.get("data")).get("title"))
                    .setContentText((CharSequence) ((JSONObject)obj.get("data")).get("body"))
                    .setColor(Color.parseColor("#1BB9EF"))
                    .setAutoCancel(true)
                    .setSound(defaultSoundUri)
                    .setVibrate(vibrate)
                    .setContentIntent(pendingIntent)
                    .setPriority(PRIORITY_MAX)
                    .setDefaults(Notification.DEFAULT_VIBRATE);
        } catch (JSONException e) {
            e.printStackTrace();
        }
        notificationBuilder.setSmallIcon(R.drawable.logo_doctor);

        NotificationManager notificationManager =
                (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        notificationManager.notify(notificationID, notificationBuilder.build());
    }

    public static void showNotification(Context context, JSONObject obj, int notificationID) {
        // int notiID = (int)(Math.random() * 9999 + 1); // min = 1, max = 9999
        CharSequence title = "";
        CharSequence content = "";
        try {
            title = (CharSequence) ((JSONObject)obj.get("data")).get("title");
            content = (CharSequence) ((JSONObject)obj.get("data")).get("body");
        } catch (Exception e) {
            e.printStackTrace();
        }
        Intent intent = new Intent(context, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        intent.putExtra("ohData", obj.toString());
        intent.putExtra("notificationID", String.valueOf(notificationID));
        PendingIntent pendingIntent = PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT);
        NotificationManager notificationManager = (NotificationManager) context.getSystemService(NOTIFICATION_SERVICE);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            String cancelId = "channel_" + notificationID;
            String name = "name_" + notificationID;
            NotificationChannel cannel = new NotificationChannel(cancelId, name, NotificationManager.IMPORTANCE_HIGH);
            cannel.setDescription(name);
            notificationManager.createNotificationChannel(cannel);
            Notification notification = new Notification.Builder(context, cancelId)
                    .setSmallIcon(R.drawable.ic_oh_noti)
                    .setLargeIcon(BitmapFactory.decodeResource(context.getResources(), R.mipmap.ic_launcher))
                    .setContentTitle(title)
                    .setContentText(content)
                    .setCategory(Notification.CATEGORY_MESSAGE)
                    .setAutoCancel(false)
                    .setContentIntent(pendingIntent)
                    .build();
            notificationManager.notify(notificationID, notification);
        } else {
            //TODO: set click action
            Uri defaultSoundUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            Builder notificationBuilder = new Builder(context)
                    .setContentTitle(title)
                    .setContentText(content)
                    .setSmallIcon(R.drawable.ic_oh_noti)
                    .setLargeIcon(BitmapFactory.decodeResource(context.getResources(), R.mipmap.ic_launcher))
                    .setColor(Color.parseColor("#1FC8A9"))
                    .setAutoCancel(true)
                    .setSound(defaultSoundUri)
                    .setContentIntent(pendingIntent)
                    .setPriority(PRIORITY_MAX)
                    .setDefaults(Notification.DEFAULT_VIBRATE);
            notificationManager.notify(notificationID, notificationBuilder.build());
        }
    }

    public static void setBadge(Context context, int badgenumb) {
        ShortcutBadger.applyCount(context, badgenumb);
    }
}
