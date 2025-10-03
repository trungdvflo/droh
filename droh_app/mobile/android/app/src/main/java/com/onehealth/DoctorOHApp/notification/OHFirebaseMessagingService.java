package com.onehealth.DoctorOHApp.notification;

import android.graphics.BitmapFactory;
import android.graphics.drawable.Icon;
import android.os.Bundle;
import android.os.Build;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.graphics.Color;
import android.media.RingtoneManager;
import android.net.Uri;
import android.util.Log;

import com.onehealth.DoctorOHApp.MainActivity;
import com.onehealth.DoctorOHApp.R;
import com.onehealth.DoctorOHApp.react.OHReactHelper;
import com.onehealth.DoctorOHApp.react.OHReactToNativeModule;
import com.facebook.react.bridge.JavaOnlyMap;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.ReadableNativeMap;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

import org.json.JSONException;
import org.json.JSONObject;

import java.text.DateFormat;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

import static android.support.v4.app.NotificationCompat.*;

import me.leolin.shortcutbadger.ShortcutBadger;

/**
 * Created by DQV on 23/03/2017.
 */
public class OHFirebaseMessagingService extends FirebaseMessagingService {
    private static final String TAG = "OHFirebaseMessagingService";

    SQLiteDatabase db;

    @Override
    public void onCreate() {
        super.onCreate();
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
    }

    @Override
    public void onMessageReceived(RemoteMessage remoteMessage) {

        Log.d("JSON Noti remoteMessage", remoteMessage.toString());

        if (remoteMessage.getData() != null && !remoteMessage.getData().isEmpty()) {

            String json = remoteMessage.getData().toString();

            try {
                JSONObject obj = new JSONObject(json);

                try {
                    String extra = ((JSONObject) obj.get("data")).get("extra").toString();
                    JSONObject jsonObj = new JSONObject(extra);
                    String badgestr = jsonObj.get("badge").toString();

                    int badgenumb = Integer.parseInt(badgestr);
                    setBadge(getApplicationContext(), badgenumb);
                } catch(Exception ex){
                    Log.d("Badge Exception", ex.getMessage());
                }
                String type = ((JSONObject)obj.get("data")).get("type").toString();

                switch (type) {
                    //Cuoc goi
                    case "2" : {
                        Boolean allow = getNotiSysConfig();
                        if (allow){
                            showNotificationVideoCall(this, obj, 2);
                        }
                        sendBroadcastUpdateNoti();
                        break;
                    }
                    //Huy cuoc goi
                    case "3" : {
                        break;
                    }
                    //Chat
                    case "4" : {
                        Boolean allow = getNotiSysConfig();
                        if (allow){
                            showNotification(this, obj, 1);
                        }
                        sendBroadcastUpdateChat();
                        break;
                    }
                    //Logout
                    case "15" : {
                        sendBroadcastLogout();
                        break;
                    }
                    //Báo bác sĩ đã online
                    case "34": {
                        Boolean allow = getNotiSysConfig();
                        if (allow){
                            showNotificationVideoCall(this, obj, 2);
                        }
                        sendBroadcastUpdateNoti();
                        break;
                    }
                    case "38" :     // Đặt khám tại bệnh viện - Đã đăng ký
                    {
                        Boolean allow = getNotiSysConfig();
                        if (allow){
                            showNotification(this, obj, 1);
                        }
                        sendBroadcastUpdateNoti();
                        setNotiLocalApptHospital(obj); // SET REMINDER
                        break;
                    }
                    // BMI COMMENT
                    case "301" :{
                        Boolean allow = getNotiSysConfig();
                        if (allow){
                            showNotification(this, obj, 1);
                        }
                        sendBroadcastUpdateNoti();
                        setUpdateHealthTrackingBadge();
                        break;
                    }
                    // BMI PT
                    case "300" :
                    // Point History
                    case "201" :
                    // Apply Promotion
                    case "200" :
                    // Admin Huy Toa Thuoc
                    case "37" :
					// Đăng ký khám tại nhà - Bác sĩ Refer
                    case "36" :
                    //Hoàn thành gói khám dịch vụ
                    case "33" :
                    //Hủy từ admin
                    case "32" :
                    //Xác nhận gói dich vụ từ admin.
                    case "31" :
                    //Thanh toán thành công trả trước gói dich vụ.
                    case "30" :
                    //Trả tiền lại do hủy cuộc khám.
                    case "27" :
                    //Hủy lịch kham.
                    case "26" :
                    //Hoàn tất khám tai nha.
                    case "25" :
                    //Bác sĩ xác nhận lịch khám tai nha.
                    case "24" :
                    //Thông báo đăng kí lich khám
                    case "23" :
                    //OneHealth Topup
                    case "22" :
                    //OneHealth Card
                    case "21" :
                    //callback to doctor
                    case "20" :
                    //1Pay
                    case "17" :
                    //Thanh toan CLS
                    case "14" :
                    // KQ CLS
                    case "16" :
                    //Thanh toan toa thuoc
                    case "13" :
                    //Nhan cau tra loi
                    case "11" :
                    //Nhan cau hoi
                    case "10" :
                    //CLS
                    case "8" :
                    //Coupon
                    case "7" :
                    //Napas
                    case "6" :
                    //Toa thuoc
                    case "5" :
                    //Thong tin
                    case "1" : {
                        Boolean allow = getNotiSysConfig();
                        if (allow){
                            showNotification(this, obj, 1);
                        }
                        sendBroadcastUpdateNoti();
                        break;
                    }
                    //Show Rating Doctor
                    case "29" : {
                        Boolean allow = getNotiSysConfig();
                        if (allow){
                            showNotification(this, obj, 1);
                        }
                        sendBroadcastUpdateNoti();
                        sendBroadcastRating(((JSONObject)obj.get("data")).toString());      // app openning : show rating doctor screen
                        break;
                    }

                    // TAKE BLOOD
                    case "400":
                    {
                        Boolean allow = getNotiSysConfig();
                        if (allow){
                            showNotification(this, obj, 1);
                        }
                        sendBroadcastUpdateNoti();
                        processTakeBlood(obj);
                        break;
                    }

                    // COLLECT PAYMENT
                    case "1001":
                    case "1002":
                    case "1003":

                    // DRUG ORDER
                    case "700": //
                    case "701": //
                    case "702": //
                    case "703": //
                    case "704": //
                    // Li xi
                    case "705":
                    {
                        Boolean allow = getNotiSysConfig();
                        if (allow){
                            showNotification(this, obj, 1);
                        }
                        sendBroadcastUpdateNoti();
                        break;
                    }

                    //SOCIAL NETWORK
                    case "100" : //Post
                    case "101" : //Like
                    case "102" : //Comment
                    case "103" : //Follow
                    case "104" : //mention(tag) user
                    case "110" : // Birthday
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

//            db.execSQL("CREATE TABLE IF NOT EXISTS Notification(id VARCHAR, title VARCHAR, body VARCHAR, type VARCHAR, extra VARCHAR, time VARCHAR, isreaded VARCHAR);");
            db.execSQL("CREATE TABLE IF NOT EXISTS Notification(id VARCHAR, title VARCHAR, body VARCHAR, type VARCHAR, extra VARCHAR, time VARCHAR, isreaded VARCHAR, isseen VARCHAR);");
            // check isseen column exists
            Cursor res = db.rawQuery("SELECT * FROM Notification", null);
            int value = res.getColumnIndex("isseen");
            if (value == -1) {
                db.execSQL("ALTER TABLE Notification ADD COLUMN isseen VARCHAR DEFAULT 0");
            }
//            db.execSQL("INSERT INTO Notification VALUES(\"" + id + "\",\"" + title + "\",\"" + body + "\",\"" + type + "\",\"" + _extra + "\",\"" + time + "\",\"" + "0" + "\");");
            db.execSQL("INSERT INTO Notification VALUES(\"" + id + "\",\"" + title + "\",\"" + body + "\",\"" + type + "\",\"" + _extra + "\",\"" + time + "\",\"" + "0" + "\",\"" + "0" + "\");");
            db.close();
        } catch (Exception ex) {
            if(db != null) db.close();
            ex.printStackTrace();
        }
    }

    public void setNotiLocalApptHospital(JSONObject obj){
        try {
            String extra = ((JSONObject) obj.get("data")).get("extra").toString();
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "createReminder", extra);
        } catch(Exception ex) {
            ex.printStackTrace();
        }
    }

    public void processTakeBlood(JSONObject obj){
        try {
            String extra = ((JSONObject) obj.get("data")).get("extra").toString();
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "processTakeBlood", extra);
        } catch(Exception ex) {
            ex.printStackTrace();
        }
    }

