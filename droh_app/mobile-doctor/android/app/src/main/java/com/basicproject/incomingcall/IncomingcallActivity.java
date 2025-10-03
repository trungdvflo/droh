package com.basicproject.incomingcall;

import android.app.KeyguardManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.AsyncTask;
import android.os.Bundle;
import android.os.Handler;
import android.os.PowerManager;
import android.support.annotation.Nullable;
import android.support.v4.content.LocalBroadcastManager;
import android.support.v7.app.AppCompatActivity;
import android.util.Log;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.widget.LinearLayout;
import android.widget.TextView;

import com.basicproject.MainActivity;
import com.basicproject.R;
import com.basicproject.react.OHReactHelper;
import com.basicproject.react.OHReactToNativeModule;
import com.github.nkzawa.socketio.client.IO;
import com.github.nkzawa.socketio.client.Socket;

import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.InputStream;
import java.net.URL;
import java.net.URLConnection;
import java.util.Timer;
import java.util.TimerTask;

import de.hdodenhof.circleimageview.CircleImageView;

import static com.basicproject.notification.OHFirebaseMessagingService.appOpened;

/**
 * Created by DQV on 6/6/17.
 */

public class IncomingcallActivity extends AppCompatActivity {
    public static String OH_INCOMING_CALL_EXTRA="oh_incoming_call_data";
    private Timer myTimer;
    private Timer myTimerCancle;
    BroadcastReceiver mBroadcastReceiver=new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            closeDialogIncomingCall();
            finish();
        }
    };

    public static boolean flagDestroy = false;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        Window window = this.getWindow();
        window.addFlags(WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD);
        window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED);
        window.addFlags(WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_incoming_call);
        String username = getResources().getString(R.string.incoming_name);
        String useravatar = "";
        String toSocket = "";
        String data=getIntent().getStringExtra(OH_INCOMING_CALL_EXTRA);

        Log.e("IncomingcallActivity","onCreate");

        try{
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "StopVideo", "{}");
            OHReactHelper.broadcastData(OHReactToNativeModule._reactContext, "ClosePicker", "{}");
        } catch (Exception ex) {
            Log.e("Incomingcall-Error","StopVideo");
        }

        if (data!=null){
            try {
                final JSONObject obj=new JSONObject(data);
                JSONObject extraData = new JSONObject(((JSONObject)obj.get("data")).get("extra").toString());
                JSONObject userFromData = (JSONObject) extraData.get("from_user");
                username = userFromData.optString("last_name") + " " + userFromData.optString("first_name");
                toSocket = extraData.optString("from_socket");
                try {
                    useravatar = ((JSONObject)userFromData.get("avatar")).optString("url");
                } catch (Exception ex) {
                    ex.printStackTrace();
                    useravatar = "";
                }

                LinearLayout ll_decline_call = (LinearLayout)findViewById(R.id.ll_decline_call);
                TextView et_name = (TextView) findViewById(R.id.et_name);
                et_name.setText(username);

                CircleImageView civ_profile = (de.hdodenhof.circleimageview.CircleImageView) findViewById(R.id.civ_profile);
                if(!useravatar.equals("")) {
                    new GetImageBitmap(civ_profile).execute(useravatar);
                }

                final String finalToSocket = toSocket;
                View.OnClickListener onClickListenerDeclineCall = new View.OnClickListener() {
                    @Override
                    public void onClick(View view) {
                        connectSocketDecline(finalToSocket);
                        closeDialogIncomingCall();
                        finish();
                    }
                };

                ll_decline_call.setOnClickListener(onClickListenerDeclineCall);

                LinearLayout ll_accept_call = (LinearLayout) findViewById(R.id.ll_accept_call);

                View.OnClickListener onClickListenerAcceptCall = new View.OnClickListener() {
                    @Override
                    public void onClick(View view) {
                        boolean lockPatternEnable = false;
                        KeyguardManager keyguardManager = (KeyguardManager) getSystemService(Context.KEYGUARD_SERVICE); //api 16+
                        lockPatternEnable = keyguardManager.isKeyguardSecure();

                        boolean lockScreenEnable = false;
                        KeyguardManager myKM = (KeyguardManager) getSystemService(Context.KEYGUARD_SERVICE);
                        lockScreenEnable = myKM.inKeyguardRestrictedInputMode();


                        if (MainActivity.CurrentlyRunning){
                            closeDialogIncomingCall();
                            finish();
                            if(lockScreenEnable && lockPatternEnable) {
                                Log.v("Hieu","startActivityLockScreen CurrentlyRunning");
                                OHReactHelper.startReact(OHReactToNativeModule._reactContext, "startActivityLockScreen", "OHVideoCall", obj.optString("data"), null);
                            } else {
                                Log.v("Hieu","startActivity CurrentlyRunning");
                                OHReactHelper.startReact(OHReactToNativeModule._reactContext, "startActivity", "OHVideoCall", obj.optString("data"), null);
                            }
                        } else {
                            closeDialogIncomingCall();
                            finish();
                            Intent intent = new Intent(getApplicationContext(), MainActivity.class);
                            intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP);
                            intent.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
                            startActivity(intent);

                            myTimer = new Timer();
                            final boolean finalLockScreenEnable = lockScreenEnable;
                            final boolean finalLockPatternEnable = lockPatternEnable;
                            myTimer.schedule(new TimerTask() {
                                @Override
                                public void run() {
                                    try {
                                        if(finalLockScreenEnable && finalLockPatternEnable) {
                                            Log.v("Hieu","startActivityLockScreen");
                                            OHReactHelper.startReact(OHReactToNativeModule._reactContext, "startActivityLockScreen", "OHVideoCall", (obj.get("data")).toString(), null);
                                        } else {
                                            Log.v("Hieu","startActivity");
                                            OHReactHelper.startReact(OHReactToNativeModule._reactContext, "startActivity", "OHVideoCall", (obj.get("data")).toString(), null);
                                        }
                                        myTimer.purge();
                                        myTimer.cancel();
                                        myTimer = null;
                                    }catch (Exception e){

                                    }
                                }
                            }, 4000);

                        }

                    }
                };

                ll_accept_call.setOnClickListener(onClickListenerAcceptCall);

                //Start Ring_Bell
                OHReactHelper.startVibrateContext(getApplicationContext());
                OHReactHelper.startRingContext(getApplicationContext());

                myTimerCancle = new Timer();
                myTimerCancle.schedule(new TimerTask() {
                    @Override
                    public void run() {
                        try {
                            closeDialogIncomingCall();
                        }catch (Exception e){

                        }
                    }
                }, 40000);
            } catch (Exception ex) {
                ex.printStackTrace();
            }


        }
        LocalBroadcastManager.getInstance(getApplicationContext()).registerReceiver(mBroadcastReceiver, new IntentFilter("cancel_incoming_call"));

    }

    public void closeDialogIncomingCall() {
        //Stop Ring_Bell
        if(myTimer != null){
            myTimer.purge();
            myTimer.cancel();
            myTimer = null;
        }
        if(myTimerCancle != null){
            myTimerCancle.purge();
            myTimerCancle.cancel();
            myTimerCancle = null;
        }

        OHReactHelper.stopRing();
        OHReactHelper.stopVibrate();
        LocalBroadcastManager.getInstance(getApplicationContext()).unregisterReceiver(mBroadcastReceiver);

    }

    private void connectSocketDecline(String toSocket) {
        String serverVideoCall = com.basicproject.BuildConfig.SOCKET;
        try {
            Socket mSocket = IO.socket(serverVideoCall);
            mSocket.connect();
            JSONObject obj = new JSONObject();
            obj.put("toSocket", toSocket);
            mSocket.emit("decline-from-client", obj);
        } catch (Exception e) {
            Log.e("IncommingCall", e.getMessage());
        }
    }

    class GetImageBitmap extends AsyncTask<String, Void, Bitmap> {

        private CircleImageView circleImageView;
        private Exception exception;

        public GetImageBitmap(CircleImageView circleImageView) {
            this.circleImageView = circleImageView;
        }

        @Override
        protected Bitmap doInBackground(String... urls) {
            Log.v("Avatar",urls[0]);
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
                Log.e("GetImageBitmap",e.getMessage());
                this.exception = e;

                return null;
            }
        }

        protected void onPostExecute(Bitmap feed) {
            if(feed!=null){
                this.circleImageView.setImageBitmap(feed);
            }
        }
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        Log.e("IncomingcallActivity","onDestroy");
        if (!appOpened){
            flagDestroy = true;
        }

        OHReactHelper.stopRing();
        OHReactHelper.stopVibrate();
    }

    @Override
    protected void onResume() {
        super.onResume();
        Log.e("IncomingcallActivity","onResume");
        if (!appOpened && flagDestroy){
            closeDialogIncomingCall();
            finish();
            Intent intent = new Intent(getApplicationContext(), MainActivity.class);
            intent.setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP);
            intent.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
            startActivity(intent);
            flagDestroy = false;
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        Log.e("IncomingcallActivity","onPause 1");
    }
}
