package app.sixday.workout;

import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** The widget's reading of the saved data. It follows the same rules as assets/app.js. */
final class Core {
    static final String ORDER = "ABC";
    static final int KEEP = 200;
    final JSONObject data, state;

    Core(String plans, String saved) throws JSONException {
        data = new JSONObject(plans);
        JSONObject s;
        try { s = new JSONObject(saved == null || saved.isEmpty() ? "{}" : saved); } catch (JSONException e) { s = new JSONObject(); }
        state = s;
    }

    static final class Lift { String name, sets, rest; }

    private JSONObject part(String key) throws JSONException {
        JSONObject o = state.optJSONObject(key);
        if (o == null) { o = new JSONObject(); state.put(key, o); }
        return o;
    }

    /** 0 is Sunday; the epoch day 0 was a Thursday. */
    static int weekday(long day) { return (int) (((day + 4) % 7 + 7) % 7); }

    static long monday(long day) { return day - (weekday(day) + 6) % 7; }

    String plan() { String p = state.optString("plan", "A"); return p.length() == 1 && ORDER.contains(p) ? p : "A"; }

    /** The loaded profile, or null for the built-in plan. */
    private JSONObject profile() {
        JSONObject all = state.optJSONObject("profiles");
        String id = state.optString("active", "");
        return all == null || id.isEmpty() ? null : all.optJSONObject(id);
    }

    private static JSONObject day(JSONObject profile, int wd) {
        JSONObject days = profile.optJSONObject("days"), d = days == null ? null : days.optJSONObject(String.valueOf(wd));
        return d == null ? new JSONObject() : d;
    }

    String planName() { JSONObject p = profile(); return p == null ? "Plan " + plan() : p.optString("name", "My plan"); }

    List<Lift> lifts(int wd) throws JSONException {
        List<Lift> out = new ArrayList<Lift>();
        JSONObject profile = profile();
        if (profile != null) {
            JSONArray l = day(profile, wd).optJSONArray("l");
            for (int i = 0; l != null && i < l.length(); i++) if (l.optJSONArray(i) != null) out.add(lift(l.getJSONArray(i)));
            return out;
        }
        String plan = plan();
        JSONObject swaps = part("swaps"), hidden = part("hidden"), plans = data.getJSONObject("PLAN");
        JSONArray own = plans.getJSONObject(plan).optJSONArray(String.valueOf(wd));
        for (int i = 0; own != null && i < own.length(); i++) {
            String slot = plan + wd + "-" + i;
            if (hidden.optInt(slot, 0) != 0) continue;
            char p = ORDER.charAt((ORDER.indexOf(plan) + Math.max(0, swaps.optInt(slot, 0))) % 3);
            out.add(lift(plans.getJSONObject(String.valueOf(p)).getJSONArray(String.valueOf(wd)).getJSONArray(i)));
        }
        JSONArray added = part("added").optJSONArray(String.valueOf(wd));
        for (int i = 0; added != null && i < added.length(); i++) if (added.optJSONArray(i) != null) out.add(lift(added.getJSONArray(i)));
        return out;
    }

    private static Lift lift(JSONArray a) {
        Lift l = new Lift();
        l.name = a.optString(0); l.sets = a.optString(1); l.rest = a.optString(2);
        return l;
    }

    private static final String[] DAYS = { "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday" };

    String title(int wd) throws JSONException {
        JSONObject profile = profile();
        boolean rest = lifts(wd).isEmpty();
        if (profile == null) return wd == 0 && !rest ? DAYS[0] : data.getJSONObject("WORK").getJSONArray(String.valueOf(wd)).getString(0);
        String t = day(profile, wd).optString("t", "");
        return rest ? "Rest day" : t.isEmpty() ? DAYS[wd] : t;
    }

    boolean done(long day, String name) throws JSONException { return find(part("done").optJSONArray(String.valueOf(day)), name) >= 0; }

    private static int find(JSONArray a, String name) {
        for (int i = 0; a != null && i < a.length(); i++) if (name.equals(a.optString(i))) return i;
        return -1;
    }

    /** The last weight logged, or null. */
    String weight(String name) throws JSONException {
        JSONArray log = part("weights").optJSONArray(name);
        if (log == null || log.length() == 0) return null;
        double w = log.getJSONArray(log.length() - 1).getDouble(1);
        return w == 0 ? "BW" : w == Math.rint(w) ? String.valueOf((long) w) : String.valueOf(w);
    }

    void tick(long day, long today, String name) throws JSONException {
        JSONObject done = part("done"), weights = part("weights");
        JSONArray old = done.optJSONArray(String.valueOf(day)), kept = new JSONArray();
        boolean on = find(old, name) < 0;
        for (int i = 0; old != null && i < old.length(); i++) if (!name.equals(old.optString(i))) kept.put(old.getString(i));
        if (on) kept.put(name);
        done.put(String.valueOf(day), kept);
        List<String> stale = new ArrayList<String>();
        for (Iterator<?> it = done.keys(); it.hasNext();) { String k = String.valueOf(it.next()); try { if (Long.parseLong(k) < today - 31) stale.add(k); } catch (NumberFormatException e) { stale.add(k); } }
        for (String k : stale) done.remove(k);
        JSONArray log = weights.optJSONArray(name);
        if (day != today || log == null || log.length() == 0) return;
        JSONArray last = log.getJSONArray(log.length() - 1);
        JSONArray next = new JSONArray();
        if (on && last.getLong(0) != today) {
            for (int i = Math.max(0, log.length() + 1 - KEEP); i < log.length(); i++) next.put(log.get(i));
            next.put(new JSONArray().put(today).put(last.get(1)).put(1));
            weights.put(name, next);
        } else if (!on && last.getLong(0) == today && last.optInt(2, 0) == 1) {
            for (int i = 0; i < log.length() - 1; i++) next.put(log.get(i));
            if (next.length() == 0) weights.remove(name); else weights.put(name, next);
        }
    }
}
