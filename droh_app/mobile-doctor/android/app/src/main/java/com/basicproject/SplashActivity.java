package com.basicproject;

import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.support.v4.content.ContextCompat;
import android.support.v7.app.AppCompatActivity;
import android.view.Window;
import android.view.WindowManager;
import android.widget.ImageView;

import java.util.HashMap;
import java.util.Timer;
import java.util.TimerTask;

/**
 * Created by DQV on 4/10/17.
 */

public class SplashActivity extends AppCompatActivity {
    private ImageView imageLogo;
    private String TAG="SplashActivity";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        requestWindowFeature(Window.FEATURE_NO_TITLE);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN, WindowManager.LayoutParams.FLAG_FULLSCREEN);
        setContentView(R.layout.activity_splash);

        imageLogo = (ImageView) findViewById(R.id.ImageLogo);
        imageLogo.postDelayed(new Runnable() {
            @Override
            public void run() {
                skipClearData();
            }
        },2000);
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();

        imageLogo.setImageBitmap(null);
        imageLogo.destroyDrawingCache();
    }

    private void skipClearData(){
        Intent intent = new Intent(SplashActivity.this, MainActivity.class);
        startActivity(intent);
        finish();
    }
}
