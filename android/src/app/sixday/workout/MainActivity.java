package app.sixday.workout;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.util.List;
import org.json.JSONObject;

/** Shows the screens in assets/. The app has no internet permission. */
public class MainActivity extends Activity {
    private WebView web;
    private boolean ready;
    private Uri wanted;

    /** What the screens can ask of the phone. */
    public static final class Phone {
        private final Context app;
        private final Activity screen;
        Phone(Activity a) { screen = a; app = a.getApplicationContext(); }

        @JavascriptInterface public String load() { return Store.load(app); }

        @JavascriptInterface public void save(String text) { Store.save(app, text); WorkoutWidget.draw(app); }

        @JavascriptInterface public void share(final String text) {
            screen.runOnUiThread(new Runnable() {
                @Override public void run() {
                    Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_SUBJECT, "Today's Workout").putExtra(Intent.EXTRA_TEXT, text);
                    screen.startActivity(Intent.createChooser(send, "Send with"));
                }
            });
        }
    }

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (state == null) wanted = getIntent().getData();
        web = new WebView(this);
        web.setBackgroundColor(0xFF12081F);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setAllowContentAccess(false);
        web.addJavascriptInterface(new Phone(this), "Phone");
        web.setWebViewClient(new WebViewClient() {
            @SuppressWarnings("deprecation") @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return true; }
            @Override public void onPageFinished(WebView v, String url) { ready = true; show(); }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    /** Opens the day and lift that was tapped on the widget. */
    private void show() {
        if (!ready || wanted == null) return;
        List<String> p = wanted.getPathSegments();
        boolean edit = "edit".equals(wanted.getHost());
        wanted = null;
        try {
            long day = Long.parseLong(p.get(0));
            web.evaluateJavascript("openFrom(" + day + "," + (p.size() > 1 ? JSONObject.quote(p.get(1)) : "null") + "," + edit + ")", null);
        } catch (RuntimeException e) { /* a link that is not ours: just show the app */ }
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); wanted = i.getData(); }

    @Override protected void onResume() {
        super.onResume();
        web.onResume();
        if (ready) { if (wanted == null) web.evaluateJavascript("resume()", null); else show(); }
    }

    @Override protected void onPause() { web.onPause(); super.onPause(); }

    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    @Override public void onBackPressed() {
        if (!ready) { super.onBackPressed(); return; }
        web.evaluateJavascript("back()", new ValueCallback<String>() {
            @Override public void onReceiveValue(String handled) { if (!"true".equals(handled)) finish(); }
        });
    }
}
