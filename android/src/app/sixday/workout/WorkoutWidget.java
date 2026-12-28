package app.sixday.workout;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.RemoteViews;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;
import java.util.TimeZone;

public class WorkoutWidget extends AppWidgetProvider {
    private static final String TICK = "app.sixday.workout.TICK", MOVE = "app.sixday.workout.MOVE", DRAW = "app.sixday.workout.DRAW";
    private static final long BROWSE = 5 * 60000L;

    @Override public void onReceive(Context c, Intent i) {
        String a = i.getAction();
        try {
            if (TICK.equals(a)) {
                List<String> p = i.getData().getPathSegments();
                synchronized (Store.class) {
                    Core core = Store.core(c);
                    core.tick(Long.parseLong(p.get(0)), Store.today(), p.get(1));
                    Store.save(c, core.state.toString());
                }
                long shown = shown(c);
                if (shown != Store.today()) browse(c, shown);
                draw(c);
            } else if (MOVE.equals(a)) {
                long first = Core.monday(Store.today()), by = Long.parseLong(i.getData().getLastPathSegment());
                browse(c, by == 0 ? Store.today() : first + (shown(c) - first + by + 7) % 7);
                draw(c);
            } else if (DRAW.equals(a) || Intent.ACTION_TIMEZONE_CHANGED.equals(a) || Intent.ACTION_TIME_CHANGED.equals(a)) {
                draw(c);
            } else {
                super.onReceive(c, i);
            }
        } catch (Exception e) {
            Log.e("WorkoutWidget", "could not handle " + a, e);
        }
    }

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { draw(c); }

    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { draw(c); }

    @Override public void onDisabled(Context c) { alarms(c).cancel(send(c, DRAW, "midnight")); alarms(c).cancel(send(c, DRAW, "back")); }

    private static AlarmManager alarms(Context c) { return (AlarmManager) c.getSystemService(Context.ALARM_SERVICE); }

    /** The day on show: today, or for 5 minutes another day of this week. */
    private static long shown(Context c) {
        SharedPreferences p = Store.prefs(c);
        long today = Store.today(), day = p.getLong("shown", today), first = Core.monday(today);
        return System.currentTimeMillis() < p.getLong("until", 0) && day >= first && day < first + 7 ? day : today;
    }

    private static void browse(Context c, long day) {
        long until = day == Store.today() ? 0 : System.currentTimeMillis() + BROWSE;
        Store.prefs(c).edit().putLong("shown", day).putLong("until", until).commit();
        if (until > 0) alarms(c).set(AlarmManager.RTC, until + 1000, send(c, DRAW, "back"));
    }

    private static PendingIntent send(Context c, String action, String path) {
        Intent i = new Intent(c, WorkoutWidget.class).setAction(action).setData(Uri.parse("workout://widget/" + path));
        return PendingIntent.getBroadcast(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static PendingIntent open(Context c, long day, String name) {
        Intent i = new Intent(c, MainActivity.class).setAction(Intent.ACTION_VIEW).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP)
            .setData(Uri.parse("workout://open/" + day + (name == null ? "" : "/" + Uri.encode(name))));
        return PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void draw(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, WorkoutWidget.class));
        if (ids == null || ids.length == 0) return;
        alarms(c).set(AlarmManager.RTC, Store.midnight(), send(c, DRAW, "midnight"));
        try {
            Core core = Store.core(c);
            for (int id : ids) m.updateAppWidget(id, views(c, core, m.getAppWidgetOptions(id)));
        } catch (Exception e) {
            Log.e("WorkoutWidget", "could not draw", e);
        }
    }

    private static RemoteViews views(Context c, Core core, Bundle o) throws Exception {
        long today = Store.today(), day = shown(c);
        int wd = Core.weekday(day), high = o == null ? 0 : o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
        List<Core.Lift> lifts = core.lifts(wd);
        boolean rest = lifts.isEmpty();
        Calendar cal = Calendar.getInstance(TimeZone.getTimeZone("UTC"));
        cal.setTimeInMillis(day * 86400000L);
        String name = String.format(Locale.US, "%ta", cal), date = cal.get(Calendar.DAY_OF_MONTH) + "/" + (cal.get(Calendar.MONTH) + 1);
        int ticked = 0;
        for (Core.Lift l : lifts) if (core.done(day, l.name)) ticked++;

        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        v.setTextViewText(R.id.sub, (day == today ? "Today" : "Preview") + " · Plan " + core.plan() + (ticked > 0 ? " · " + ticked + "/" + lifts.size() : ""));
        v.setTextViewText(R.id.title, (wd == 0 && !rest ? "Sunday" : core.title(wd)).toUpperCase(Locale.US));
        v.setTextViewText(R.id.plate, name + "\n" + date);
        v.setContentDescription(R.id.plate, day == today ? "Today, " + name + " " + date : name + " " + date + ". Back to today");
        v.setOnClickPendingIntent(R.id.head, open(c, day, null));
        v.setOnClickPendingIntent(R.id.prev, send(c, MOVE, "-1"));
        v.setOnClickPendingIntent(R.id.next, send(c, MOVE, "1"));
        v.setOnClickPendingIntent(R.id.plate, send(c, MOVE, "0"));

        // header 58, margin 4, padding 28; a row is 46 and the line at the foot 24
        int room = high > 0 ? high - 90 : 46 * 8, fit = Math.max(0, room / 46);
        if (fit < lifts.size()) fit = Math.max(0, (room - 24) / 46);
        fit = Math.min(fit, lifts.size());
        v.removeAllViews(R.id.rows);
        for (int i = 0; i < fit; i++) {
            Core.Lift l = lifts.get(i);
            boolean on = core.done(day, l.name);
            String weight = core.weight(l.name);
            RemoteViews r = new RemoteViews(c.getPackageName(), R.layout.row);
            r.setTextViewText(R.id.dot, on ? "✓" : String.valueOf(i + 1));
            r.setInt(R.id.dot, "setBackgroundResource", on ? R.drawable.dot_on : R.drawable.dot);
            r.setTextColor(R.id.dot, on ? 0xFF1A0B2E : 0xFFFFF2FB);
            r.setTextViewText(R.id.name, l.name);
            r.setTextColor(R.id.name, on ? 0xFFCDB8EC : 0xFFFFF2FB);
            r.setTextViewText(R.id.meta, l.sets + " · " + l.rest);
            r.setContentDescription(R.id.tick, l.name + ", " + l.sets + (on ? ", done" : ", not done"));
            r.setOnClickPendingIntent(R.id.tick, send(c, TICK, day + "/" + Uri.encode(l.name)));
            r.setTextViewText(R.id.pill, weight == null ? "+ lb" : weight);
            r.setTextColor(R.id.pill, weight == null ? 0xFFCDB8EC : 0xFF36E4F4);
            r.setContentDescription(R.id.pill, (weight == null ? "Add weight, " : "Weight " + weight + ", ") + l.name);
            r.setOnClickPendingIntent(R.id.pill, open(c, day, l.name));
            v.addView(R.id.rows, r);
        }
        int left = lifts.size() - fit;
        v.setViewVisibility(R.id.more, rest || left > 0 ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.more, rest ? "Rest and recover" : left + " more in the app");
        v.setOnClickPendingIntent(R.id.more, open(c, day, null));
        return v;
    }
}
