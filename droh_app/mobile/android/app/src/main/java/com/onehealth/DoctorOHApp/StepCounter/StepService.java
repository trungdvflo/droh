package com.onehealth.DoctorOHApp.StepCounter;

import android.app.Service;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.IBinder;
import android.content.Context;

import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.util.Log;

import java.text.DateFormat;
import java.text.SimpleDateFormat;
import java.util.Date;

public class StepService extends Service implements SensorEventListener, StepListener {

    public static int stepsCount = 0;

    private SharedPreferences spfs;
    private SimpleStepDetector simpleStepDetector;
    private SensorManager sensorManager;
    private Sensor accel;

    @Override
    public void onCreate() {
        super.onCreate();

        spfs = getSharedPreferences("STEP_COUNTER", Context.MODE_PRIVATE);

        sensorManager = (SensorManager) getSystemService(SENSOR_SERVICE);
        accel = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
        simpleStepDetector = new SimpleStepDetector();
        simpleStepDetector.registerListener(this);
        sensorManager.registerListener(this, accel, SensorManager.SENSOR_DELAY_FASTEST);
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        sensorManager.unregisterListener(this);
    }

    @Override
    public void onAccuracyChanged(final Sensor sensor, int accuracy) {

    }

    @Override
    public IBinder onBind(final Intent intent) {
        return null;
    }

    @Override
    public void onSensorChanged(final SensorEvent event) {
        if (event.sensor.getType() == Sensor.TYPE_ACCELEROMETER) {
            simpleStepDetector.updateAccel(event.timestamp, event.values[0], event.values[1], event.values[2]);
        }
    }

    @Override
    public void step(long timeNs) {
        int newSteps = 0;
        int oldSteps = spfs.getInt("STEPS", 0);
        String oldDate = spfs.getString("DATE", "");

        DateFormat dateFormat = new SimpleDateFormat("yyyy/MM/dd");
        Date dd = new Date();
        String nowDate = dateFormat.format(dd);

        if (!oldDate.equals("") && !oldDate.equals(nowDate)) {
            newSteps = 0;
        } else {
            newSteps = oldSteps + 1;
        }

        stepsCount = newSteps;
        SharedPreferences.Editor editor = spfs.edit();
        editor.putString("DATE", nowDate);
        editor.putInt("STEPS", newSteps);
        editor.commit();

        Log.e("numSteps", newSteps + "");
    }
}
