package app.sixday.workout;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Calendar;
import org.json.JSONException;

/** Everything is kept in the app's private storage on this phone. */
final class Store {
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("workout", Context.MODE_PRIVATE); }

    static synchronized String load(Context c) { return prefs(c).getString("state", ""); }

    static synchronized void save(Context c, String text) { prefs(c).edit().putString("state", text).commit(); }

    static Core core(Context c) throws IOException, JSONException {
        InputStream in = c.getAssets().open("plan.json");
        try {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] part = new byte[8192];
            for (int n; (n = in.read(part)) > 0;) out.write(part, 0, n);
            return new Core(out.toString("UTF-8"), load(c));
        } finally { in.close(); }
    }

    /** Today on the phone's own calendar, as days since 1970. */
    static long today() {
        Calendar c = Calendar.getInstance();
        return (c.getTimeInMillis() + c.get(Calendar.ZONE_OFFSET) + c.get(Calendar.DST_OFFSET)) / 86400000L;
    }

    static long midnight() {
        Calendar c = Calendar.getInstance();
        c.add(Calendar.DAY_OF_YEAR, 1);
        c.set(Calendar.HOUR_OF_DAY, 0); c.set(Calendar.MINUTE, 0); c.set(Calendar.SECOND, 5); c.set(Calendar.MILLISECOND, 0);
        return c.getTimeInMillis();
    }
}
