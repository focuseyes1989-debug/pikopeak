package com.pikopeak.game;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

public final class GameActivity extends Activity {
    private WebView game;
    private GameBluetooth bluetooth;
    private static final String GAME_ORIGIN = "https://appassets.androidplatform.net/";

    // Only a fixed, short game pulse is exposed to the bundled page.
    private static final class GameHaptics {
        private final WebView view;
        private final Vibrator motor;
        private final AudioAttributes usage = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_GAME)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build();

        @SuppressWarnings("deprecation")
        GameHaptics(WebView view) {
            this.view = view;
            motor = view.getContext().getSystemService(Vibrator.class);
        }

        @JavascriptInterface
        public void tap() {
            view.post(this::pulse);
        }

        @SuppressWarnings("deprecation")
        private void pulse() {
            if (!view.isShown() || !view.hasWindowFocus() || motor == null) return;
            try {
                if (!motor.hasVibrator()) return;
                if (Build.VERSION.SDK_INT >= 26 && motor.hasAmplitudeControl()) {
                    motor.vibrate(VibrationEffect.createOneShot(10, 48), usage);
                } else {
                    motor.vibrate(7, usage);
                }
            } catch (SecurityException ignored) {
                // A device policy may disable vibration. Input must still work.
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @SuppressWarnings("deprecation")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        FrameLayout surface = new FrameLayout(this);
        game = new WebView(this);
        game.setBackgroundColor(getColor(R.color.game_background));
        game.setHorizontalScrollBarEnabled(false);
        game.setVerticalScrollBarEnabled(false);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setLongClickable(false);
        WebSettings settings = game.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setSupportZoom(false);
        settings.setTextZoom(100);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        game.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true; // This offline game never navigates to another page.
            }
        });
        game.addJavascriptInterface(new GameHaptics(game), "PikoHaptics");
        bluetooth = new GameBluetooth(this, game);
        game.addJavascriptInterface(bluetooth, "PikoBluetooth");

        surface.addView(game);
        setContentView(surface);
        if (Build.VERSION.SDK_INT >= 30) {
            if (Build.VERSION.SDK_INT < 35) getWindow().setDecorFitsSystemWindows(false);
            // Leave controls clear of the camera in either landscape rotation.
            surface.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets cutout = insets.getInsets(WindowInsets.Type.displayCutout());
                view.setPadding(cutout.left, cutout.top, cutout.right, cutout.bottom);
                return insets;
            });
            surface.requestApplyInsets();
        }
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
        // A stable, non-file origin enables local storage. All scripts and audio are inline.
        game.loadDataWithBaseURL(GAME_ORIGIN, readGame(),
                "text/html", "UTF-8", null);
    }

    private String readGame() {
        try (InputStream in = getAssets().open("index.html");
             ByteArrayOutputStream html = new ByteArrayOutputStream()) {
            byte[] part = new byte[16384];
            int length;
            while ((length = in.read(part)) != -1) html.write(part, 0, length);
            return html.toString(StandardCharsets.UTF_8.name());
        } catch (IOException error) {
            throw new IllegalStateException("Missing game assets", error);
        }
    }

    @SuppressWarnings("deprecation")
    private void hideBars() {
        Window window = getWindow();
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController bars = window.getInsetsController();
            if (bars == null) return; // Retried when the window gains focus.
            bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            bars.hide(WindowInsets.Type.systemBars());
        } else {
            window.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    private void handleBack() {
        game.evaluateJavascript("!!(window.pikoBack && window.pikoBack())", handled -> {
            if (!"true".equals(handled) && !isDestroyed()) finish();
        });
    }

    // Android 12 and earlier.
    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        handleBack();
    }

    private void pauseGame() {
        if (game != null) game.evaluateJavascript("window.pikoPause && window.pikoPause()", null);
    }

    @Override
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) hideBars();
        else pauseGame();
    }

    @Override
    protected void onPause() {
        pauseGame();
        game.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        game.onResume();
        hideBars();
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode == GameBluetooth.REQUEST_CONNECT) bluetooth.permissionResult();
    }

    @Override
    protected void onDestroy() {
        game.removeJavascriptInterface("PikoBluetooth");
        bluetooth.destroy();
        game.removeJavascriptInterface("PikoHaptics");
        ((FrameLayout) game.getParent()).removeView(game);
        game.destroy();
        game = null;
        super.onDestroy();
    }
}