    public void setUpdateHealthTrackingBadge(){
        OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "updateHealthTrackingBadge", "");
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
            String username = userToData.get("first_name").toString() + " " + userToData.get("last_name").toString() ;
            String useravatar = userToData.get("avatar").toString();
            String userfromid = userFromData.get("username").toString();
            String userfromname = userFromData.get("first_name").toString() + " " + userFromData.get("last_name").toString() ;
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

    public static void sendBroadcastIncoming(JSONObject obj) {
        try {
            OHReactHelper.startReact(OHReactToNativeModule._reactContext, "startActivity", "OHIncomingCall", ((JSONObject)obj.get("data")).toString(), null);
        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }

    public static void sendBroadcastIncomingCancel() {
        try {
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "updateNotiCancel", "updateNotiCancel");
        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }

    public static void sendBroadcastUpdateNoti() {
        try {
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "updateNotiHome", "getdata");
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "updateNoti", "getdata");
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "updateBalance", "{}");
        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }

    public static void sendBroadcastRating(String data) {
        try {
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "onClickNotification", data);
        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }

    public static void sendBroadcastCancelPayment() {
        try {
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "cancelPayment", "cancelPayment");
        } catch (Exception ex) {
            ex.printStackTrace();
        }
    }

    public static void sendBroadcastUpdateChat() {
        try {
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "updateBadeMess", "getdata");
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "updateBadeMessMain", "getdata");
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "updateBadeMessChatHeads", "getdata");
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "showChatHeads", "{\"showContent\": false}");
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
                    .setColor(Color.parseColor("#1FC8A9"))
                    .setAutoCancel(true)
                    .setSound(defaultSoundUri)
                    .setVibrate(vibrate)
                    .setContentIntent(pendingIntent)
                    .setPriority(PRIORITY_MAX)
                    .setDefaults(Notification.DEFAULT_VIBRATE);
        } catch (JSONException e) {
            e.printStackTrace();
        }
        notificationBuilder.setSmallIcon(R.drawable.ic_oh);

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
                    .setLargeIcon(BitmapFactory.decodeResource(context.getResources(), R.mipmap.ic_oh))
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
                    .setLargeIcon(BitmapFactory.decodeResource(context.getResources(), R.mipmap.ic_oh))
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
