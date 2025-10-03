package com.onehealth.DoctorOHApp.Alarm;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;

import com.facebook.react.bridge.ReadableMap;

import org.json.JSONException;
import org.json.JSONObject;

import static com.onehealth.DoctorOHApp.notification.OHFirebaseMessagingService.showNotification;

/**
 * Created by dqv on 4/20/18.
 */

public class AlarmReceiver  extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {

        try {

            Bundle extras = intent.getExtras();

            String repeatInterval = "";
            String category = "";
            String alertTitle = "";
            int id = 0;
            String alertBody = "";
            String fireDate = "";

            if (extras != null) {
                repeatInterval = extras.getString("repeatInterval");
                category = extras.getString("category");
                alertTitle = extras.getString("alertTitle");
                id = extras.getInt("id");
                alertBody = extras.getString("alertBody");
                fireDate = extras.getString("fireDate");
            }

            JSONObject objData = null;
            objData = new JSONObject();
            objData.put("badge", 0);
            objData.put("extra", "");
            objData.put("sound", "default");
            objData.put("title", alertTitle);
            objData.put("body", alertBody);
            objData.put("type", "301");
            objData.put("idRem", id);

            JSONObject obj = new JSONObject();
            obj.put("data", objData);

            showNotification(context, obj, id);

        } catch (JSONException e) {
            e.printStackTrace();
        }



    }
}
